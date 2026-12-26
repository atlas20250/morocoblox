import { useState } from 'react';
import { Play, Plus, Trash2, Users } from 'lucide-react';
import { SQUAD_PRESETS, WORLDS } from '../data/questions';
import { AvatarConfig, WorldId } from '../types/game';
import { BlockAvatar } from './BlockAvatar';

interface SquadSetupProps {
  defaultPlayerAvatar: AvatarConfig;
  relaxedMode: boolean;
  onToggleRelaxed: (value: boolean) => void;
  onStartSquad: (players: AvatarConfig[], worldId: WorldId | 'mega', roundsPerPlayer: number) => void;
}

export function SquadSetup({
  defaultPlayerAvatar,
  relaxedMode,
  onToggleRelaxed,
  onStartSquad,
}: SquadSetupProps) {
  const [players, setPlayers] = useState<AvatarConfig[]>([
    { ...defaultPlayerAvatar, name: defaultPlayerAvatar.name || 'Player 1' },
    { ...SQUAD_PRESETS[1] }, // Ali
    { ...SQUAD_PRESETS[2] }, // Samia
  ]);
  const [selectedWorld, setSelectedWorld] = useState<WorldId | 'mega'>('mega');
  const [roundsPerPlayer, setRoundsPerPlayer] = useState(3);

  const handleRename = (idx: number, name: string) => {
    setPlayers((prev) => prev.map((p, i) => (i === idx ? { ...p, name } : p)));
  };

  const handleAddPlayer = () => {
    if (players.length >= 4) return;
    const preset = SQUAD_PRESETS[players.length] ?? SQUAD_PRESETS[3];
    setPlayers((prev) => [...prev, { ...preset }]);
  };

  const handleRemovePlayer = (idx: number) => {
    if (players.length <= 2) return;
    setPlayers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleStart = () => {
    const cleaned = players.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `Player ${idx + 1}`,
    }));
    onStartSquad(cleaned, selectedWorld, roundsPerPlayer);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pop-in">
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Squad Battle (Pass & Play)
        </h1>
        <p className="text-slate-600 font-semibold max-w-2xl">
          Play together on one screen! Built for you, Ali, Samia, and family—take turns hopping across Morocco and crown the trivia champion.
        </p>
      </div>

      {/* Players Row */}
      <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-display text-xl font-bold text-slate-900">
            <Users className="w-5 h-5 text-emerald-600" />
            <span>Players ({players.length}/4)</span>
          </div>
          {players.length < 4 && (
            <button
              onClick={handleAddPlayer}
              className="block-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 border-b-[3px] border-b-sky-300 font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Dad / Friend</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {players.map((player, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex flex-col items-center gap-3 relative"
            >
              {players.length > 2 && (
                <button
                  onClick={() => handleRemovePlayer(idx)}
                  aria-label={`Remove ${player.name}`}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <BlockAvatar avatar={player} size={78} state="idle" />
              <div className="w-full space-y-1">
                <label className="block text-xs font-bold text-slate-500 text-center">
                  Player {idx + 1}
                </label>
                <input
                  type="text"
                  maxLength={14}
                  value={player.name}
                  onChange={(e) => handleRename(idx, e.target.value)}
                  className="w-full text-center px-3 py-2 rounded-xl bg-white border-2 border-slate-200 focus:border-emerald-500 focus:outline-none font-display font-bold text-slate-900"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Match Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-slate-900">Choose Topic</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              onClick={() => setSelectedWorld('mega')}
              className={`block-btn px-3.5 py-2.5 rounded-xl border-2 border-b-4 text-left font-bold text-sm cursor-pointer ${
                selectedWorld === 'mega'
                  ? 'bg-emerald-50 border-emerald-500 border-b-emerald-700 text-emerald-950'
                  : 'bg-slate-50 border-slate-200 border-b-slate-300 text-slate-800 hover:bg-sky-50'
              }`}
            >
              Mixed Morocco Mix
            </button>
            {WORLDS.map((w) => (
              <button
                key={w.id}
                onClick={() => setSelectedWorld(w.id)}
                className={`block-btn px-3.5 py-2.5 rounded-xl border-2 border-b-4 text-left font-bold text-sm cursor-pointer truncate ${
                  selectedWorld === w.id
                    ? 'bg-emerald-50 border-emerald-500 border-b-emerald-700 text-emerald-950'
                    : 'bg-slate-50 border-slate-200 border-b-slate-300 text-slate-800 hover:bg-sky-50'
                }`}
              >
                {w.title}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">Questions Per Player</h2>
            <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl w-fit">
              {[2, 3, 4].map((num) => (
                <button
                  key={num}
                  onClick={() => setRoundsPerPlayer(num)}
                  className={`px-4 py-2 rounded-lg font-bold text-sm cursor-pointer transition-colors whitespace-nowrap ${
                    roundsPerPlayer === num
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {num} each
                </button>
              ))}
            </div>

            <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={relaxedMode}
                onChange={(e) => onToggleRelaxed(e.target.checked)}
                className="w-5 h-5 accent-emerald-600 rounded"
              />
              <span className="text-sm font-bold text-slate-700">
                Relaxed mode (no countdown timer)
              </span>
            </label>
          </div>

          <button
            onClick={handleStart}
            className="block-btn w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Start Squad Battle</span>
          </button>
        </div>
      </div>
    </div>
  );
}
