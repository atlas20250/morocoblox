import { useCallback, useEffect, useRef, useState } from 'react';
import type { AvatarConfig } from '../types/game';
import type {
  ClientToServerMessage,
  OnlineReactionEvent,
  OnlineRoomSettings,
  OnlineRoomSnapshot,
  SafeReactionId,
  ServerToClientMessage,
} from '../types/multiplayer';

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'reconnecting';

interface SessionInfo {
  code: string;
  playerId: string;
  reconnectToken: string;
}

export function useOnlineRoom() {
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [room, setRoom] = useState<OnlineRoomSnapshot | null>(null);
  const [youId, setYouId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recentReaction, setRecentReaction] = useState<OnlineReactionEvent | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const sessionRef = useRef<SessionInfo | null>(null);
  const pendingQueueRef = useRef<ClientToServerMessage[]>([]);
  const reconnectTimerRef = useRef<number | null>(null);
  const activeRef = useRef(false);
  const mountedRef = useRef(true);

  const clearReconnectTimer = () => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  };

  const getWsUrl = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${window.location.host}/ws`;
  };

  const connect = useCallback(() => {
    const existing = wsRef.current;
    if (existing && (existing.readyState === WebSocket.OPEN || existing.readyState === WebSocket.CONNECTING)) {
      return;
    }

    activeRef.current = true;
    setStatus(sessionRef.current ? 'reconnecting' : 'connecting');

    const socket = new WebSocket(getWsUrl());
    wsRef.current = socket;

    socket.onopen = () => {
      if (!mountedRef.current || wsRef.current !== socket) return;
      setStatus('connected');
      setError(null);

      // Rejoin previous room automatically after a drop
      if (sessionRef.current) {
        const { code, playerId, reconnectToken } = sessionRef.current;
        socket.send(JSON.stringify({ type: 'room:rejoin', code, playerId, reconnectToken }));
      }

      // Flush queued actions
      while (pendingQueueRef.current.length > 0 && socket.readyState === WebSocket.OPEN) {
        const nextMsg = pendingQueueRef.current.shift();
        if (nextMsg) socket.send(JSON.stringify(nextMsg));
      }
    };

    socket.onmessage = (event) => {
      if (!mountedRef.current) return;
      let msg: ServerToClientMessage;
      try {
        msg = JSON.parse(String(event.data)) as ServerToClientMessage;
      } catch {
        return;
      }

      if (msg.type === 'room:state') {
        setRoom(msg.room);
        setYouId(msg.youId);
        setError(null);
        if (msg.reconnectToken) {
          sessionRef.current = {
            code: msg.room.code,
            playerId: msg.youId,
            reconnectToken: msg.reconnectToken,
          };
        }
      } else if (msg.type === 'room:reaction') {
        setRecentReaction(msg.reaction);
        setRoom((prev) =>
          prev ? { ...prev, reactions: [...prev.reactions.slice(-5), msg.reaction] } : prev
        );
      } else if (msg.type === 'room:left') {
        sessionRef.current = null;
        setRoom(null);
        setYouId(null);
      } else if (msg.type === 'error') {
        setError(msg.message);
      }
    };

    socket.onclose = () => {
      if (wsRef.current === socket) {
        wsRef.current = null;
      }
      if (!mountedRef.current || !activeRef.current) return;
      if (sessionRef.current) {
        setStatus('reconnecting');
        clearReconnectTimer();
        reconnectTimerRef.current = window.setTimeout(() => {
          connect();
        }, 1800);
      } else {
        setStatus('idle');
      }
    };

    socket.onerror = () => {
      if (!mountedRef.current) return;
      if (!sessionRef.current) {
        setError('Could not connect to the game server. Please try again in a moment.');
      }
    };
  }, []);

  const send = useCallback(
    (payload: ClientToServerMessage) => {
      const socket = wsRef.current;
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(payload));
        return;
      }
      pendingQueueRef.current.push(payload);
      connect();
    },
    [connect]
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      activeRef.current = false;
      clearReconnectTimer();
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, []);

  const createRoom = useCallback(
    (name: string, avatar: AvatarConfig, settings?: Partial<OnlineRoomSettings>) => {
      setError(null);
      send({ type: 'room:create', name, avatar, settings });
    },
    [send]
  );

  const joinRoom = useCallback(
    (code: string, name: string, avatar: AvatarConfig) => {
      setError(null);
      send({ type: 'room:join', code: code.trim().toUpperCase(), name, avatar });
    },
    [send]
  );

  const updateSettings = useCallback(
    (settings: Partial<OnlineRoomSettings>) => {
      send({ type: 'room:update_settings', settings });
    },
    [send]
  );

  const updateAvatar = useCallback(
    (name: string, avatar: AvatarConfig) => {
      send({ type: 'room:update_avatar', name, avatar });
    },
    [send]
  );

  const startMatch = useCallback(() => {
    send({ type: 'room:start' });
  }, [send]);

  const submitAnswer = useCallback(
    (optionIndex: number) => {
      send({ type: 'game:answer', optionIndex });
    },
    [send]
  );

  const nextQuestion = useCallback(() => {
    send({ type: 'game:next' });
  }, [send]);

  const sendReaction = useCallback(
    (reactionId: SafeReactionId) => {
      send({ type: 'game:reaction', reactionId });
    },
    [send]
  );

  const playAgain = useCallback(() => {
    send({ type: 'game:play_again' });
  }, [send]);

  const leaveRoom = useCallback(() => {
    clearReconnectTimer();
    sessionRef.current = null;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'room:leave' }));
    }
    setRoom(null);
    setYouId(null);
    setError(null);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    status,
    room,
    youId,
    error,
    recentReaction,
    connect,
    createRoom,
    joinRoom,
    updateSettings,
    updateAvatar,
    startMatch,
    submitAnswer,
    nextQuestion,
    sendReaction,
    playAgain,
    leaveRoom,
    clearError,
  };
}
