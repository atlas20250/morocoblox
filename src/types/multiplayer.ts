import type { AvatarConfig, WorldId } from './game';

export type OnlinePhase = 'LOBBY' | 'QUESTION' | 'REVEAL' | 'FINISHED';

export type SafeReactionId = 'salam' | 'yallah' | 'bravo' | 'shukran' | 'jump';

export const SAFE_REACTIONS: { id: SafeReactionId; label: string }[] = [
  { id: 'salam', label: 'Salam!' },
  { id: 'yallah', label: 'Yallah!' },
  { id: 'bravo', label: 'Bravo!' },
  { id: 'shukran', label: 'Shukran!' },
  { id: 'jump', label: 'Nice Jump!' },
];

export interface OnlinePlayerView {
  id: string;
  name: string;
  avatar: AvatarConfig;
  score: number;
  correctCount: number;
  streak: number;
  bestStreak: number;
  progressStep: number;
  connected: boolean;
  isHost: boolean;
  hasAnswered: boolean;
  lastAnswerCorrect: boolean | null;
  lastPointsGained: number;
}

export interface OnlineQuestionView {
  id: string;
  worldId: WorldId;
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  // Only included during REVEAL phase (never leaked during QUESTION!)
  correctIndex?: 0 | 1 | 2 | 3;
  funFact?: string;
}

export interface OnlineRoomSettings {
  worldId: WorldId | 'mega';
  questionCount: number;
  secondsPerQuestion: number;
}

export interface OnlineReactionEvent {
  id: string;
  playerId: string;
  playerName: string;
  reactionId: SafeReactionId;
  label: string;
  createdAt: number;
}

export interface OnlineRoomSnapshot {
  code: string;
  phase: OnlinePhase;
  hostId: string;
  settings: OnlineRoomSettings;
  players: OnlinePlayerView[];
  questionIndex: number;
  totalQuestions: number;
  currentQuestion: OnlineQuestionView | null;
  questionEndsAt: number | null;
  revealEndsAt: number | null;
  mySelectedOption: number | null;
  reactions: OnlineReactionEvent[];
}

export type ServerToClientMessage =
  | { type: 'room:state'; room: OnlineRoomSnapshot; youId: string; reconnectToken?: string }
  | { type: 'room:reaction'; reaction: OnlineReactionEvent }
  | { type: 'room:left' }
  | { type: 'error'; message: string };

export type ClientToServerMessage =
  | { type: 'room:create'; name: string; avatar: AvatarConfig; settings?: Partial<OnlineRoomSettings> }
  | { type: 'room:join'; code: string; name: string; avatar: AvatarConfig }
  | { type: 'room:rejoin'; code: string; playerId: string; reconnectToken: string }
  | { type: 'room:update_settings'; settings: Partial<OnlineRoomSettings> }
  | { type: 'room:update_avatar'; name: string; avatar: AvatarConfig }
  | { type: 'room:start' }
  | { type: 'game:answer'; optionIndex: number }
  | { type: 'game:next' }
  | { type: 'game:reaction'; reactionId: SafeReactionId }
  | { type: 'game:play_again' }
  | { type: 'room:leave' };
