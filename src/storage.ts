import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SaveData } from './types';

const SAVE_KEY = 'gemstone_cascade_save';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 2,
  unlockedStage: 1,
  highScore: 0,
  blitzHighScore: 0,
  stageStars: {},
};

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE, stageStars: {} };
  }
  const stars: Record<string, number> = {};
  if (raw.stageStars && typeof raw.stageStars === 'object') {
    for (const [k, v] of Object.entries(raw.stageStars)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        stars[k] = Math.max(0, Math.min(3, Math.floor(v)));
      }
    }
  }
  return {
    schemaVersion: 2,
    unlockedStage:
      typeof raw.unlockedStage === 'number' && Number.isFinite(raw.unlockedStage) && raw.unlockedStage >= 1
        ? Math.floor(raw.unlockedStage)
        : 1,
    highScore:
      typeof raw.highScore === 'number' && Number.isFinite(raw.highScore) && raw.highScore >= 0
        ? Math.floor(raw.highScore)
        : 0,
    blitzHighScore:
      typeof raw.blitzHighScore === 'number' && Number.isFinite(raw.blitzHighScore) && raw.blitzHighScore >= 0
        ? Math.floor(raw.blitzHighScore)
        : 0,
    stageStars: stars,
  };
}

export async function saveProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12000 });
}
