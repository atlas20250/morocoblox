import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Home,
  LogOut,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { getWorldById } from '../data/questions';
import { SAFE_REACTIONS } from '../types/multiplayer';
import type {
  OnlineReactionEvent,
  OnlineRoomSnapshot,
  SafeReactionId,
} from '../types/multiplayer';
import { playCorrect, playJump, playVictory, playWrong } from '../utils/sound';
import { BlockAvatar } from './BlockAvatar';
import { WorldImage } from './WorldImage';

interface OnlineQuizStageProps {
  room: OnlineRoomSnapshot;
  youId: string;
  muted: boolean;
  recentReaction: OnlineReactionEvent | null;
  onToggleMute: () => void;
  onSubmitAnswer: (optionIndex: number) => void;
  onNextQuestion: () => void;
  onSendReaction: (reactionId: SafeReactionId) => void;
  onPlayAgain: () => void;
  onLeaveRoom: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function OnlineQuizStage({
  room,
  youId,
  muted,
  recentReaction,
  onToggleMute,
  onSubmitAnswer,
  onNextQuestion,
  onSendReaction,
  onPlayAgain,
  onLeaveRoom,
}: OnlineQuizStageProps) {
  const [secondsLeft, setSecondsLeft] = useState(room.settings.secondsPerQuestion);
  const isHost = room.hostId === youId;
  const world = getWorldById(
    room.currentQuestion?.worldId ?? (room.settings.worldId === 'mega' ? 'fes_casa' : room.settings.worldId)
  );
  const you = room.players.find((p) => p.id === youId) ?? null;

  // Play sound effects on server phase transitions
  useEffect(() => {
    if (room.phase === 'REVEAL' && you) {
      if (you.lastAnswerCorrect) {
        playCorrect(muted);
        playJump(muted);
      } else {
        playWrong(muted);
      }
    } else if (room.phase === 'FINISHED') {
      playVictory(muted);
    }
  }, [room.phase, room.questionIndex, you?.lastAnswerCorrect, muted]);

  // Smooth local countdown synced to authoritative server timestamp
  useEffect(() => {
    const update = () => {
      if (room.phase === 'QUESTION' && room.questionEndsAt) {
        setSecondsLeft(Math.max(0, Math.ceil((room.questionEndsAt - Date.now()) / 1000)));
      } else if (room.phase === 'REVEAL' && room.revealEndsAt) {
        setSecondsLeft(Math.max(0, Math.ceil((room.revealEndsAt - Date.now()) / 1000)));
      } else {
        setSecondsLeft(0);
      }
    };
    update();
    const id = window.setInterval(update, 250);
    return () => window.clearInterval(id);
  }, [room.phase, room.questionEndsAt, room.revealEndsAt]);

  // Keyboard shortcuts 1-4 / A-D
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (room.phase !== 'QUESTION' || room.mySelectedOption !== null) return;
      const map: Record<string, number> = {
        '1': 0,
        a: 0,
        '2': 1,
        b: 1,
        '3': 2,
        c: 2,
        '4': 3,
        d: 3,
      };
      const key = e.key.toLowerCase();
      if (key in map) {
        e.preventDefault();
        onSubmitAnswer(map[key]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [room.phase, room.mySelectedOption, onSubmitAnswer]);

  // Podium Finished View
  if (room.phase === 'FINISHED') {
    const ranked = [...room.players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.correctCount - a.correctCount;
    });
    const winner = ranked[0];

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-pop-in">
        <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 overflow-hidden">
          <div className="relative h-44 w-full">
            <WorldImage world={world} />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent" />
            <div className="absolute bottom-5 left-0 right-0 px-6 text-center text-white space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Online Race Finished · Room {room.code}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold">
                {winner ? `${winner.name} Wins the Crown!` : 'Awesome Online Race!'}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            <div className="flex items-end justify-center gap-3 sm:gap-6 pt-4">
              {[ranked[1], ranked[0], ranked[2]].filter(Boolean).map((player) => {
                const rank = ranked.findIndex((p) => p.id === player.id) + 1;
                const height =
                  rank === 1
                    ? 'h-32 bg-amber-400 border-amber-700'
                    : rank === 2
                      ? 'h-24 bg-slate-200 border-slate-400'
                      : 'h-20 bg-orange-200 border-orange-500';
                return (
                  <div key={player.id} className="flex flex-col items-center w-28 sm:w-36">
                    <BlockAvatar
                      avatar={
                        rank === 1
                          ? { ...player.avatar, hat: 'crown', hatColor: '#F59E0B' }
                          : player.avatar
                      }
                      size={rank === 1 ? 84 : 68}
                      state={rank === 1 ? 'hop' : 'idle'}
                    />
                    <span className="font-display font-bold text-slate-900 text-base truncate max-w-full mt-1">
                      {player.name}
                    </span>
                    <span className="text-xs font-bold text-slate-600 tabular-nums mb-2">
                      {player.score} pts
                    </span>
                    <div
                      className={`w-full rounded-t-2xl border-2 border-b-0 flex flex-col items-center justify-center font-display font-bold text-slate-900 ${height}`}
                    >
                      <span className="text-2xl">#{rank}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-slate-100 pt-5 space-y-2.5">
              {ranked.map((p, idx) => (
                <div
                  key={p.id}
                  className={`flex items-center justify-between gap-4 px-4 py-3 rounded-2xl border tabular-nums ${
                    p.id === youId
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-display font-bold text-slate-500 w-7">#{idx + 1}</span>
                    <span className="font-bold text-slate-900 truncate">
                      {p.name}
                      {p.id === youId ? ' (You)' : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm font-bold shrink-0">
                    <span className="text-slate-600">
                      {p.correctCount}/{room.totalQuestions} right
                    </span>
                    <span className="text-emerald-700">{p.score} pts</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {isHost ? (
                <button
                  onClick={onPlayAgain}
                  className="block-btn inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer"
                >
                  <RotateCcw className="w-5 h-5" />
                  <span>Play Another Round</span>
                </button>
              ) : (
                <p className="text-sm font-bold text-slate-600 px-4">
                  Waiting for host to start another round...
                </p>
              )}
              <button
                onClick={onLeaveRoom}
                className="block-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 text-slate-800 font-display font-bold text-base border-b-4 border-slate-300 cursor-pointer"
              >
                <Home className="w-5 h-5" />
                <span>Leave Room</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const question = room.currentQuestion;
  if (!question) return null;

  const isReveal = room.phase === 'REVEAL';
  const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);
  const answeredCount = room.players.filter((p) => p.hasAnswered).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Online Match HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl px-4 py-3 border border-slate-200 border-b-4 border-b-slate-300">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onLeaveRoom}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer shrink-0 whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Leave</span>
          </button>
          <div className="min-w-0">
            <p className="font-display font-bold text-slate-900 truncate text-base leading-tight">
              Room {room.code} · {world.title}
            </p>
            <p className="text-xs text-slate-500 font-semibold tabular-nums">
              Question {room.questionIndex + 1} of {room.totalQuestions} · {answeredCount}/
              {room.players.length} answered
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-sm font-bold tabular-nums shrink-0">
          <div className="flex items-center gap-1 text-emerald-700">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>{you?.score ?? 0} pts</span>
          </div>

          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg ${
              room.phase === 'QUESTION' && secondsLeft <= 6
                ? 'bg-rose-100 text-rose-700'
                : 'bg-sky-50 text-sky-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{secondsLeft}s</span>
          </div>

          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Live Multi-Player Obby Race Lanes */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-200 border-b-[6px] border-b-slate-300 bg-slate-900 p-4 sm:p-5">
        <div className="absolute inset-0 opacity-35">
          <WorldImage world={world} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/75 to-slate-950/85" />

        <div className="relative z-10 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-200">
            <span>Live Obby Race</span>
            {recentReaction && (
              <span
                key={recentReaction.id}
                className="text-amber-300 animate-pop-in"
              >
                {recentReaction.playerName}: {recentReaction.label}
              </span>
            )}
          </div>

          {sortedPlayers.map((p) => {
            const pct =
              room.totalQuestions > 0
                ? Math.min(100, Math.round((p.progressStep / room.totalQuestions) * 100))
                : 0;
            const isYou = p.id === youId;
            return (
              <div key={p.id} className="flex items-center gap-3">
                <div className="w-24 sm:w-28 shrink-0 flex items-center gap-1.5 min-w-0">
                  <span
                    className={`font-display font-bold text-sm truncate ${
                      isYou ? 'text-amber-300' : 'text-white'
                    }`}
                  >
                    {p.name}
                  </span>
                  {p.hasAnswered && !isReveal && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                </div>

                {/* Track */}
                <div className="relative flex-1 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center px-1 overflow-hidden">
                  <div
                    className="h-2.5 rounded-full bg-emerald-400/50 transition-all duration-500"
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                  <div
                    className="absolute top-1/2 -translate-y-1/2 transition-all duration-500"
                    style={{ left: `calc(${pct}% - ${pct > 85 ? 30 : 4}px)` }}
                  >
                    <BlockAvatar
                      avatar={p.avatar}
                      size={32}
                      state={isReveal && p.lastAnswerCorrect ? 'hop' : isReveal && p.lastAnswerCorrect === false ? 'wobble' : 'static'}
                    />
                  </div>
                </div>

                <div className="w-20 shrink-0 text-right tabular-nums">
                  <p className="font-display font-bold text-sm text-white leading-tight">
                    {p.score}
                  </p>
                  {isReveal && p.lastPointsGained > 0 && (
                    <p className="text-[11px] font-bold text-emerald-300 leading-tight">
                      +{p.lastPointsGained}
                    </p>
                  )}
                  {!p.connected && (
                    <p className="text-[11px] font-bold text-amber-300 leading-tight">Offline</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-5 sm:p-8 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-500">
            {world.title} · {question.topic}
          </p>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 leading-snug text-balance">
            {question.prompt}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {question.options.map((opt, idx) => {
            const isSelected = room.mySelectedOption === idx;
            const isCorrectOpt = isReveal && question.correctIndex === idx;
            const isWrongPick = isReveal && isSelected && !isCorrectOpt;

            let classes =
              'bg-slate-50 hover:bg-sky-50 text-slate-900 border-slate-200 border-b-slate-300';
            let letterClasses = 'bg-white text-slate-700 border-slate-200';

            if (isReveal) {
              if (isCorrectOpt) {
                classes = 'bg-emerald-50 text-emerald-950 border-emerald-400 border-b-emerald-600';
                letterClasses = 'bg-emerald-600 text-white border-emerald-700';
              } else if (isWrongPick) {
                classes = 'bg-rose-50 text-rose-950 border-rose-400 border-b-rose-600';
                letterClasses = 'bg-rose-600 text-white border-rose-700';
              } else {
                classes = 'bg-slate-50 text-slate-400 border-slate-200 opacity-60';
              }
            } else if (isSelected) {
              classes = 'bg-sky-50 text-sky-950 border-sky-500 border-b-sky-700';
              letterClasses = 'bg-sky-600 text-white border-sky-700';
            } else if (room.mySelectedOption !== null) {
              classes = 'bg-slate-50 text-slate-400 border-slate-200 opacity-70';
            }

            return (
              <button
                key={idx}
                disabled={isReveal || room.mySelectedOption !== null}
                onClick={() => onSubmitAnswer(idx)}
                className={`block-btn flex items-center gap-3.5 text-left px-4 py-4 rounded-2xl border-2 border-b-[5px] min-h-[64px] cursor-pointer disabled:cursor-default ${classes}`}
              >
                <span
                  className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center font-display font-bold text-sm shrink-0 ${letterClasses}`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="font-bold text-base sm:text-lg leading-snug flex-1">{opt}</span>
                {isReveal && isCorrectOpt && (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                )}
                {isWrongPick && <XCircle className="w-6 h-6 text-rose-600 shrink-0" />}
              </button>
            );
          })}
        </div>

        {/* Locked-in waiting notice */}
        {room.phase === 'QUESTION' && room.mySelectedOption !== null && (
          <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-bold text-sky-900 flex flex-wrap items-center justify-between gap-2">
            <span>Answer locked in! Waiting for the other players ({answeredCount}/{room.players.length})...</span>
          </div>
        )}

        {/* Reveal Banner */}
        {isReveal && (
          <div
            className={`rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border animate-pop-in ${
              you?.lastAnswerCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 font-display font-bold text-lg">
                {you?.lastAnswerCorrect ? (
                  <>
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                    <span>Great Jump! +{you.lastPointsGained} pts</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>
                      Answer:{' '}
                      {question.correctIndex !== undefined ? question.options[question.correctIndex] : ''}
                    </span>
                  </>
                )}
              </div>
              {question.funFact && (
                <p className="text-sm font-semibold opacity-90">
                  Did you know? {question.funFact}
                </p>
              )}
            </div>

            {isHost ? (
              <button
                onClick={onNextQuestion}
                className="block-btn inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-900 text-white font-display font-bold text-sm border-b-4 border-slate-700 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>
                  {room.questionIndex + 1 >= room.totalQuestions ? 'Show Podium' : 'Next Jump'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <span className="text-xs font-bold opacity-80 shrink-0 tabular-nums">
                Next jump in {secondsLeft}s...
              </span>
            )}
          </div>
        )}

        {/* Quick Safe Cheers */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 mr-1">Cheer:</span>
          {SAFE_REACTIONS.map((r) => (
            <button
              key={r.id}
              onClick={() => onSendReaction(r.id)}
              className="block-btn px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 border-b-2 border-b-amber-300 font-display font-bold text-xs cursor-pointer whitespace-nowrap"
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
