import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Globe,
  Link2,
  LogOut,
  Play,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { WORLDS } from '../data/questions';
import type { AvatarConfig, WorldId } from '../types/game';
import { SAFE_REACTIONS } from '../types/multiplayer';
import type {
  OnlineReactionEvent,
  OnlineRoomSettings,
  OnlineRoomSnapshot,
  SafeReactionId,
} from '../types/multiplayer';
import type { ConnectionStatus } from '../hooks/useOnlineRoom';
import { BlockAvatar } from './BlockAvatar';

interface OnlineHubProps {
  status: ConnectionStatus;
  room: OnlineRoomSnapshot | null;
  youId: string | null;
  error: string | null;
  recentReaction: OnlineReactionEvent | null;
  initialRoomCode: string;
  avatar: AvatarConfig;
  onUpdateAvatarName: (name: string) => void;
  onOpenAvatarStudio: () => void;
  onCreateRoom: (name: string, avatar: AvatarConfig, settings: Partial<OnlineRoomSettings>) => void;
  onJoinRoom: (code: string, name: string, avatar: AvatarConfig) => void;
  onUpdateSettings: (settings: Partial<OnlineRoomSettings>) => void;
  onStartMatch: () => void;
  onSendReaction: (reactionId: SafeReactionId) => void;
  onLeaveRoom: () => void;
  onClearError: () => void;
}

export function OnlineHub({
  status,
  room,
  youId,
  error,
  recentReaction,
  initialRoomCode,
  avatar,
  onUpdateAvatarName,
  onOpenAvatarStudio,
  onCreateRoom,
  onJoinRoom,
  onUpdateSettings,
  onStartMatch,
  onSendReaction,
  onLeaveRoom,
  onClearError,
}: OnlineHubProps) {
  const [joinCode, setJoinCode] = useState(initialRoomCode);
  const [playerName, setPlayerName] = useState(avatar.name || 'Explorer');
  const [hostWorld, setHostWorld] = useState<WorldId | 'mega'>('mega');
  const [hostCount, setHostCount] = useState(7);
  const [hostSeconds, setHostSeconds] = useState(20);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (initialRoomCode) setJoinCode(initialRoomCode.toUpperCase());
  }, [initialRoomCode]);

  const handleNameChange = (val: string) => {
    setPlayerName(val);
    onUpdateAvatarName(val);
  };

  const copyText = async (text: string, type: 'code' | 'link') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    if (type === 'code') {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } else {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  // Lobby view when already inside a room
  if (room && room.phase === 'LOBBY') {
    const isHost = room.hostId === youId;
    const inviteUrl = `${window.location.origin}/?room=${room.code}`;
    const worldLabel =
      room.settings.worldId === 'mega'
        ? 'Mixed Morocco Mix'
        : WORLDS.find((w) => w.id === room.settings.worldId)?.title ?? 'Morocco';

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pop-in">
        {/* Room Code Hero Header */}
        <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
              <Wifi className="w-4 h-4" />
              <span>
                {status === 'reconnecting' ? 'Reconnecting...' : 'Live Online Room Ready'}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
              Room Code:{' '}
              <span className="tracking-widest text-emerald-700 tabular-nums">{room.code}</span>
            </h1>
            <p className="text-sm font-semibold text-slate-600 max-w-xl">
              Share this code or invite link with friends in Boston, Michigan, or anywhere so they can join live!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => copyText(room.code, 'code')}
              className="block-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm border-b-[3px] border-slate-300 cursor-pointer whitespace-nowrap"
            >
              {copiedCode ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copiedCode ? 'Code Copied' : 'Copy Code'}</span>
            </button>
            <button
              onClick={() => copyText(inviteUrl, 'link')}
              className="block-btn inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 text-white font-bold text-sm border-b-[3px] border-sky-800 cursor-pointer whitespace-nowrap"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
              <span>{copiedLink ? 'Link Copied' : 'Copy Invite Link'}</span>
            </button>
            <button
              onClick={onLeaveRoom}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-slate-600 hover:text-rose-700 hover:bg-rose-50 font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              <span>Leave</span>
            </button>
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-center justify-between gap-3 text-sm font-bold text-rose-800">
            <span>{error}</span>
            <button onClick={onClearError} className="text-xs underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Connected Players Grid */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
                <Users className="w-5 h-5 text-emerald-600" />
                <span>Players in Room ({room.players.length}/8)</span>
              </div>
              {recentReaction && (
                <span
                  key={recentReaction.id}
                  className="text-xs font-display font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl animate-pop-in"
                >
                  {recentReaction.playerName}: {recentReaction.label}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {room.players.map((p) => {
                const isYou = p.id === youId;
                return (
                  <div
                    key={p.id}
                    className={`rounded-2xl border-2 p-4 flex flex-col items-center gap-2 text-center ${
                      isYou
                        ? 'bg-emerald-50/70 border-emerald-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <BlockAvatar avatar={p.avatar} size={74} state={p.connected ? 'idle' : 'static'} />
                    <p className="font-display font-bold text-slate-900 truncate max-w-full">
                      {p.name}
                    </p>
                    <p className="text-xs font-bold text-slate-500">
                      {[
                        p.isHost ? 'Host' : 'Player',
                        isYou ? 'You' : null,
                        !p.connected ? 'Reconnecting' : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Safe Family-Friendly Quick Reactions */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-bold text-slate-500">Say hello with quick cheers:</p>
              <div className="flex flex-wrap items-center gap-2">
                {SAFE_REACTIONS.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => onSendReaction(r.id)}
                    className="block-btn px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 border-b-[3px] border-b-amber-300 font-display font-bold text-xs cursor-pointer whitespace-nowrap"
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Match Settings & Start Button */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-5">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {isHost ? 'Match Settings (Host)' : 'Waiting for Host'}
            </h2>

            {isHost ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="online-world-select" className="block text-xs font-bold text-slate-500">
                    Moroccan World
                  </label>
                  <select
                    id="online-world-select"
                    value={room.settings.worldId}
                    onChange={(e) => onUpdateSettings({ worldId: e.target.value as WorldId | 'mega' })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-emerald-500 focus:outline-none font-bold text-slate-900"
                  >
                    <option value="mega">Mixed Morocco Mix</option>
                    {WORLDS.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <span className="block text-xs font-bold text-slate-500">Questions per Match</span>
                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                    {[5, 7, 10].map((cnt) => (
                      <button
                        key={cnt}
                        onClick={() => onUpdateSettings({ questionCount: cnt })}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                          room.settings.questionCount === cnt
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="block text-xs font-bold text-slate-500">Timer per Question</span>
                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
                    {[15, 20, 30].map((sec) => (
                      <button
                        key={sec}
                        onClick={() => onUpdateSettings({ secondsPerQuestion: sec })}
                        className={`flex-1 py-2 rounded-lg text-sm font-bold cursor-pointer ${
                          room.settings.secondsPerQuestion === sec
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={onStartMatch}
                  className="block-btn w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span>Start Online Race</span>
                </button>
                <p className="text-xs font-semibold text-slate-500 text-center">
                  You can start with just 1 player to test, or wait for everyone to join.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm font-bold text-slate-700 tabular-nums">
                  <p>World: {worldLabel}</p>
                  <p>Questions: {room.settings.questionCount}</p>
                  <p>Timer: {room.settings.secondsPerQuestion}s per jump</p>
                </div>
                <p className="text-sm font-semibold text-slate-600">
                  Sit tight! The host will start the race as soon as everyone is ready.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Create or Join Room Entry View
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pop-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700">
            <Globe className="w-4 h-4" />
            <span>Real-Time Online Multiplayer · Zero Account Needed</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Play Online Together
          </h1>
          <p className="text-slate-600 font-semibold max-w-2xl">
            Race live across cities—Boston to Michigan or anywhere in the world! Host a room, share the 5-letter code or invite link, and hop across Morocco at the same time.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
          {status === 'reconnecting' ? (
            <>
              <WifiOff className="w-4 h-4 text-amber-600" />
              <span>Reconnecting...</span>
            </>
          ) : (
            <>
              <Wifi className="w-4 h-4 text-emerald-600" />
              <span>{status === 'connected' ? 'Server connected' : 'Ready to connect'}</span>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 flex items-center justify-between gap-3 text-sm font-bold text-rose-800">
          <span>{error}</span>
          <button onClick={onClearError} className="text-xs underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Your Explorer Profile Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <BlockAvatar avatar={{ ...avatar, name: playerName }} size={62} state="idle" />
          <div className="space-y-1 flex-1 max-w-xs">
            <label htmlFor="online-player-name" className="block text-xs font-bold text-slate-500">
              Your Display Name
            </label>
            <input
              id="online-player-name"
              type="text"
              maxLength={16}
              value={playerName}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Ali or Samia"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-emerald-500 focus:outline-none font-display font-bold text-slate-900"
            />
          </div>
        </div>
        <button
          onClick={onOpenAvatarStudio}
          className="block-btn px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm border-b-[3px] border-slate-300 cursor-pointer whitespace-nowrap"
        >
          Customize Avatar
        </button>
      </div>

      {/* Host & Join Side by Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Host Card */}
        <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold text-slate-900">Host a New Room</h2>
              <p className="text-sm font-semibold text-slate-600">
                Create a private room and send the invite link to your friends.
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="host-world" className="block text-xs font-bold text-slate-500">
                Choose World
              </label>
              <select
                id="host-world"
                value={hostWorld}
                onChange={(e) => setHostWorld(e.target.value as WorldId | 'mega')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-emerald-500 focus:outline-none font-bold text-slate-900"
              >
                <option value="mega">Mixed Morocco Mix</option>
                {WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-slate-500">Questions</span>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {[5, 7, 10].map((cnt) => (
                    <button
                      key={cnt}
                      onClick={() => setHostCount(cnt)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        hostCount === cnt ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {cnt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <span className="block text-xs font-bold text-slate-500">Time</span>
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
                  {[15, 20, 30].map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setHostSeconds(sec)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        hostSeconds === sec ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              onCreateRoom(
                playerName.trim() || 'Explorer',
                { ...avatar, name: playerName.trim() || 'Explorer' },
                { worldId: hostWorld, questionCount: hostCount, secondsPerQuestion: hostSeconds }
              )
            }
            className="block-btn w-full py-3.5 rounded-2xl bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer"
          >
            Create Room
          </button>
        </div>

        {/* Join Card */}
        <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold text-slate-900">Join with a Code</h2>
              <p className="text-sm font-semibold text-slate-600">
                Got a 5-letter room code from your friend in Boston or Michigan? Enter it below.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <label htmlFor="join-room-code" className="block text-xs font-bold text-slate-500">
                Room Code
              </label>
              <input
                id="join-room-code"
                type="text"
                maxLength={8}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                placeholder="e.g. K5M9P"
                className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-sky-500 focus:outline-none font-display text-2xl font-bold tracking-[0.25em] text-center text-slate-900 uppercase"
              />
            </div>

            <p className="text-xs font-semibold text-slate-500 leading-relaxed">
              Safety first: rooms use private join codes and quick preset cheers only—no public chat or strangers.
            </p>
          </div>

          <button
            disabled={joinCode.trim().length < 4}
            onClick={() =>
              onJoinRoom(joinCode, playerName.trim() || 'Explorer', {
                ...avatar,
                name: playerName.trim() || 'Explorer',
              })
            }
            className="block-btn w-full py-3.5 rounded-2xl bg-sky-600 text-white font-display font-bold text-lg border-b-4 border-sky-800 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            Join Room
          </button>
        </div>
      </div>
    </div>
  );
}
