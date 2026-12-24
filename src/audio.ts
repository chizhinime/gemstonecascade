import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_cascade.mp3',
  swap: 'assets/audio/sfx_swap.wav',
  invalid: 'assets/audio/sfx_invalid.wav',
  pop: 'assets/audio/sfx_pop.wav',
  special: 'assets/audio/sfx_special.wav',
  stripe: 'assets/audio/sfx_stripe.wav',
  bomb: 'assets/audio/sfx_bomb.wav',
  prism: 'assets/audio/sfx_prism.wav',
  sugar_rush: 'assets/audio/sfx_sugar_rush.wav',
  stage_clear: 'assets/audio/sfx_stage_clear.wav',
  stage_fail: 'assets/audio/sfx_stage_fail.wav',
  ui_click: 'assets/audio/sfx_ui_click.wav',
};

// Rising pentatonic pitch multipliers for juicy cascade combos
const COMBO_RATES = [1.0, 1.122, 1.26, 1.498, 1.682, 2.0, 2.245];

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'gemstone_cascade_mute',
      defaultSfxMinGapMs: 35,
    });
  }

  async unlockAndStart(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    const muted = this.mgr.toggleMute();
    if (!muted && !this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 400 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  playSwap(): void {
    this.mgr.playSfx('swap', { volume: 0.55, jitter: 0.05 });
  }

  playInvalid(): void {
    this.mgr.playSfx('invalid', { volume: 0.6 });
  }

  playPop(comboIndex: number): void {
    const idx = Math.min(Math.max(0, comboIndex - 1), COMBO_RATES.length - 1);
    this.mgr.playSfx('pop', { volume: 0.65, rate: COMBO_RATES[idx], jitter: 0.03, minGapMs: 40 });
  }

  playSpecialCreate(): void {
    this.mgr.playSfx('special', { volume: 0.75 });
  }

  playStripeBlast(): void {
    this.mgr.playSfx('stripe', { volume: 0.75, jitter: 0.04 });
  }

  playBombBlast(): void {
    this.mgr.playSfx('bomb', { volume: 0.8 });
  }

  playPrismBlast(): void {
    this.mgr.playSfx('prism', { volume: 0.85 });
  }

  playSugarRush(): void {
    this.mgr.playSfx('sugar_rush', { volume: 0.85 });
  }

  playFrostCrack(): void {
    this.mgr.playSfx('pop', { volume: 0.62, rate: 1.85, jitter: 0.06, minGapMs: 50 });
  }

  playCageBreak(): void {
    this.mgr.playSfx('special', { volume: 0.68, rate: 1.38, jitter: 0.04, minGapMs: 50 });
  }

  playIngredientCollect(): void {
    this.mgr.playSfx('special', { volume: 0.85, rate: 1.2 });
  }

  playSyrupClear(): void {
    this.mgr.playSfx('pop', { volume: 0.65, rate: 0.78, jitter: 0.04, minGapMs: 50 });
  }

  playSyrupSpread(): void {
    this.mgr.playSfx('invalid', { volume: 0.52, rate: 0.72 });
  }

  playBombTick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.55, rate: 1.55, minGapMs: 80 });
  }

  playBombExplode(): void {
    this.mgr.playSfx('bomb', { volume: 0.95, rate: 0.74 });
  }

  playBlitzTick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.48, rate: 1.35, minGapMs: 120 });
  }

  playStageClear(): void {
    this.mgr.playSfx('stage_clear', { volume: 0.85 });
  }

  playStageFail(): void {
    this.mgr.playSfx('stage_fail', { volume: 0.75 });
  }

  playUiClick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.55 });
  }
}
