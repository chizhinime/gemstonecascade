export type CandyColor = 0 | 1 | 2 | 3 | 4 | 5;

export type SpecialType = 'none' | 'striped_h' | 'striped_v' | 'wrapped' | 'prism';

export type TileKind = 'candy' | 'ingredient' | 'syrup';

export type GameMode = 'campaign' | 'blitz';

export type FailReason = 'none' | 'moves' | 'bomb' | 'time';

export interface CandyMeta {
  color: CandyColor;
  key: string;
  name: string;
  assetPath: string;
  hex: number;
  cssHex: string;
}

export const CANDY_CATALOG: readonly CandyMeta[] = [
  { color: 0, key: 'candy_ruby', name: 'Ruby Heart', assetPath: 'assets/sprites/candy_ruby.png', hex: 0xff2e55, cssHex: '#ff2e55' },
  { color: 1, key: 'candy_amber', name: 'Amber Star', assetPath: 'assets/sprites/candy_amber.png', hex: 0xff9a1f, cssHex: '#ff9a1f' },
  { color: 2, key: 'candy_emerald', name: 'Emerald Drop', assetPath: 'assets/sprites/candy_emerald.png', hex: 0x2de855, cssHex: '#2de855' },
  { color: 3, key: 'candy_sapphire', name: 'Sapphire Gem', assetPath: 'assets/sprites/candy_sapphire.png', hex: 0x20a8ff, cssHex: '#20a8ff' },
  { color: 4, key: 'candy_amethyst', name: 'Amethyst Hex', assetPath: 'assets/sprites/candy_amethyst.png', hex: 0xb042ff, cssHex: '#b042ff' },
  { color: 5, key: 'candy_citrine', name: 'Citrine Bean', assetPath: 'assets/sprites/candy_citrine.png', hex: 0xffe42e, cssHex: '#ffe42e' },
] as const;

export const PRISM_ASSET = {
  key: 'candy_prism',
  assetPath: 'assets/sprites/candy_prism.png',
};

export const INGREDIENT_ASSET = {
  key: 'ingredient_cherry',
  assetPath: 'assets/sprites/ingredient_cherry.png',
};

export const SYRUP_ASSET = {
  key: 'blocker_syrup',
  assetPath: 'assets/sprites/blocker_syrup.png',
};

export interface TileData {
  id: number;
  row: number;
  col: number;
  kind: TileKind;
  color: CandyColor; // For prism/ingredient/syrup, holds 0 as placeholder
  special: SpecialType;
  caged: boolean;
  bombTimer: number; // 0 = not a bomb, >0 = moves remaining before detonation
}

export type ObjectiveKind = 'score' | 'collect' | 'frost' | 'cage' | 'ingredient' | 'syrup';

export interface StageObjective {
  kind: ObjectiveKind;
  color?: CandyColor;
  target: number;
  current: number;
}

export interface StageBoardSetup {
  frost?: Array<{ row: number; col: number; layers: 1 | 2 }>;
  cages?: Array<{ row: number; col: number }>;
  syrup?: Array<{ row: number; col: number }>;
  ingredients?: {
    initial: Array<{ row: number; col: number }>;
    totalToSpawn: number;
    maxOnBoard: number;
  };
  bombs?: {
    initial: Array<{ row: number; col: number; timer: number }>;
    spawnIntervalMoves?: number;
    spawnTimer?: number;
    maxOnBoard?: number;
  };
}

export interface StageConfig {
  stage: number;
  title: string;
  challengeTag: string;
  moves: number;
  numColors: number; // 5 or 6
  starThresholds: [number, number, number];
  objectives: Array<{ kind: ObjectiveKind; color?: CandyColor; target: number }>;
  setup?: StageBoardSetup;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface SaveData {
  schemaVersion: number;
  unlockedStage: number;
  highScore: number;
  blitzHighScore: number;
  stageStars: Record<string, number>;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  mode: GameMode;
  stage: number;
  score: number;
  highScore: number;
  blitzHighScore: number;
  movesLeft: number;
  timeLeft: number;
  lives: number;
  sugarRush: number;
  combo: number;
  won: boolean;
  failReason: FailReason;
  starsEarned: number;
  busy: boolean;
  objectives: StageObjective[];
  frostRemaining: number;
  cagesRemaining: number;
  syrupCount: number;
  minBombTimer: number | null;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startStage(stage?: number): void;
  startBlitz(): void;
  triggerValidMove(): boolean;
  triggerSugarRush(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
