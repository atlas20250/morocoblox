import { AvatarConfig, SavedProgress } from '../types/game';

const STORAGE_KEY = 'marocblox_progress_v1';

export const DEFAULT_AVATAR: AvatarConfig = {
  name: 'Explorer',
  skinColor: '#E5B28A',
  outfitColor: '#059669',
  pantsColor: '#1E3A5F',
  hat: 'tarbouche',
  hatColor: '#DC2626',
  expression: 'smile',
};

export const DEFAULT_PROGRESS: SavedProgress = {
  coins: 120,
  totalCorrect: 0,
  totalAnswered: 0,
  bestStreak: 0,
  avatar: DEFAULT_AVATAR,
  unlockedCosmetics: ['hat_none', 'hat_tarbouche', 'hat_cap', 'outfit_emerald', 'outfit_blue', 'outfit_red', 'outfit_pink', 'expr_smile', 'expr_excited'],
  worldProgress: {},
  history: [],
  muted: false,
};

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      coins: typeof parsed.coins === 'number' ? parsed.coins : DEFAULT_PROGRESS.coins,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      avatar: { ...DEFAULT_AVATAR, ...(parsed.avatar ?? {}) },
      unlockedCosmetics: Array.isArray(parsed.unlockedCosmetics)
        ? Array.from(new Set([...DEFAULT_PROGRESS.unlockedCosmetics, ...parsed.unlockedCosmetics]))
        : DEFAULT_PROGRESS.unlockedCosmetics,
      worldProgress: parsed.worldProgress ?? {},
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 30) : [],
      muted: Boolean(parsed.muted),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
