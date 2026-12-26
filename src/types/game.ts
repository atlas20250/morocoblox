export type GameScreen =
  | 'TITLE_MENU'
  | 'WORLD_SELECT'
  | 'SQUAD_SETUP'
  | 'AVATAR_STUDIO'
  | 'SCORES'
  | 'PLAYING'
  | 'PAUSED'
  | 'ROUND_SUMMARY'
  | 'GAME_OVER';

export type GameMode = 'SOLO' | 'SQUAD' | 'MEGA';

export type WorldId =
  | 'marrakech'
  | 'chefchaouen'
  | 'sahara'
  | 'fes_casa'
  | 'culture_feast';

export type HatStyle = 'tarbouche' | 'tagelmust' | 'cap' | 'crown' | 'headband' | 'none';
export type HairStyle = 'none' | 'long_blonde_stripes' | 'bob' | 'short';
export type BottomStyle = 'pants' | 'skirt';
export type ExpressionStyle = 'smile' | 'excited' | 'shades' | 'wink';

export interface AvatarConfig {
  name: string;
  skinColor: string;
  outfitColor: string;
  pantsColor: string;
  hat: HatStyle;
  hatColor: string;
  expression: ExpressionStyle;
  hairStyle?: HairStyle;
  bottomStyle?: BottomStyle;
}

export interface CosmeticItem {
  id: string;
  label: string;
  type: 'hat' | 'outfit' | 'expression';
  value: string;
  cost: number;
  previewColor?: string;
}

export interface Question {
  id: string;
  worldId: WorldId;
  topic: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  funFact: string;
  difficulty: 1 | 2 | 3;
}

export interface WorldInfo {
  id: WorldId;
  title: string;
  subtitle: string;
  region: string;
  description: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  stoneColor: string;
  stoneTop: string;
  imageUrl?: string;
  questionCount: number;
}

export interface SquadPlayer {
  id: string;
  name: string;
  avatar: AvatarConfig;
  score: number;
  correctCount: number;
  wrongCount: number;
  streak: number;
  bestStreak: number;
}

export interface ScoreRecord {
  id: string;
  date: string;
  mode: GameMode;
  worldTitle: string;
  playerName: string;
  score: number;
  correct: number;
  total: number;
  coinsEarned: number;
  stars: number;
}

export interface WorldProgress {
  completed: boolean;
  bestScore: number;
  bestStars: number;
  plays: number;
}

export interface SavedProgress {
  coins: number;
  totalCorrect: number;
  totalAnswered: number;
  bestStreak: number;
  avatar: AvatarConfig;
  unlockedCosmetics: string[];
  worldProgress: Partial<Record<WorldId, WorldProgress>>;
  history: ScoreRecord[];
  muted: boolean;
}
