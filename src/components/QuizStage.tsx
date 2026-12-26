import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Heart,
  Lightbulb,
  SkipForward,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { AvatarConfig, GameMode, Question, SquadPlayer, WorldInfo } from '../types/game';
import { BlockAvatar } from './BlockAvatar';
import { WorldImage } from './WorldImage';

interface QuizStageProps {
  mode: GameMode;
  world: WorldInfo;
  questions: Question[];
  currentIndex: number;
  selectedOption: number | null;
  eliminatedOptions: number[];
  score: number;
  coinsEarned: number;
  totalCoins: number;
  hearts: number;
  maxHearts: number;
  streak: number;
  timeLeft: number;
  relaxedMode: boolean;
  muted: boolean;
  avatar: AvatarConfig;
  squadPlayers: SquadPlayer[];
  activePlayerIndex: number;
  waitingForPass: boolean;
  usedHint: boolean;
  usedTimeBoost: boolean;
  usedSkip: boolean;
  onStartTurn: () => void;
  onAnswer: (optionIndex: number) => void;
  onNext: () => void;
  onUseHint: () => void;
  onUseTimeBoost: () => void;
  onUseSkip: () => void;
  onToggleMute: () => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const CONFETTI_COLORS = ['#10B981', '#F59E0B', '#0284C7', '#EF4444', '#6366F1'];

export function QuizStage({
  mode,
  world,
  questions,
  currentIndex,
  selectedOption,
  eliminatedOptions,
  score,
  coinsEarned,
  totalCoins,
  hearts,
  maxHearts,
  streak,
  timeLeft,
  relaxedMode,
  muted,
  avatar,
  squadPlayers,
  activePlayerIndex,
  waitingForPass,
  usedHint,
  usedTimeBoost,
  usedSkip,
  onStartTurn,
  onAnswer,
  onNext,
  onUseHint,
  onUseTimeBoost,
  onUseSkip,
  onToggleMute,
  onExit,
}: QuizStageProps) {
  const question = questions[currentIndex];
  const isAnswered = selectedOption !== null;
  const isCorrect = isAnswered && selectedOption === question?.correctIndex;
  const currentPlayer = mode === 'SQUAD' ? squadPlayers[activePlayerIndex] : null;
  const displayAvatar = currentPlayer ? currentPlayer.avatar : avatar;

  const [avatarAnim, setAvatarAnim] = useState<'idle' | 'hop' | 'wobble'>('idle');
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (!isAnswered) {
      setAvatarAnim('idle');
      return;
    }
    if (isCorrect) {
      setAvatarAnim('hop');
      setBurstKey((k) => k + 1);
    } else {
      setAvatarAnim('wobble');
    }
    const timer = window.setTimeout(() => setAvatarAnim('idle'), 520);
    return () => window.clearTimeout(timer);
  }, [isAnswered, isCorrect, currentIndex]);

  // Keyboard shortcuts: 1-4 / A-D to answer, Enter / Space for next
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (waitingForPass) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onStartTurn();
        }
        return;
      }
      if (!question) return;
      if (isAnswered) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNext();
        }
        return;
      }
      const key = e.key.toLowerCase();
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
      if (key in map && !eliminatedOptions.includes(map[key])) {
        e.preventDefault();
        onAnswer(map[key]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [waitingForPass, isAnswered, question, eliminatedOptions, onAnswer, onNext, onStartTurn]);

  if (!question) return null;

  const totalSteps = questions.length;
  const activeStone = Math.min(currentIndex + (isCorrect ? 1 : 0), totalSteps);
  const progressPercent = Math.round(((currentIndex + (isAnswered ? 1 : 0)) / totalSteps) * 100);

  // Squad Mode: Pass-the-device friendly banner
  if (mode === 'SQUAD' && waitingForPass && currentPlayer) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-pop-in">
        <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 overflow-hidden text-center">
          <div className="relative h-40 w-full">
            <WorldImage world={world} />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/30 to-transparent" />
            <div className="absolute bottom-4 left-0 right-0 px-6 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Squad Battle · Round {Math.floor(currentIndex / squadPlayers.length) + 1}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Pass the Device to {currentPlayer.name}
              </h2>
            </div>
          </div>

          <div className="p-8 flex flex-col items-center gap-5">
            <BlockAvatar avatar={currentPlayer.avatar} size={104} state="idle" />
            <div className="space-y-1">
              <p className="text-lg font-bold text-slate-900">
                Your turn, {currentPlayer.name}!
              </p>
              <p className="text-sm text-slate-600 tabular-nums">
                Score: {currentPlayer.score} pts · Correct: {currentPlayer.correctCount}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={onStartTurn}
                className="block-btn inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer whitespace-nowrap"
              >
                <span>Start My Turn</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={onExit}
                className="px-5 py-3.5 rounded-2xl text-slate-600 hover:bg-slate-100 font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                Exit Game
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Compact Unobtrusive Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl px-4 py-3 border border-slate-200 border-b-4 border-b-slate-300">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer shrink-0 whitespace-nowrap"
            aria-label="Leave quiz and return to worlds"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div className="min-w-0">
            <p className="font-display font-bold text-slate-900 truncate text-base leading-tight">
              {mode === 'MEGA' ? 'Mixed Morocco Mega Quiz' : world.title}
            </p>
            <p className="text-xs text-slate-500 font-semibold tabular-nums">
              {mode === 'SQUAD' && currentPlayer
                ? `${currentPlayer.name}’s turn · Question ${currentIndex + 1} of ${totalSteps}`
                : `Stage ${currentIndex + 1} of ${totalSteps} · ${progressPercent}%`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm font-bold tabular-nums shrink-0">
          {mode !== 'SQUAD' && (
            <div className="flex items-center gap-1 text-rose-600" aria-label={`${hearts} of ${maxHearts} hearts left`}>
              <Heart className="w-4 h-4 fill-rose-500 text-rose-600" />
              <span>
                {hearts}/{maxHearts}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1 text-amber-700" aria-label={`${score} points`}>
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>{mode === 'SQUAD' && currentPlayer ? currentPlayer.score : score}</span>
          </div>

          <div className="flex items-center gap-1 text-emerald-700" aria-label={`${coinsEarned} coins earned`}>
            <Coins className="w-4 h-4 text-amber-500" />
            <span>{mode === 'SQUAD' ? totalCoins : `+${coinsEarned}`}</span>
          </div>

          {streak >= 2 && (
            <div className="hidden sm:flex items-center gap-1 text-orange-600">
              <Flame className="w-4 h-4 fill-orange-500 text-orange-600" />
              <span>{streak}x</span>
            </div>
          )}

          {!relaxedMode && (
            <div
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg ${
                timeLeft <= 6 ? 'bg-rose-100 text-rose-700' : 'bg-sky-50 text-sky-700'
              }`}
              aria-label={`${timeLeft} seconds remaining`}
            >
              <Clock className="w-4 h-4" />
              <span>{timeLeft}s</span>
            </div>
          )}

          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Live Blocky Obby Stepping-Stone Stage */}
      <div className="relative rounded-3xl overflow-hidden border border-slate-200 border-b-[6px] border-b-slate-300 h-44 sm:h-52">
        <WorldImage world={world} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/25 to-transparent" />

        {/* Mini celebratory confetti burst on right answer */}
        {isCorrect && (
          <div key={burstKey} className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 14 }).map((_, idx) => (
              <span
                key={idx}
                className="absolute top-6 w-3 h-3 rounded-sm animate-confetti-fall"
                style={{
                  left: `${12 + ((idx * 6.5) % 76)}%`,
                  backgroundColor: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
                  animationDelay: `${(idx % 5) * 60}ms`,
                }}
              />
            ))}
          </div>
        )}

        {/* Stepping stones track across the bottom */}
        <div className="absolute inset-x-0 bottom-0 px-4 sm:px-8 pb-4 pt-6 flex items-end justify-between gap-1.5 sm:gap-2.5 overflow-x-auto">
          {questions.map((q, idx) => {
            const isPast = idx < activeStone;
            const isCurrent = idx === activeStone;
            return (
              <div
                key={q.id}
                className="relative flex-1 min-w-[34px] max-w-[84px] flex flex-col items-center justify-end"
              >
                {isCurrent && (
                  <div className="relative -mb-1.5 z-10 flex flex-col items-center">
                    {isCorrect && (
                      <span
                        key={`coin-${burstKey}`}
                        className="absolute -top-7 whitespace-nowrap font-display font-bold text-xs text-amber-300 drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)] animate-coin-float"
                      >
                        +20 Coins
                      </span>
                    )}
                    <BlockAvatar avatar={displayAvatar} size={56} state={avatarAnim} />
                  </div>
                )}

                <div
                  className="w-full h-6 sm:h-7 rounded-lg border-2 border-slate-900 flex items-center justify-center font-display font-bold text-xs transition-transform duration-200"
                  style={{
                    backgroundColor: isPast ? '#10B981' : isCurrent ? world.stoneTop : '#E2E8F0',
                    boxShadow: `0 5px 0 ${isPast ? '#047857' : isCurrent ? world.stoneColor : '#64748B'}`,
                    color: isPast || isCurrent ? '#0F172A' : '#475569',
                    transform: isCurrent ? 'translateY(-3px)' : 'translateY(0)',
                  }}
                >
                  {isPast ? '✓' : idx + 1}
                </div>
              </div>
            );
          })}

          {/* Finish trophy arch block */}
          <div className="relative min-w-[44px] flex flex-col items-center justify-end shrink-0">
            {activeStone >= totalSteps && (
              <div className="relative -mb-1.5 z-10">
                <BlockAvatar avatar={displayAvatar} size={58} state="hop" />
              </div>
            )}
            <div
              className="w-full h-8 rounded-lg border-2 border-slate-900 bg-amber-400 flex items-center justify-center text-slate-950"
              style={{ boxShadow: '0 5px 0 #B45309' }}
              title="Finish Trophy!"
            >
              <Trophy className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-5 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-500">
            <span>
              {world.title} · {question.topic}
            </span>
            {mode === 'SQUAD' && (
              <span className="text-sky-700">
                {squadPlayers.map((p) => `${p.name}: ${p.score}`).join(' · ')}
              </span>
            )}
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 leading-snug text-balance">
            {question.prompt}
          </h2>
        </div>

        {/* Answer Options */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {question.options.map((opt, idx) => {
            const isEliminated = eliminatedOptions.includes(idx);
            const isSelected = selectedOption === idx;
            const isRightOption = idx === question.correctIndex;

            let btnClasses =
              'bg-slate-50 hover:bg-sky-50 text-slate-900 border-slate-200 border-b-slate-300';
            let letterClasses = 'bg-white text-slate-700 border-slate-200';

            if (isAnswered) {
              if (isRightOption) {
                btnClasses = 'bg-emerald-50 text-emerald-950 border-emerald-400 border-b-emerald-600';
                letterClasses = 'bg-emerald-600 text-white border-emerald-700';
              } else if (isSelected) {
                btnClasses = 'bg-rose-50 text-rose-950 border-rose-400 border-b-rose-600';
                letterClasses = 'bg-rose-600 text-white border-rose-700';
              } else {
                btnClasses = 'bg-slate-50 text-slate-400 border-slate-200 border-b-slate-200 opacity-60';
                letterClasses = 'bg-slate-100 text-slate-400 border-slate-200';
              }
            } else if (isEliminated) {
              btnClasses = 'bg-slate-100 text-slate-400 border-slate-200 border-b-slate-200 opacity-45 line-through cursor-not-allowed';
              letterClasses = 'bg-slate-200 text-slate-400 border-slate-300';
            }

            return (
              <button
                key={idx}
                disabled={isAnswered || isEliminated}
                onClick={() => onAnswer(idx)}
                className={`block-btn flex items-center gap-3.5 text-left px-4 py-4 rounded-2xl border-2 border-b-[5px] min-h-[64px] cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${btnClasses}`}
              >
                <span
                  className={`w-9 h-9 rounded-xl border-2 flex items-center justify-center font-display font-bold text-sm shrink-0 ${letterClasses}`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="font-bold text-base sm:text-lg leading-snug flex-1">{opt}</span>
                {isAnswered && isRightOption && (
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                )}
                {isAnswered && isSelected && !isRightOption && (
                  <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Mint Tea Power-Ups (visible while answering) */}
        {!isAnswered && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-500">
              Helpful Boosts (1 free each per run · press 1–4 or click):
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                disabled={usedHint}
                onClick={onUseHint}
                className="block-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 border-b-[3px] border-b-amber-400 text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
              >
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span>50/50 Hint</span>
              </button>
              {!relaxedMode && (
                <button
                  disabled={usedTimeBoost}
                  onClick={onUseTimeBoost}
                  className="block-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-300 border-b-[3px] border-b-sky-400 text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Clock className="w-4 h-4 text-sky-600" />
                  <span>+10s Time</span>
                </button>
              )}
              {mode !== 'SQUAD' && (
                <button
                  disabled={usedSkip}
                  onClick={onUseSkip}
                  className="block-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 border-b-[3px] border-b-slate-400 text-xs font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <SkipForward className="w-4 h-4 text-slate-600" />
                  <span>Skip Stone</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Instant Fun Fact Feedback */}
        {isAnswered && (
          <div
            className={`rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop-in border ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-amber-50 border-amber-200 text-amber-950'
            }`}
          >
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 font-display font-bold text-lg">
                {isCorrect ? (
                  <>
                    <Sparkles className="w-5 h-5 text-emerald-600" />
                    <span>Awesome Jump! Correct Answer</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-rose-600" />
                    <span>
                      {selectedOption === -1
                        ? `Time’s up! The answer is ${question.options[question.correctIndex]}.`
                        : `Good try! The answer is ${question.options[question.correctIndex]}.`}
                    </span>
                  </>
                )}
              </div>
              <p className="text-sm font-semibold opacity-90 leading-relaxed">
                Did you know? {question.funFact}
              </p>
            </div>
            <button
              onClick={onNext}
              className="block-btn inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 text-white font-display font-bold text-base border-b-4 border-slate-700 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <span>{currentIndex + 1 >= totalSteps ? 'See Results' : 'Next Jump'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
