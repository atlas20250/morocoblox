import { useState } from 'react';
import { Coins, Flame, Star, Trash2, Trophy } from 'lucide-react';
import { WORLDS } from '../data/questions';
import { SavedProgress } from '../types/game';

interface ScoresViewProps {
  progress: SavedProgress;
  onResetProgress: () => void;
}

export function ScoresView({ progress, onResetProgress }: ScoresViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const overallAccuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;
  const masteredWorlds = WORLDS.filter((w) => progress.worldProgress[w.id]?.completed).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pop-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Scores & Progress
          </h1>
          <p className="text-slate-600 font-semibold">
            Every quiz run, coin, and star is saved right on this device.
          </p>
        </div>

        {!confirmReset ? (
          <button
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset Progress</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
            <span className="text-xs font-bold text-rose-800">Erase all saved scores?</span>
            <button
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
            >
              Yes, Reset
            </button>
            <button
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1 rounded-lg bg-white text-slate-700 text-xs font-bold border border-slate-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 tabular-nums">
        <div className="bg-white rounded-2xl border border-slate-200 border-b-4 border-b-slate-300 p-5">
          <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-amber-500" /> Dirham Coins
          </p>
          <p className="font-display text-3xl font-bold text-slate-900 mt-1">{progress.coins}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 border-b-4 border-b-slate-300 p-5">
          <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-500" /> Worlds Cleared
          </p>
          <p className="font-display text-3xl font-bold text-slate-900 mt-1">
            {masteredWorlds}/{WORLDS.length}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 border-b-4 border-b-slate-300 p-5">
          <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-orange-500" /> Best Streak
          </p>
          <p className="font-display text-3xl font-bold text-slate-900 mt-1">{progress.bestStreak}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 border-b-4 border-b-slate-300 p-5">
          <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-emerald-600" /> Accuracy
          </p>
          <p className="font-display text-3xl font-bold text-slate-900 mt-1">{overallAccuracy}%</p>
        </div>
      </div>

      {/* World Mastery */}
      <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">World Stars</h2>
        <div className="divide-y divide-slate-100">
          {WORLDS.map((w) => {
            const wp = progress.worldProgress[w.id];
            const bestStars = wp?.bestStars ?? 0;
            return (
              <div key={w.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-display font-bold text-slate-900">{w.title}</p>
                  <p className="text-xs font-semibold text-slate-500">{w.region}</p>
                </div>
                <div className="flex items-center gap-5 tabular-nums">
                  <span className="text-sm font-bold text-slate-600">
                    Best: {wp?.bestScore ?? 0} pts
                  </span>
                  <div className="flex items-center gap-0.5" aria-label={`${bestStars} out of 3 stars`}>
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`w-5 h-5 ${
                          n <= bestStars ? 'fill-amber-400 text-amber-500' : 'text-slate-200 fill-slate-100'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Runs Table */}
      <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900">Recent Runs</h2>
        {progress.history.length === 0 ? (
          <p className="text-sm font-semibold text-slate-500 py-6 text-center">
            No quizzes played yet. Jump into a Moroccan world to record your first high score!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-xs font-bold">
                  <th className="py-2.5 pr-4">Player</th>
                  <th className="py-2.5 pr-4">World</th>
                  <th className="py-2.5 pr-4">Mode</th>
                  <th className="py-2.5 pr-4">Correct</th>
                  <th className="py-2.5 pr-4">Score</th>
                  <th className="py-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-800">
                {progress.history.map((rec) => (
                  <tr key={rec.id}>
                    <td className="py-3 pr-4 font-bold text-slate-900">{rec.playerName}</td>
                    <td className="py-3 pr-4">{rec.worldTitle}</td>
                    <td className="py-3 pr-4 text-slate-500">{rec.mode === 'SQUAD' ? 'Squad' : rec.mode === 'MEGA' ? 'Mega Mix' : 'Solo'}</td>
                    <td className="py-3 pr-4">
                      {rec.correct}/{rec.total}
                    </td>
                    <td className="py-3 pr-4 font-bold text-emerald-700">{rec.score}</td>
                    <td className="py-3 text-slate-500 whitespace-nowrap">{rec.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
