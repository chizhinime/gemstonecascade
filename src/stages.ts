import { CandyColor, StageBoardSetup, StageConfig } from './types';

export const BLITZ_DURATION_SECONDS = 60;

export const BLITZ_STAGE_CONFIG: StageConfig = {
  stage: 0,
  title: 'Timed Blitz',
  challengeTag: '60s Rush',
  moves: 999,
  numColors: 5,
  starThresholds: [4000, 8000, 14000],
  objectives: [],
};

const BASE_STAGES: StageConfig[] = [
  {
    stage: 1,
    title: 'Frosted Tray',
    challengeTag: 'Ice',
    moves: 22,
    numColors: 5,
    starThresholds: [1400, 2600, 4200],
    objectives: [
      { kind: 'frost', target: 8 },
      { kind: 'score', target: 1200 },
    ],
    setup: {
      frost: [
        { row: 3, col: 2, layers: 1 },
        { row: 3, col: 3, layers: 1 },
        { row: 3, col: 4, layers: 1 },
        { row: 3, col: 5, layers: 1 },
        { row: 4, col: 2, layers: 1 },
        { row: 4, col: 3, layers: 1 },
        { row: 4, col: 4, layers: 1 },
        { row: 4, col: 5, layers: 1 },
      ],
    },
  },
  {
    stage: 2,
    title: 'Double Glaze',
    challengeTag: 'Double Ice',
    moves: 24,
    numColors: 5,
    starThresholds: [2200, 3800, 5600],
    objectives: [
      { kind: 'frost', target: 12 },
      { kind: 'collect', color: 2, target: 14 },
    ],
    setup: {
      frost: [
        { row: 2, col: 3, layers: 1 },
        { row: 2, col: 4, layers: 1 },
        { row: 3, col: 2, layers: 1 },
        { row: 3, col: 3, layers: 2 },
        { row: 3, col: 4, layers: 2 },
        { row: 3, col: 5, layers: 1 },
        { row: 4, col: 2, layers: 1 },
        { row: 4, col: 3, layers: 2 },
        { row: 4, col: 4, layers: 2 },
        { row: 4, col: 5, layers: 1 },
        { row: 5, col: 3, layers: 2 },
        { row: 5, col: 4, layers: 2 },
      ],
    },
  },
  {
    stage: 3,
    title: 'Caramel Lattice',
    challengeTag: 'Cages',
    moves: 24,
    numColors: 5,
    starThresholds: [2600, 4400, 6800],
    objectives: [
      { kind: 'cage', target: 8 },
      { kind: 'score', target: 2400 },
    ],
    setup: {
      cages: [
        { row: 2, col: 2 },
        { row: 2, col: 5 },
        { row: 3, col: 3 },
        { row: 3, col: 4 },
        { row: 4, col: 3 },
        { row: 4, col: 4 },
        { row: 5, col: 2 },
        { row: 5, col: 5 },
      ],
    },
  },
  {
    stage: 4,
    title: 'Cherry Drop',
    challengeTag: 'Cherries',
    moves: 24,
    numColors: 5,
    starThresholds: [2800, 4600, 7000],
    objectives: [
      { kind: 'ingredient', target: 3 },
      { kind: 'score', target: 2500 },
    ],
    setup: {
      ingredients: {
        initial: [
          { row: 0, col: 2 },
          { row: 1, col: 5 },
        ],
        totalToSpawn: 3,
        maxOnBoard: 2,
      },
    },
  },
  {
    stage: 5,
    title: 'Fuse Box',
    challengeTag: 'Bombs',
    moves: 24,
    numColors: 6,
    starThresholds: [3600, 5800, 8600],
    objectives: [
      { kind: 'collect', color: 0, target: 16 },
      { kind: 'collect', color: 3, target: 16 },
      { kind: 'score', target: 3400 },
    ],
    setup: {
      bombs: {
        initial: [
          { row: 2, col: 2, timer: 10 },
          { row: 2, col: 5, timer: 12 },
        ],
        spawnIntervalMoves: 7,
        spawnTimer: 10,
        maxOnBoard: 2,
      },
    },
  },
  {
    stage: 6,
    title: 'Syrup Spill',
    challengeTag: 'Syrup',
    moves: 25,
    numColors: 6,
    starThresholds: [4000, 6400, 9400],
    objectives: [
      { kind: 'syrup', target: 6 },
      { kind: 'score', target: 3600 },
    ],
    setup: {
      syrup: [
        { row: 3, col: 1 },
        { row: 4, col: 1 },
        { row: 3, col: 2 },
        { row: 3, col: 6 },
        { row: 4, col: 6 },
        { row: 4, col: 5 },
      ],
    },
  },
  {
    stage: 7,
    title: 'Grand Pantry',
    challengeTag: 'Mixed',
    moves: 26,
    numColors: 6,
    starThresholds: [4800, 7600, 11200],
    objectives: [
      { kind: 'ingredient', target: 3 },
      { kind: 'frost', target: 8 },
      { kind: 'cage', target: 6 },
    ],
    setup: {
      ingredients: {
        initial: [
          { row: 0, col: 2 },
          { row: 0, col: 5 },
        ],
        totalToSpawn: 3,
        maxOnBoard: 2,
      },
      cages: [
        { row: 3, col: 1 },
        { row: 3, col: 2 },
        { row: 3, col: 3 },
        { row: 3, col: 4 },
        { row: 3, col: 5 },
        { row: 3, col: 6 },
      ],
      frost: [
        { row: 5, col: 2, layers: 2 },
        { row: 5, col: 3, layers: 2 },
        { row: 5, col: 4, layers: 2 },
        { row: 5, col: 5, layers: 2 },
        { row: 6, col: 2, layers: 1 },
        { row: 6, col: 3, layers: 1 },
        { row: 6, col: 4, layers: 1 },
        { row: 6, col: 5, layers: 1 },
      ],
    },
  },
  {
    stage: 8,
    title: 'Crystal Vault',
    challengeTag: 'All Hazards',
    moves: 28,
    numColors: 6,
    starThresholds: [6000, 9400, 13600],
    objectives: [
      { kind: 'frost', target: 10 },
      { kind: 'syrup', target: 6 },
      { kind: 'score', target: 5500 },
    ],
    setup: {
      frost: [
        { row: 2, col: 3, layers: 2 },
        { row: 2, col: 4, layers: 2 },
        { row: 3, col: 2, layers: 1 },
        { row: 3, col: 3, layers: 2 },
        { row: 3, col: 4, layers: 2 },
        { row: 3, col: 5, layers: 1 },
        { row: 4, col: 2, layers: 1 },
        { row: 4, col: 3, layers: 2 },
        { row: 4, col: 4, layers: 2 },
        { row: 4, col: 5, layers: 1 },
      ],
      syrup: [
        { row: 5, col: 1 },
        { row: 6, col: 1 },
        { row: 6, col: 2 },
        { row: 5, col: 6 },
        { row: 6, col: 6 },
        { row: 6, col: 5 },
      ],
      cages: [
        { row: 2, col: 2 },
        { row: 2, col: 5 },
      ],
      bombs: {
        initial: [
          { row: 1, col: 3, timer: 11 },
          { row: 1, col: 4, timer: 13 },
        ],
        spawnIntervalMoves: 8,
        spawnTimer: 11,
        maxOnBoard: 2,
      },
    },
  },
];

export const TOTAL_CAMPAIGN_STAGES = BASE_STAGES.length;

export function getAllBaseStages(): readonly StageConfig[] {
  return BASE_STAGES;
}

export function getStageConfig(stageNum: number): StageConfig {
  const clamped = Math.max(1, Math.floor(stageNum));
  if (clamped <= BASE_STAGES.length) {
    return BASE_STAGES[clamped - 1];
  }
  // Procedural endless stages beyond Stage 8 rotating through challenge combos
  const extra = clamped - BASE_STAGES.length;
  const targetScore = 6200 + extra * 1800;
  const c1 = ((clamped * 2) % 6) as CandyColor;
  const variant = extra % 3;

  const setup: StageBoardSetup = {};
  const objectives: StageConfig['objectives'] = [{ kind: 'score', target: targetScore }];
  let challengeTag = 'Endless Cascade';

  if (variant === 1) {
    challengeTag = 'Ice & Cages';
    setup.frost = [
      { row: 3, col: 2, layers: 2 },
      { row: 3, col: 3, layers: 2 },
      { row: 3, col: 4, layers: 2 },
      { row: 3, col: 5, layers: 2 },
      { row: 4, col: 2, layers: 1 },
      { row: 4, col: 3, layers: 2 },
      { row: 4, col: 4, layers: 2 },
      { row: 4, col: 5, layers: 1 },
    ];
    setup.cages = [
      { row: 2, col: 2 },
      { row: 2, col: 5 },
      { row: 5, col: 2 },
      { row: 5, col: 5 },
    ];
    objectives.push({ kind: 'frost', target: 8 }, { kind: 'cage', target: 4 });
  } else if (variant === 2) {
    challengeTag = 'Cherries & Bombs';
    setup.ingredients = {
      initial: [
        { row: 0, col: 2 },
        { row: 0, col: 5 },
      ],
      totalToSpawn: 3,
      maxOnBoard: 2,
    };
    setup.bombs = {
      initial: [{ row: 2, col: 3, timer: 11 }],
      spawnIntervalMoves: 8,
      spawnTimer: 10,
      maxOnBoard: 2,
    };
    objectives.push({ kind: 'ingredient', target: 3 }, { kind: 'collect', color: c1, target: 20 });
  } else {
    challengeTag = 'Syrup & Ice';
    setup.syrup = [
      { row: 3, col: 1 },
      { row: 4, col: 1 },
      { row: 3, col: 6 },
      { row: 4, col: 6 },
    ];
    setup.frost = [
      { row: 2, col: 3, layers: 2 },
      { row: 2, col: 4, layers: 2 },
      { row: 5, col: 3, layers: 2 },
      { row: 5, col: 4, layers: 2 },
    ];
    objectives.push({ kind: 'syrup', target: 4 }, { kind: 'frost', target: 4 });
  }

  return {
    stage: clamped,
    title: `Stage ${clamped}`,
    challengeTag,
    moves: Math.max(24, 28 - Math.floor(extra / 4)),
    numColors: 6,
    starThresholds: [targetScore, Math.round(targetScore * 1.45), Math.round(targetScore * 2.0)],
    objectives,
    setup,
  };
}
