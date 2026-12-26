import { Coins, Home, RotateCcw, Star, Trophy } from 'lucide-react';
import { AvatarConfig, GameMode, SquadPlayer, WorldInfo } from '../types/game';
import { BlockAvatar } from './BlockAvatar';
import { WorldImage } from './WorldImage';

interface ResultsViewProps {
  mode: GameMode;
  world: WorldInfo;
  score: number;
  correctCount: number;
  totalQuestions: number;
  coinsEarned: number;
  bestStreak: number;
  stars: number;
  avatar: AvatarConfig;
  squadPlayers: SquadPlayer[];
  gameOverReason: 'completed' | 'hearts';
  onPlayAgain: () => void;
  onGoHome: () => void;
}

export function ResultsView({
  mode,
  world,
  score,
  correctCount,
  totalQuestions,
  coinsEarned,
  bestStreak,
  stars,
  avatar,
  squadPlayers,
  gameOverReason,
  onPlayAgain,
  onGoHome,
}: ResultsViewProps) {
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  if (mode === 'SQUAD') {
    const ranked = [...squadPlayers].sort((a, b) => {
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
                Squad Battle Complete
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold">
                {winner ? `${winner.name} Wins the Crown!` : 'Great Game, Squad!'}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-8">
            {/* Blocky Podium */}
            <div className="flex items-end justify-center gap-3 sm:gap-5 pt-4">
              {[ranked[1], ranked[0], ranked[2]].filter(Boolean).map((player) => {
                const rank = ranked.findIndex((p) => p.id === player.id) + 1;
                const height = rank === 1 ? 'h-32 bg-amber-400 border-amber-700' : rank === 2 ? 'h-24 bg-slate-200 border-slate-400' : 'h-20 bg-orange-200 border-orange-500';
                return (
                  <div key={player.id} className="flex flex-col items-center w-28 sm:w-36">
                    <BlockAvatar
                      avatar={rank === 1 ? { ...player.avatar, hat: 'crown', hatColor: '#F59E0B' } : player.avatar}
                      size={rank === 1 ? 82 : 68}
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

            {/* Full Standings */}
            <div className="border-t border-slate-100 pt-5 space-y-2.5">
              {ranked.map((player, idx) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between gap-4 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 tabular-nums"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-display font-bold text-slate-500 w-6">#{idx + 1}</span>
                    <span className="font-bold text-slate-900 truncate">{player.name}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm font-bold shrink-0">
                    <span className="text-slate-600">{player.correctCount} right</span>
                    <span className="text-emerald-700">{player.score} pts</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={onPlayAgain}
                className="block-btn inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Play Again</span>
              </button>
              <button
                onClick={onGoHome}
                className="block-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 text-slate-800 font-display font-bold text-base border-b-4 border-slate-300 cursor-pointer"
              >
                <Home className="w-5 h-5" />
                <span>Home</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 animate-pop-in">
      <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 overflow-hidden">
        <div className="relative h-44 w-full">
          <WorldImage world={world} />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent" />
          <div className="absolute bottom-5 left-0 right-0 px-6 text-center text-white space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
              {mode === 'MEGA' ? 'Mixed Morocco Mega Quiz' : world.title}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold">
              {gameOverReason === 'hearts'
                ? 'Good Try, Explorer!'
                : stars === 3
                  ? 'Morocco Master!'
                  : 'Awesome Obby Run!'}
            </h1>
          </div>
        </div>

        <div className="p-6 sm:p-8 flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-3">
            <BlockAvatar avatar={avatar} size={96} state={gameOverReason === 'completed' ? 'hop' : 'idle'} />
            <div className="flex items-center gap-2" aria-label={`${stars} out of 3 stars`}>
              {[1, 2, 3].map((n) => (
                <Star
                  key={n}
                  className={`w-9 h-9 ${
                    n <= stars
                      ? 'fill-amber-400 text-amber-500 drop-shadow-[0_3px_0_rgba(180,83,9,0.4)]'
                      : 'fill-slate-100 text-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-center tabular-nums">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-bold text-slate-500">Score</p>
              <p className="font-display text-2xl font-bold text-slate-900 mt-1">{score}</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
              <p className="text-xs font-bold text-emerald-700">Correct</p>
              <p className="font-display text-2xl font-bold text-emerald-900 mt-1">
                {correctCount}/{totalQuestions}
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
              <p className="text-xs font-bold text-amber-700">Coins</p>
              <p className="font-display text-2xl font-bold text-amber-900 mt-1 inline-flex items-center justify-center gap-1">
                <Coins className="w-5 h-5 text-amber-500" />+{coinsEarned}
              </p>
            </div>
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4">
              <p className="text-xs font-bold text-sky-700">Best Streak</p>
              <p className="font-display text-2xl font-bold text-sky-900 mt-1 inline-flex items-center justify-center gap-1">
                <Trophy className="w-4 h-4 text-sky-600" />
                {bestStreak} · {accuracy}%
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              onClick={onPlayAgain}
              className="block-btn inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Play Again</span>
            </button>
            <button
              onClick={onGoHome}
              className="block-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 text-slate-800 font-display font-bold text-base border-b-4 border-slate-300 cursor-pointer"
            >
              <Home className="w-5 h-5" />
              <span>All Worlds</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
