import { Check, Coins, Lock } from 'lucide-react';
import { BOTTOM_COLORS, COSMETICS, HAIR_OPTIONS, SKIN_TONES, SQUAD_PRESETS } from '../data/questions';
import type { AvatarConfig, BottomStyle, CosmeticItem, ExpressionStyle, HairStyle, HatStyle } from '../types/game';
import { BlockAvatar } from './BlockAvatar';

interface AvatarStudioProps {
  avatar: AvatarConfig;
  coins: number;
  unlockedCosmetics: string[];
  onUpdateAvatar: (patch: Partial<AvatarConfig>) => void;
  onUnlockCosmetic: (item: CosmeticItem) => void;
  onDone: () => void;
}

export function AvatarStudio({
  avatar,
  coins,
  unlockedCosmetics,
  onUpdateAvatar,
  onUnlockCosmetic,
  onDone,
}: AvatarStudioProps) {
  const hats = COSMETICS.filter((c) => c.type === 'hat');
  const outfits = COSMETICS.filter((c) => c.type === 'outfit');
  const expressions = COSMETICS.filter((c) => c.type === 'expression');

  const isSelected = (item: CosmeticItem) => {
    if (item.type === 'hat') return avatar.hat === item.value;
    if (item.type === 'outfit') return avatar.outfitColor === item.value;
    return avatar.expression === item.value;
  };

  const handleSelectItem = (item: CosmeticItem) => {
    const unlocked = item.cost === 0 || unlockedCosmetics.includes(item.id);
    if (!unlocked) {
      if (coins >= item.cost) {
        onUnlockCosmetic(item);
      }
      return;
    }
    if (item.type === 'hat') {
      onUpdateAvatar({
        hat: item.value as HatStyle,
        hatColor: item.previewColor ?? avatar.hatColor,
      });
    } else if (item.type === 'outfit') {
      onUpdateAvatar({ outfitColor: item.value });
    } else {
      onUpdateAvatar({ expression: item.value as ExpressionStyle });
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-pop-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            Avatar Studio
          </h1>
          <p className="text-slate-600 font-semibold">
            Style your blocky explorer and unlock Moroccan headgear with coins you earn.
          </p>
        </div>
        <div className="flex items-center gap-2 text-lg font-display font-bold text-amber-800 bg-amber-50 border border-amber-200 px-4 py-2 rounded-2xl tabular-nums">
          <Coins className="w-5 h-5 text-amber-500" />
          <span>{coins} Dirham Coins</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Preview Stage */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 flex flex-col items-center gap-5">
          <div className="w-full rounded-2xl bg-gradient-to-b from-sky-100 via-sky-50 to-emerald-50 border border-slate-200 py-8 flex flex-col items-center justify-center">
            <BlockAvatar avatar={avatar} size={132} state="idle" />
            <div className="w-28 h-5 rounded-lg bg-emerald-500 border-2 border-slate-900 shadow-[0_5px_0_#047857] -mt-2" />
          </div>

          <div className="w-full space-y-2">
            <label htmlFor="avatar-name-input" className="block text-sm font-bold text-slate-700">
              Your Explorer Name
            </label>
            <input
              id="avatar-name-input"
              type="text"
              maxLength={18}
              value={avatar.name}
              onChange={(e) => onUpdateAvatar({ name: e.target.value })}
              placeholder="Enter your name"
              className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none font-bold text-slate-900"
            />
          </div>

          <div className="w-full space-y-2 pt-1">
            <p className="text-xs font-bold text-slate-500 text-center">Quick Load Preset</p>
            <div className="grid grid-cols-3 gap-2">
              {SQUAD_PRESETS.slice(0, 3).map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => onUpdateAvatar({ ...preset })}
                  className="block-btn px-2 py-2 rounded-xl bg-slate-50 hover:bg-pink-50 border border-slate-200 border-b-[3px] border-b-slate-300 font-bold text-xs text-slate-800 cursor-pointer truncate"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={onDone}
            className="block-btn w-full py-3 rounded-2xl bg-emerald-600 text-white font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer"
          >
            Save & Play
          </button>
        </div>

        {/* Customization Controls */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 p-6 space-y-7">
          {/* Hair Style */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Hair Style</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {HAIR_OPTIONS.map((opt) => {
                const active = (avatar.hairStyle ?? 'none') === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() =>
                      onUpdateAvatar({
                        hairStyle: opt.value as HairStyle,
                        ...(opt.value !== 'none' ? { hat: 'none' } : {}),
                      })
                    }
                    className={`block-btn p-3 rounded-2xl border-2 border-b-4 text-left flex items-center justify-between gap-2 cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 border-b-emerald-700'
                        : 'bg-slate-50 border-slate-200 border-b-slate-300 hover:bg-sky-50'
                    }`}
                  >
                    <span className="font-bold text-sm text-slate-900">{opt.label}</span>
                    {active && <Check className="w-4 h-4 text-emerald-700 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skirt or Pants */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Skirt or Pants</h2>
            <div className="flex flex-wrap items-center gap-3">
              {(['skirt', 'pants'] as BottomStyle[]).map((style) => {
                const active = (avatar.bottomStyle ?? 'pants') === style;
                return (
                  <button
                    key={style}
                    onClick={() => onUpdateAvatar({ bottomStyle: style })}
                    className={`block-btn px-5 py-2.5 rounded-2xl border-2 border-b-4 font-bold text-sm capitalize cursor-pointer ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 border-b-emerald-700 text-emerald-950'
                        : 'bg-slate-50 border-slate-200 border-b-slate-300 text-slate-800 hover:bg-sky-50'
                    }`}
                  >
                    {style === 'skirt' ? 'Skirt' : 'Pants'}
                  </button>
                );
              })}

              <div className="flex flex-wrap items-center gap-2 ml-1">
                {BOTTOM_COLORS.map((bc) => {
                  const active = avatar.pantsColor === bc.color;
                  return (
                    <button
                      key={bc.color}
                      onClick={() => onUpdateAvatar({ pantsColor: bc.color })}
                      aria-label={`Select ${bc.label} color`}
                      title={bc.label}
                      className={`w-9 h-9 rounded-xl border-2 cursor-pointer flex items-center justify-center transition-transform ${
                        active ? 'border-slate-900 scale-110 ring-2 ring-emerald-300' : 'border-slate-300 hover:scale-105'
                      }`}
                      style={{ backgroundColor: bc.color }}
                    >
                      {active && <Check className="w-4 h-4 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          {/* Skin Tone */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Skin Tone</h2>
            <div className="flex flex-wrap items-center gap-3">
              {SKIN_TONES.map((tone) => {
                const active = avatar.skinColor === tone;
                return (
                  <button
                    key={tone}
                    onClick={() => onUpdateAvatar({ skinColor: tone })}
                    aria-label={`Select skin tone ${tone}`}
                    className={`w-11 h-11 rounded-2xl border-2 transition-transform cursor-pointer flex items-center justify-center ${
                      active ? 'border-slate-900 scale-110 ring-4 ring-emerald-200' : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: tone }}
                  >
                    {active && <Check className="w-5 h-5 text-slate-900" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Headgear */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Moroccan Hats & Gear</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {hats.map((item) => {
                const unlocked = item.cost === 0 || unlockedCosmetics.includes(item.id);
                const active = isSelected(item);
                const affordable = coins >= item.cost;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectItem(item)}
                    disabled={!unlocked && !affordable}
                    className={`block-btn p-3 rounded-2xl border-2 border-b-4 text-left flex flex-col gap-1.5 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 border-b-emerald-700'
                        : unlocked
                          ? 'bg-slate-50 border-slate-200 border-b-slate-300 hover:bg-sky-50'
                          : 'bg-amber-50/60 border-amber-200 border-b-amber-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-slate-900 truncate">{item.label}</span>
                      {active ? (
                        <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                      ) : !unlocked ? (
                        <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      ) : null}
                    </div>
                    <span className="text-xs font-bold text-slate-500 tabular-nums">
                      {unlocked ? (active ? 'Equipped' : 'Owned') : `Unlock · ${item.cost} coins`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Outfit Colors */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Outfit Color</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {outfits.map((item) => {
                const unlocked = item.cost === 0 || unlockedCosmetics.includes(item.id);
                const active = isSelected(item);
                const affordable = coins >= item.cost;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectItem(item)}
                    disabled={!unlocked && !affordable}
                    className={`block-btn p-3 rounded-2xl border-2 border-b-4 text-left flex items-center gap-3 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 border-b-emerald-700'
                        : 'bg-slate-50 border-slate-200 border-b-slate-300 hover:bg-sky-50'
                    }`}
                  >
                    <span
                      className="w-8 h-8 rounded-xl border-2 border-slate-900 shrink-0"
                      style={{ backgroundColor: item.previewColor }}
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">{item.label}</p>
                      <p className="text-xs font-bold text-slate-500 tabular-nums">
                        {unlocked ? (active ? 'Equipped' : 'Owned') : `${item.cost} coins`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Face Expressions */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-slate-900">Face Expression</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {expressions.map((item) => {
                const unlocked = item.cost === 0 || unlockedCosmetics.includes(item.id);
                const active = isSelected(item);
                const affordable = coins >= item.cost;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectItem(item)}
                    disabled={!unlocked && !affordable}
                    className={`block-btn p-3 rounded-2xl border-2 border-b-4 text-center cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 border-b-emerald-700'
                        : 'bg-slate-50 border-slate-200 border-b-slate-300 hover:bg-sky-50'
                    }`}
                  >
                    <p className="font-bold text-sm text-slate-900">{item.label}</p>
                    <p className="text-xs font-bold text-slate-500 tabular-nums">
                      {unlocked ? (active ? 'Equipped' : 'Owned') : `${item.cost} coins`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
