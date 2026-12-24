import Phaser from 'phaser';
import {
  CANDY_CATALOG,
  CandyColor,
  FailReason,
  GameMode,
  GameScreen,
  GameStateSnapshot,
  INGREDIENT_ASSET,
  PRISM_ASSET,
  SYRUP_ASSET,
  SpecialType,
  StageConfig,
  StageObjective,
  TileData,
  TileKind,
} from '../types';
import { CellPos, GRID_SIZE, MatchBoard, MatchResolution, SpecialTriggerEffect } from '../board';
import { BLITZ_DURATION_SECONDS, BLITZ_STAGE_CONFIG, getStageConfig } from '../stages';
import { GameAudio } from '../audio';

interface CandyVisual {
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  sprite: Phaser.GameObjects.Image;
  overlay: Phaser.GameObjects.Graphics;
  cageOverlay: Phaser.GameObjects.Graphics;
  bombBadgeGfx: Phaser.GameObjects.Graphics;
  bombText: Phaser.GameObjects.Text;
  kind: TileKind;
  color: CandyColor;
  special: SpecialType;
  caged: boolean;
  bombTimer: number;
}

const COMBO_CALLOUTS = ['CASCADE', 'DOUBLE', 'TRIPLE', 'SUPER', 'MEGA'];

export class GameScene extends Phaser.Scene {
  private board = new MatchBoard();
  private visuals = new Map<number, CandyVisual>();
  private audio!: GameAudio;
  private onStateChange!: (snap: GameStateSnapshot, stageTitle: string) => void;
  private onStageResult!: (
    won: boolean,
    mode: GameMode,
    stage: number,
    score: number,
    stars: number
  ) => void;

  // Stage & scoring state
  private screen: GameScreen = 'title';
  private mode: GameMode = 'campaign';
  private stageConfig: StageConfig = getStageConfig(1);
  private score = 0;
  private highScore = 0;
  private blitzHighScore = 0;
  private movesLeft = 20;
  private movesTaken = 0;
  private timeLeft = 0;
  private lastEmittedSecond = -1;
  private sugarRush = 0;
  private combo = 0;
  private won = false;
  private failReason: FailReason = 'none';
  private starsEarned = 0;
  private objectives: StageObjective[] = [];
  private busy = false;
  private paused = false;
  private syrupClearedThisTurn = false;

  // Layout geometry
  private bgImage!: Phaser.GameObjects.Image;
  private boardFrame!: Phaser.GameObjects.Graphics;
  private boardCells!: Phaser.GameObjects.Graphics;
  private frostGfx!: Phaser.GameObjects.Graphics;
  private chuteGfx!: Phaser.GameObjects.Graphics;
  private boardRushGlow!: Phaser.GameObjects.Graphics;
  private selectionGfx!: Phaser.GameObjects.Graphics;
  private hintGfx!: Phaser.GameObjects.Graphics;
  private fxLayer!: Phaser.GameObjects.Container;
  private candyLayer!: Phaser.GameObjects.Container;
  private sparkleEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private shardEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private confettiEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private trailEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  private boardX = 0;
  private boardY = 0;
  private boardPx = 480;
  private cellSize = 60;

  // Input state
  private selectedCell: CellPos | null = null;
  private dragStartCell: CellPos | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private isDragging = false;
  private cursorCell: CellPos = { row: 3, col: 3 };
  private useKeyboardCursor = false;

  // Timers & idle hint
  private elapsed = 0;
  private idleSeconds = 0;
  private hintPair: [CellPos, CellPos] | null = null;
  private gamepadCooldown = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  public configure(opts: {
    audio: GameAudio;
    highScore: number;
    blitzHighScore: number;
    onStateChange: (snap: GameStateSnapshot, stageTitle: string) => void;
    onStageResult: (
      won: boolean,
      mode: GameMode,
      stage: number,
      score: number,
      stars: number
    ) => void;
  }): void {
    this.audio = opts.audio;
    this.highScore = opts.highScore;
    this.blitzHighScore = opts.blitzHighScore;
    this.onStateChange = opts.onStateChange;
    this.onStageResult = opts.onStageResult;
  }

  public syncHighScores(highScore: number, blitzHighScore: number): void {
    this.highScore = Math.max(this.highScore, highScore);
    this.blitzHighScore = Math.max(this.blitzHighScore, blitzHighScore);
  }

  public preload(): void {
    this.load.image('confection_bg', 'assets/backgrounds/confection_bg.png');
    for (const item of CANDY_CATALOG) {
      this.load.image(item.key, item.assetPath);
    }
    this.load.image(PRISM_ASSET.key, PRISM_ASSET.assetPath);
    this.load.image(INGREDIENT_ASSET.key, INGREDIENT_ASSET.assetPath);
    this.load.image(SYRUP_ASSET.key, SYRUP_ASSET.assetPath);
  }

  public create(): void {
    // Reset per-run flags cleanly
    this.busy = false;
    this.paused = false;
    this.selectedCell = null;
    this.dragStartCell = null;
    this.isDragging = false;
    this.hintPair = null;
    this.idleSeconds = 0;
    this.visuals.clear();

    if (!this.textures.exists('sparkle_dot')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(16, 16, 10);
      g.fillStyle(0xffffff, 0.42);
      g.fillCircle(16, 16, 16);
      g.generateTexture('sparkle_dot', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('star_flake')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillTriangle(16, 0, 20, 12, 12, 12);
      g.fillTriangle(16, 32, 20, 20, 12, 20);
      g.fillTriangle(0, 16, 12, 12, 12, 20);
      g.fillTriangle(32, 16, 20, 12, 20, 20);
      g.fillCircle(16, 16, 6);
      g.generateTexture('star_flake', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('gem_shard')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillTriangle(12, 1, 21, 12, 12, 23);
      g.fillTriangle(12, 1, 3, 12, 12, 23);
      g.lineStyle(2, 0xffffff, 0.9);
      g.lineBetween(12, 3, 18, 12);
      g.generateTexture('gem_shard', 24, 24);
      g.destroy();
    }

    if (!this.textures.exists('confetti_ribbon')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(2, 5, 20, 10, 4);
      g.generateTexture('confetti_ribbon', 24, 20);
      g.destroy();
    }

    this.bgImage = this.add.image(0, 0, 'confection_bg').setOrigin(0.5, 0.5).setDepth(0);

    this.trailEmitter = this.add.particles(0, 0, 'sparkle_dot', {
      emitting: false,
      maxParticles: 90,
      lifespan: { min: 220, max: 380 },
      speed: { min: 8, max: 38 },
      scale: { start: 0.62, end: 0 },
      alpha: { start: 0.9, end: 0 },
      blendMode: 'ADD',
    });
    this.trailEmitter.setDepth(28);

    this.shardEmitter = this.add.particles(0, 0, 'gem_shard', {
      emitting: false,
      maxParticles: 110,
      lifespan: { min: 360, max: 640 },
      speed: { min: 95, max: 280 },
      scale: { start: 0.85, end: 0.1 },
      alpha: { start: 1, end: 0 },
      rotate: { min: 0, max: 360 },
      gravityY: 420,
    });
    this.shardEmitter.setDepth(29);

    this.sparkleEmitter = this.add.particles(0, 0, 'star_flake', {
      emitting: false,
      maxParticles: 120,
      lifespan: { min: 420, max: 820 },
      speed: { min: 70, max: 250 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      rotate: { min: 0, max: 360 },
      gravityY: 200,
      blendMode: 'ADD',
    });
    this.sparkleEmitter.setDepth(30);

    this.confettiEmitter = this.add.particles(0, 0, 'confetti_ribbon', {
      emitting: false,
      maxParticles: 90,
      lifespan: { min: 650, max: 1150 },
      speed: { min: 130, max: 320 },
      scale: { start: 0.9, end: 0.25 },
      alpha: { start: 0.95, end: 0 },
      rotate: { min: 0, max: 360 },
      gravityY: 310,
    });
    this.confettiEmitter.setDepth(31);

    // Board graphics layers
    this.boardFrame = this.add.graphics().setDepth(2);
    this.boardCells = this.add.graphics().setDepth(3);
    this.frostGfx = this.add.graphics().setDepth(4);
    this.chuteGfx = this.add.graphics().setDepth(4);
    this.hintGfx = this.add.graphics().setDepth(5);
    this.selectionGfx = this.add.graphics().setDepth(6);
    this.boardRushGlow = this.add.graphics().setDepth(7);
    this.candyLayer = this.add.container(0, 0).setDepth(10);
    this.fxLayer = this.add.container(0, 0).setDepth(25);

    // Build initial live background board for the Title screen
    this.loadBoard(1, 'campaign', 'title');

    this.layoutScene(this.scale.width, this.scale.height);
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.handlePointerDown(pointer));
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => this.handlePointerMove(pointer));
    this.input.on('pointerup', () => this.handlePointerUp());

    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => this.handleKeyDown(ev));

    this.emitState();
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepVisuals(dt);
  }

  public stepSim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(step, remaining);
      this.stepVisuals(dt);
      this.time.update(this.elapsed * 1000, dt * 1000);
      this.tweens.update();
      remaining -= dt;
    }
  }

  private stepVisuals(dt: number): void {
    this.elapsed += dt;

    if (this.bgImage) {
      this.bgImage.x = this.scale.width * 0.5 + Math.sin(this.elapsed * 0.25) * 10;
      this.bgImage.y = this.scale.height * 0.5 + Math.cos(this.elapsed * 0.2) * 6;
    }

    // Timed Blitz countdown clock
    if (this.screen === 'playing' && this.mode === 'blitz' && !this.paused) {
      if (this.timeLeft > 0) {
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        const wholeSec = Math.ceil(this.timeLeft);
        if (wholeSec !== this.lastEmittedSecond) {
          this.lastEmittedSecond = wholeSec;
          if (wholeSec > 0 && wholeSec <= 5) {
            this.audio?.playBlitzTick();
          }
          this.emitState();
        }
        if (this.timeLeft <= 0 && !this.busy) {
          this.finishBlitzRun();
          return;
        }
      }
    }

    // Animate special candies, golden cherries, and urgent bomb badges
    for (const vis of this.visuals.values()) {
      if (vis.kind === 'ingredient') {
        const bob = Math.sin(this.elapsed * 4.2) * 2.5;
        vis.sprite.y = bob;
      } else if (vis.special === 'prism') {
        vis.sprite.angle = (this.elapsed * 38) % 360;
      } else if (vis.special === 'wrapped') {
        const pulse = 1 + Math.sin(this.elapsed * 6) * 0.06;
        vis.overlay.setScale(pulse);
      } else if (vis.special === 'striped_h' || vis.special === 'striped_v') {
        vis.overlay.alpha = 0.72 + Math.sin(this.elapsed * 7) * 0.24;
      }

      if (vis.bombTimer > 0) {
        const speed = vis.bombTimer <= 3 ? 11 : 4.5;
        const amp = vis.bombTimer <= 3 ? 0.14 : 0.05;
        const s = 1 + Math.sin(this.elapsed * speed) * amp;
        vis.bombText.setScale(s);
      }
    }

    // Pulse exit chutes gently when stage has drop-down ingredients
    if (this.board.hasIngredients) {
      this.chuteGfx.alpha = 0.65 + 0.35 * Math.sin(this.elapsed * 4.5);
    }

    // Idle hint pulse
    if (this.screen === 'playing' && !this.busy) {
      this.idleSeconds += dt;
      if (this.idleSeconds >= 4.5 && !this.hintPair) {
        this.hintPair = this.board.findHintMove();
      }
      this.drawHint();
    } else {
      this.idleSeconds = 0;
      if (this.hintPair) {
        this.hintPair = null;
        this.hintGfx.clear();
      }
    }

    this.pollGamepad(dt);
  }

  public startStage(stageNum: number): void {
    this.audio?.unlockAndStart();
    this.loadBoard(stageNum, 'campaign', 'playing');
    this.emitState();
  }

  public startBlitz(): void {
    this.audio?.unlockAndStart();
    this.loadBoard(0, 'blitz', 'playing');
    this.emitState();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p) {
      this.tweens.pauseAll();
    } else {
      this.tweens.resumeAll();
    }
  }

  public getSnapshot(): GameStateSnapshot {
    const center = this.cellToWorld(this.cursorCell.row, this.cursorCell.col);
    return {
      screen: this.screen,
      mode: this.mode,
      stage: this.stageConfig.stage,
      score: this.score,
      highScore: this.highScore,
      blitzHighScore: this.blitzHighScore,
      movesLeft: this.movesLeft,
      timeLeft: Math.max(0, Math.ceil(this.timeLeft)),
      lives: this.mode === 'blitz' ? Math.max(0, Math.ceil(this.timeLeft)) : this.movesLeft,
      sugarRush: this.sugarRush,
      combo: this.combo,
      won: this.won,
      failReason: this.failReason,
      starsEarned: this.starsEarned,
      busy: this.busy,
      objectives: this.objectives.map((o) => ({ ...o })),
      frostRemaining: this.board.countFrostCells(),
      cagesRemaining: this.board.countCagedCandies(),
      syrupCount: this.board.countSyrupTiles(),
      minBombTimer: this.board.getMinBombTimer(),
      player: { x: Math.round(center.x), y: Math.round(center.y) },
    };
  }

  public triggerValidMove(): boolean {
    if (this.screen !== 'playing' || this.busy) return false;
    const hint = this.board.findHintMove();
    if (!hint) return false;
    this.attemptSwap(hint[0], hint[1]);
    return true;
  }

  public triggerSugarRushNow(): boolean {
    if (this.screen !== 'playing' || this.busy) return false;
    this.busy = true;
    this.sugarRush = 100;
    this.triggerSugarRush();
    return true;
  }

  private loadBoard(stageNum: number, mode: GameMode, nextScreen: GameScreen): void {
    this.paused = false;
    this.tweens.resumeAll();
    this.tweens.killAll();
    this.clearAllVisuals();
    this.mode = mode;
    this.stageConfig = mode === 'blitz' ? BLITZ_STAGE_CONFIG : getStageConfig(stageNum);
    this.screen = nextScreen;
    this.score = 0;
    this.movesLeft = this.stageConfig.moves;
    this.movesTaken = 0;
    this.timeLeft = mode === 'blitz' ? BLITZ_DURATION_SECONDS : 0;
    this.lastEmittedSecond = Math.ceil(this.timeLeft);
    this.sugarRush = 0;
    this.combo = 0;
    this.won = false;
    this.failReason = 'none';
    this.starsEarned = 0;
    this.busy = false;
    this.syrupClearedThisTurn = false;
    this.selectedCell = null;
    this.hintPair = null;
    this.idleSeconds = 0;
    this.objectives = this.stageConfig.objectives.map((o) => ({
      kind: o.kind,
      color: o.color,
      target: o.target,
      current: 0,
    }));

    this.board.init(this.stageConfig.numColors, this.stageConfig.setup);
    this.layoutScene(this.scale.width, this.scale.height);
    this.rebuildAllCandyVisuals(nextScreen === 'playing');
    this.drawSelection();
  }

  private clearAllVisuals(): void {
    for (const vis of this.visuals.values()) {
      vis.container.destroy();
    }
    this.visuals.clear();
    this.frostGfx?.clear();
    this.chuteGfx?.clear();
    this.selectionGfx?.clear();
    this.hintGfx?.clear();
    this.boardRushGlow?.clear();
  }

  private rebuildAllCandyVisuals(animateDrop: boolean): void {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const tile = this.board.grid[r][c];
        if (!tile) continue;
        const vis = this.createCandyVisual(tile);
        const target = this.cellToWorld(r, c);
        if (animateDrop) {
          vis.container.setPosition(target.x, target.y - this.cellSize * 2.5);
          vis.container.setScale(0.5);
          this.tweens.add({
            targets: vis.container,
            y: target.y,
            scaleX: 1,
            scaleY: 1,
            duration: 280 + r * 26 + c * 14,
            ease: 'Back.easeOut',
          });
        } else {
          vis.container.setPosition(target.x, target.y);
        }
      }
    }
  }

  private getTextureKeyForTile(tile: TileData): string {
    if (tile.kind === 'ingredient') return INGREDIENT_ASSET.key;
    if (tile.kind === 'syrup') return SYRUP_ASSET.key;
    if (tile.special === 'prism') return PRISM_ASSET.key;
    return CANDY_CATALOG[tile.color].key;
  }

  private getSpriteScaleForKind(kind: TileKind): number {
    if (kind === 'syrup') return (this.cellSize * 0.9) / 256;
    if (kind === 'ingredient') return (this.cellSize * 0.88) / 256;
    return (this.cellSize * 0.84) / 256;
  }

  private createCandyVisual(tile: TileData): CandyVisual {
    const container = this.add.container(0, 0);
    const shadow = this.add.ellipse(
      0,
      this.cellSize * 0.34,
      this.cellSize * 0.62,
      this.cellSize * 0.2,
      0x16062c,
      tile.kind === 'syrup' ? 0.2 : 0.36
    );
    const texKey = this.getTextureKeyForTile(tile);
    const sprite = this.add.image(0, 0, texKey);
    sprite.setScale(this.getSpriteScaleForKind(tile.kind));

    const overlay = this.add.graphics();
    const cageOverlay = this.add.graphics();
    const bombBadgeGfx = this.add.graphics();
    const fontSize = Math.max(13, Math.round(this.cellSize * 0.31));
    const bombText = this.add
      .text(this.cellSize * 0.24, this.cellSize * 0.24, '', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${fontSize}px`,
        color: '#ffffff',
        stroke: '#2c0518',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    container.add([shadow, sprite, overlay, cageOverlay, bombBadgeGfx, bombText]);
    this.candyLayer.add(container);

    const vis: CandyVisual = {
      container,
      shadow,
      sprite,
      overlay,
      cageOverlay,
      bombBadgeGfx,
      bombText,
      kind: tile.kind,
      color: tile.color,
      special: tile.special,
      caged: tile.caged,
      bombTimer: tile.bombTimer,
    };

    this.refreshCandyOverlays(vis);
    this.visuals.set(tile.id, vis);
    return vis;
  }

  private refreshCandyOverlays(vis: CandyVisual): void {
    this.drawSpecialOverlay(vis.overlay, vis.special, vis.color);
    this.drawCageOverlay(vis.cageOverlay, vis.caged);
    this.drawBombBadge(vis.bombBadgeGfx, vis.bombText, vis.bombTimer);
  }

  private drawSpecialOverlay(g: Phaser.GameObjects.Graphics, special: SpecialType, color: CandyColor): void {
    g.clear();
    if (special === 'none') return;
    const r = this.cellSize * 0.4;
    if (special === 'striped_h') {
      g.lineStyle(Math.max(3, this.cellSize * 0.085), 0xffffff, 0.95);
      g.lineBetween(-r * 0.85, -r * 0.26, r * 0.85, -r * 0.26);
      g.lineBetween(-r * 0.85, r * 0.26, r * 0.85, r * 0.26);
      g.lineStyle(Math.max(1.5, this.cellSize * 0.04), CANDY_CATALOG[color].hex, 0.9);
      g.lineBetween(-r * 0.78, 0, r * 0.78, 0);
      g.fillStyle(0xffffff, 0.95);
      g.fillTriangle(-r * 1.05, 0, -r * 0.75, -r * 0.22, -r * 0.75, r * 0.22);
      g.fillTriangle(r * 1.05, 0, r * 0.75, -r * 0.22, r * 0.75, r * 0.22);
    } else if (special === 'striped_v') {
      g.lineStyle(Math.max(3, this.cellSize * 0.085), 0xffffff, 0.95);
      g.lineBetween(-r * 0.26, -r * 0.85, -r * 0.26, r * 0.85);
      g.lineBetween(r * 0.26, -r * 0.85, r * 0.26, r * 0.85);
      g.lineStyle(Math.max(1.5, this.cellSize * 0.04), CANDY_CATALOG[color].hex, 0.9);
      g.lineBetween(0, -r * 0.78, 0, r * 0.78);
      g.fillStyle(0xffffff, 0.95);
      g.fillTriangle(0, -r * 1.05, -r * 0.22, -r * 0.75, r * 0.22, -r * 0.75);
      g.fillTriangle(0, r * 1.05, -r * 0.22, r * 0.75, r * 0.22, r * 0.75);
    } else if (special === 'wrapped') {
      g.lineStyle(Math.max(3, this.cellSize * 0.075), 0xfff59d, 0.95);
      g.strokeRoundedRect(-r * 0.98, -r * 0.98, r * 1.96, r * 1.96, r * 0.35);
      g.lineStyle(Math.max(2, this.cellSize * 0.045), 0xffffff, 0.85);
      g.strokeCircle(0, 0, r * 0.62);
    } else if (special === 'prism') {
      g.lineStyle(Math.max(2, this.cellSize * 0.055), 0xffffff, 0.8);
      g.strokeCircle(0, 0, r * 1.02);
    }
  }

  private drawCageOverlay(g: Phaser.GameObjects.Graphics, caged: boolean): void {
    g.clear();
    if (!caged) return;
    const half = this.cellSize * 0.44;
    const w = Math.max(2, this.cellSize * 0.055);

    // Translucent spun-sugar glaze frame
    g.fillStyle(0xfff5d6, 0.16);
    g.fillRoundedRect(-half, -half, half * 2, half * 2, 10);

    // Criss-cross caramelized sugar lattice bars
    g.lineStyle(w + 1.5, 0x8a4b14, 0.65);
    g.lineBetween(-half * 0.82, -half * 0.32, half * 0.32, half * 0.82);
    g.lineBetween(-half * 0.32, -half * 0.82, half * 0.82, half * 0.32);
    g.lineBetween(half * 0.82, -half * 0.32, -half * 0.32, half * 0.82);
    g.lineBetween(half * 0.32, -half * 0.82, -half * 0.82, half * 0.32);

    g.lineStyle(w, 0xfff0c2, 0.92);
    g.lineBetween(-half * 0.82, -half * 0.32, half * 0.32, half * 0.82);
    g.lineBetween(-half * 0.32, -half * 0.82, half * 0.82, half * 0.32);
    g.lineBetween(half * 0.82, -half * 0.32, -half * 0.32, half * 0.82);
    g.lineBetween(half * 0.32, -half * 0.82, -half * 0.82, half * 0.32);

    // Glossy spun-sugar border rim
    g.lineStyle(Math.max(2.5, this.cellSize * 0.06), 0xffe49e, 0.95);
    g.strokeRoundedRect(-half, -half, half * 2, half * 2, 10);
  }

  private drawBombBadge(
    g: Phaser.GameObjects.Graphics,
    txt: Phaser.GameObjects.Text,
    timer: number
  ): void {
    g.clear();
    if (timer <= 0) {
      txt.setVisible(false);
      return;
    }
    const urgent = timer <= 3;
    const bx = this.cellSize * 0.22;
    const by = this.cellSize * 0.22;
    const br = Math.max(10, this.cellSize * 0.23);

    // Glowing fuse spark at top-right of candy
    g.lineStyle(2.5, 0xffd447, 0.95);
    g.lineBetween(0, -this.cellSize * 0.34, this.cellSize * 0.14, -this.cellSize * 0.44);
    g.fillStyle(urgent ? 0xff3b5c : 0xfff3a8, 1);
    g.fillCircle(this.cellSize * 0.16, -this.cellSize * 0.45, Math.max(3, this.cellSize * 0.065));

    // High-contrast countdown badge pill
    g.fillStyle(urgent ? 0xd90429 : 0x26083b, 0.95);
    g.fillCircle(bx, by, br);
    g.lineStyle(2.5, urgent ? 0xffea70 : 0xff6b8b, 1);
    g.strokeCircle(bx, by, br);

    const fontSize = Math.max(12, Math.round(this.cellSize * 0.3));
    txt.setFontSize(fontSize);
    txt.setPosition(bx, by);
    txt.setColor(urgent ? '#fff59d' : '#ffffff');
    txt.setText(String(timer));
    txt.setVisible(true);
  }

  private drawFrostLayer(): void {
    if (!this.frostGfx) return;
    this.frostGfx.clear();

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const layers = this.board.frostGrid[r]?.[c] ?? 0;
        if (layers <= 0) continue;

        const x = this.boardX + c * this.cellSize;
        const y = this.boardY + r * this.cellSize;
        const s = this.cellSize;

        if (layers >= 2) {
          // Thick 2-layer crystalline frost block
          this.frostGfx.fillStyle(0xc4f7ff, 0.62);
          this.frostGfx.fillRoundedRect(x + 2, y + 2, s - 4, s - 4, 10);
          // Glossy diagonal frost facet
          this.frostGfx.fillStyle(0xffffff, 0.35);
          this.frostGfx.fillTriangle(x + 5, y + 5, x + s * 0.68, y + 5, x + 5, y + s * 0.68);
          // Crisp icy rim
          this.frostGfx.lineStyle(3, 0xf0ffff, 0.95);
          this.frostGfx.strokeRoundedRect(x + 3, y + 3, s - 6, s - 6, 9);
          // Inner crystal bevel
          this.frostGfx.lineStyle(1.5, 0x5ce1ff, 0.85);
          this.frostGfx.strokeRoundedRect(x + 7, y + 7, s - 14, s - 14, 6);
        } else {
          // 1-layer cracked frost glaze
          this.frostGfx.fillStyle(0x8beeff, 0.34);
          this.frostGfx.fillRoundedRect(x + 2, y + 2, s - 4, s - 4, 10);
          this.frostGfx.lineStyle(2, 0xd4fbff, 0.78);
          this.frostGfx.strokeRoundedRect(x + 3, y + 3, s - 6, s - 6, 9);
          // Visible frost crack lines
          this.frostGfx.lineStyle(1.8, 0xffffff, 0.82);
          this.frostGfx.lineBetween(x + s * 0.2, y + s * 0.22, x + s * 0.52, y + s * 0.48);
          this.frostGfx.lineBetween(x + s * 0.52, y + s * 0.48, x + s * 0.8, y + s * 0.35);
          this.frostGfx.lineBetween(x + s * 0.52, y + s * 0.48, x + s * 0.42, y + s * 0.82);
        }
      }
    }
  }

  private drawExitChutes(): void {
    if (!this.chuteGfx) return;
    this.chuteGfx.clear();
    if (!this.board.hasIngredients) return;

    const bottomY = this.boardY + this.boardPx;
    const arrowW = Math.max(8, this.cellSize * 0.22);
    const arrowH = Math.max(7, this.cellSize * 0.15);

    for (let c = 0; c < GRID_SIZE; c++) {
      const cx = this.boardX + (c + 0.5) * this.cellSize;
      // Glowing golden chute glow bar at bottom of cell
      this.chuteGfx.fillStyle(0xffd447, 0.32);
      this.chuteGfx.fillRoundedRect(
        this.boardX + c * this.cellSize + 6,
        bottomY - 6,
        this.cellSize - 12,
        6,
        3
      );
      // Downward chevron arrow below bottom rim
      this.chuteGfx.fillStyle(0xffea70, 0.95);
      this.chuteGfx.fillTriangle(cx - arrowW, bottomY + 1, cx + arrowW, bottomY + 1, cx, bottomY + arrowH + 2);
    }
  }

  public layoutScene(width: number, height: number): void {
    if (!this.bgImage) return;

    const bgScale = Math.max((width + 32) / 2048, (height + 32) / 1024);
    this.bgImage.setScale(bgScale);
    this.bgImage.setPosition(width * 0.5, height * 0.5);

    const isPortrait = height > width * 1.05;
    const isCompactLandscape = !isPortrait && height <= 480;

    let availX = 16;
    let availY = 16;
    let availW = width - 32;
    let availH = height - 32;

    if (this.screen === 'title') {
      availX = 20;
      availY = 20;
      availW = width - 40;
      availH = height - 40;
    } else if (isPortrait) {
      const topReserve = Math.min(212, Math.max(166, height * 0.24));
      availX = 12;
      availY = topReserve;
      availW = width - 24;
      availH = height - topReserve - 16;
    } else if (isCompactLandscape) {
      const leftReserve = Math.min(255, Math.max(200, width * 0.29));
      availX = leftReserve + 8;
      availY = 10;
      availW = width - leftReserve - 20;
      availH = height - 20;
    } else {
      const leftReserve = Math.min(310, Math.max(230, width * 0.26));
      availX = leftReserve + 14;
      availY = 20;
      availW = width - leftReserve - 32;
      availH = height - 40;
    }

    const maxBoard = Math.max(220, Math.min(availW, availH, 640));
    this.cellSize = Math.floor(maxBoard / GRID_SIZE);
    this.boardPx = this.cellSize * GRID_SIZE;
    this.boardX = Math.round(availX + (availW - this.boardPx) * 0.5);
    this.boardY = Math.round(availY + (availH - this.boardPx) * 0.5);

    this.drawBoardBackdrop();
    this.drawFrostLayer();
    this.drawExitChutes();
    this.repositionAllCandies();
    this.drawSelection();
    this.drawHint();
  }

  private drawBoardBackdrop(): void {
    const pad = Math.max(10, Math.round(this.cellSize * 0.18));
    this.boardFrame.clear();
    this.boardFrame.fillStyle(0x160829, 0.44);
    this.boardFrame.fillRoundedRect(
      this.boardX - pad - 2,
      this.boardY - pad + 5,
      this.boardPx + pad * 2 + 4,
      this.boardPx + pad * 2 + 4,
      22
    );
    this.boardFrame.fillStyle(0x281344, 0.88);
    this.boardFrame.fillRoundedRect(
      this.boardX - pad,
      this.boardY - pad,
      this.boardPx + pad * 2,
      this.boardPx + pad * 2,
      20
    );
    this.boardFrame.lineStyle(2.5, 0xf5d0ea, 0.55);
    this.boardFrame.strokeRoundedRect(
      this.boardX - pad,
      this.boardY - pad,
      this.boardPx + pad * 2,
      this.boardPx + pad * 2,
      20
    );

    this.boardCells.clear();
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const x = this.boardX + c * this.cellSize;
        const y = this.boardY + r * this.cellSize;
        const even = (r + c) % 2 === 0;
        this.boardCells.fillStyle(even ? 0x3f1e6b : 0x311557, even ? 0.65 : 0.74);
        this.boardCells.fillRoundedRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4, 9);
      }
    }
  }

  private repositionAllCandies(): void {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const tile = this.board.grid[r][c];
        if (!tile) continue;
        const vis = this.visuals.get(tile.id);
        if (!vis) continue;
        const pos = this.cellToWorld(r, c);
        vis.container.setPosition(pos.x, pos.y);
        vis.sprite.setScale(this.getSpriteScaleForKind(tile.kind));
        vis.shadow.setPosition(0, this.cellSize * 0.34);
        vis.shadow.setSize(this.cellSize * 0.62, this.cellSize * 0.2);
        this.refreshCandyOverlays(vis);
      }
    }
  }

  private cellToWorld(row: number, col: number): { x: number; y: number } {
    return {
      x: this.boardX + (col + 0.5) * this.cellSize,
      y: this.boardY + (row + 0.5) * this.cellSize,
    };
  }

  private worldToCell(x: number, y: number): CellPos | null {
    const col = Math.floor((x - this.boardX) / this.cellSize);
    const row = Math.floor((y - this.boardY) / this.cellSize);
    if (!this.board.inBounds(row, col)) return null;
    return { row, col };
  }

  private drawSelection(): void {
    this.selectionGfx.clear();
    if (this.screen !== 'playing') return;

    if (this.useKeyboardCursor) {
      const cx = this.boardX + this.cursorCell.col * this.cellSize;
      const cy = this.boardY + this.cursorCell.row * this.cellSize;
      this.selectionGfx.lineStyle(3, 0x48f0ff, 0.85);
      this.selectionGfx.strokeRoundedRect(cx + 3, cy + 3, this.cellSize - 6, this.cellSize - 6, 11);
    }

    if (this.selectedCell) {
      const sx = this.boardX + this.selectedCell.col * this.cellSize;
      const sy = this.boardY + this.selectedCell.row * this.cellSize;
      this.selectionGfx.fillStyle(0xffd447, 0.2);
      this.selectionGfx.fillRoundedRect(sx + 2, sy + 2, this.cellSize - 4, this.cellSize - 4, 11);
      this.selectionGfx.lineStyle(4, 0xffea70, 1);
      this.selectionGfx.strokeRoundedRect(sx + 3, sy + 3, this.cellSize - 6, this.cellSize - 6, 11);
    }
  }

  private drawHint(): void {
    this.hintGfx.clear();
    if (!this.hintPair || this.screen !== 'playing' || this.busy) return;
    const pulse = 0.45 + 0.45 * Math.sin(this.elapsed * 6.5);
    this.hintGfx.lineStyle(3.5, 0x7df9ff, pulse);
    for (const p of this.hintPair) {
      const x = this.boardX + p.col * this.cellSize;
      const y = this.boardY + p.row * this.cellSize;
      this.hintGfx.strokeRoundedRect(x + 4, y + 4, this.cellSize - 8, this.cellSize - 8, 12);
    }
  }

  private shakeLockedCell(cell: CellPos): void {
    const tile = this.board.grid[cell.row]?.[cell.col];
    const vis = tile ? this.visuals.get(tile.id) : null;
    this.audio?.playInvalid();
    if (vis) {
      const origX = this.cellToWorld(cell.row, cell.col).x;
      this.tweens.add({
        targets: vis.container,
        x: origX - 5,
        duration: 45,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          if (vis.container.active) vis.container.x = origX;
        },
      });
    }
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.screen !== 'playing' || this.busy || this.paused) return;
    this.audio?.unlockAndStart();
    this.useKeyboardCursor = false;
    this.idleSeconds = 0;

    const cell = this.worldToCell(pointer.x, pointer.y);
    if (!cell) {
      this.selectedCell = null;
      this.drawSelection();
      return;
    }

    if (!this.board.canSwapCell(cell.row, cell.col)) {
      this.selectedCell = null;
      this.drawSelection();
      this.shakeLockedCell(cell);
      return;
    }

    this.cursorCell = cell;
    this.dragStartCell = cell;
    this.dragStartX = pointer.x;
    this.dragStartY = pointer.y;
    this.isDragging = true;

    if (this.selectedCell) {
      if (this.selectedCell.row === cell.row && this.selectedCell.col === cell.col) {
        this.selectedCell = null;
        this.drawSelection();
        return;
      }
      if (this.board.isAdjacent(this.selectedCell, cell)) {
        const a = this.selectedCell;
        this.selectedCell = null;
        this.isDragging = false;
        this.drawSelection();
        this.attemptSwap(a, cell);
        return;
      }
    }

    this.selectedCell = cell;
    this.drawSelection();
    const tile = this.board.grid[cell.row][cell.col];
    const vis = tile ? this.visuals.get(tile.id) : null;
    if (vis) {
      this.tweens.add({
        targets: vis.container,
        scaleX: 1.14,
        scaleY: 0.9,
        duration: 80,
        yoyo: true,
        ease: 'Sine.easeOut',
      });
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging || !this.dragStartCell || this.screen !== 'playing' || this.busy) return;
    const dx = pointer.x - this.dragStartX;
    const dy = pointer.y - this.dragStartY;
    const threshold = Math.max(16, this.cellSize * 0.3);
    if (Math.hypot(dx, dy) < threshold) return;

    let target: CellPos;
    if (Math.abs(dx) >= Math.abs(dy)) {
      target = { row: this.dragStartCell.row, col: this.dragStartCell.col + (dx > 0 ? 1 : -1) };
    } else {
      target = { row: this.dragStartCell.row + (dy > 0 ? 1 : -1), col: this.dragStartCell.col };
    }

    this.isDragging = false;
    this.selectedCell = null;
    this.drawSelection();

    if (this.board.inBounds(target.row, target.col)) {
      this.attemptSwap(this.dragStartCell, target);
    }
  }

  private handlePointerUp(): void {
    this.isDragging = false;
    this.dragStartCell = null;
  }

  private handleKeyDown(ev: KeyboardEvent): void {
    if (this.screen !== 'playing' || this.busy || this.paused) return;
    const key = ev.key.toLowerCase();
    let dr = 0;
    let dc = 0;
    if (key === 'arrowup' || key === 'w') dr = -1;
    else if (key === 'arrowdown' || key === 's') dr = 1;
    else if (key === 'arrowleft' || key === 'a') dc = -1;
    else if (key === 'arrowright' || key === 'd') dc = 1;

    if (dr !== 0 || dc !== 0) {
      this.useKeyboardCursor = true;
      this.idleSeconds = 0;
      const next: CellPos = {
        row: Phaser.Math.Clamp(this.cursorCell.row + dr, 0, GRID_SIZE - 1),
        col: Phaser.Math.Clamp(this.cursorCell.col + dc, 0, GRID_SIZE - 1),
      };
      if (this.selectedCell && this.board.isAdjacent(this.selectedCell, next)) {
        const a = this.selectedCell;
        this.selectedCell = null;
        this.cursorCell = next;
        this.drawSelection();
        this.attemptSwap(a, next);
      } else {
        this.cursorCell = next;
        this.drawSelection();
      }
      return;
    }

    if (key === ' ' || key === 'enter') {
      this.useKeyboardCursor = true;
      this.idleSeconds = 0;
      if (!this.board.canSwapCell(this.cursorCell.row, this.cursorCell.col)) {
        this.shakeLockedCell(this.cursorCell);
        return;
      }
      if (
        this.selectedCell &&
        this.selectedCell.row === this.cursorCell.row &&
        this.selectedCell.col === this.cursorCell.col
      ) {
        this.selectedCell = null;
      } else {
        this.selectedCell = { ...this.cursorCell };
      }
      this.drawSelection();
    }
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing' || this.busy || this.paused) return;
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    const pad = pads?.[0];
    if (!pad) return;

    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;
    let dr = 0;
    let dc = 0;
    if (pad.buttons[12]?.pressed || ay < -0.5) dr = -1;
    else if (pad.buttons[13]?.pressed || ay > 0.5) dr = 1;
    else if (pad.buttons[14]?.pressed || ax < -0.5) dc = -1;
    else if (pad.buttons[15]?.pressed || ax > 0.5) dc = 1;

    if (dr !== 0 || dc !== 0) {
      this.gamepadCooldown = 0.18;
      this.useKeyboardCursor = true;
      const next: CellPos = {
        row: Phaser.Math.Clamp(this.cursorCell.row + dr, 0, GRID_SIZE - 1),
        col: Phaser.Math.Clamp(this.cursorCell.col + dc, 0, GRID_SIZE - 1),
      };
      if (this.selectedCell && this.board.isAdjacent(this.selectedCell, next)) {
        const a = this.selectedCell;
        this.selectedCell = null;
        this.cursorCell = next;
        this.drawSelection();
        this.attemptSwap(a, next);
      } else {
        this.cursorCell = next;
        this.drawSelection();
      }
    } else if (pad.buttons[0]?.pressed) {
      this.gamepadCooldown = 0.22;
      this.useKeyboardCursor = true;
      if (!this.board.canSwapCell(this.cursorCell.row, this.cursorCell.col)) {
        this.shakeLockedCell(this.cursorCell);
        return;
      }
      this.selectedCell = this.selectedCell ? null : { ...this.cursorCell };
      this.drawSelection();
    }
  }

  private attemptSwap(a: CellPos, b: CellPos): void {
    if (!this.board.canSwapCell(a.row, a.col)) {
      this.shakeLockedCell(a);
      return;
    }
    if (!this.board.canSwapCell(b.row, b.col)) {
      this.shakeLockedCell(b);
      return;
    }

    const tA = this.board.grid[a.row][a.col];
    const tB = this.board.grid[b.row][b.col];
    if (!tA || !tB) return;

    this.busy = true;
    this.combo = 0;
    this.syrupClearedThisTurn = false;
    this.hintPair = null;
    this.hintGfx.clear();
    this.audio?.playSwap();

    const visA = this.visuals.get(tA.id);
    const visB = this.visuals.get(tB.id);
    const posA = this.cellToWorld(a.row, a.col);
    const posB = this.cellToWorld(b.row, b.col);

    this.board.swapTiles(a, b);
    const resolution = this.board.resolveSwap(a, b);

    if (visA && visB) {
      this.tweens.add({
        targets: visA.container,
        x: posB.x,
        y: posB.y,
        duration: 145,
        ease: 'Cubic.easeOut',
      });
      this.tweens.add({
        targets: visB.container,
        x: posA.x,
        y: posA.y,
        duration: 145,
        ease: 'Cubic.easeOut',
        onComplete: () => {
          if (!resolution) {
            this.board.swapTiles(a, b);
            this.audio?.playInvalid();
            this.tweens.add({
              targets: visA.container,
              x: posA.x,
              y: posA.y,
              duration: 160,
              ease: 'Back.easeOut',
            });
            this.tweens.add({
              targets: visB.container,
              x: posB.x,
              y: posB.y,
              duration: 160,
              ease: 'Back.easeOut',
              onComplete: () => {
                this.busy = false;
                this.emitState();
              },
            });
          } else {
            if (this.mode === 'campaign') {
              this.movesLeft = Math.max(0, this.movesLeft - 1);
              this.movesTaken++;
            }
            this.emitState();
            this.executeResolution(resolution);
          }
        },
      });
    } else {
      this.busy = false;
    }
  }

  private executeResolution(res: MatchResolution): void {
    this.combo++;
    this.audio?.playPop(this.combo);
    if (res.createdSpecials.length > 0) {
      this.audio?.playSpecialCreate();
    }

    for (const fx of res.effects) {
      this.playSpecialEffect(fx);
    }

    const outcome = this.board.applyClearsAndSpecials(res);
    const { removedTiles, clearedSyrup, brokenCages, frostHits, upgradedExistingSpecials } = outcome;

    const totalActions =
      removedTiles.length + clearedSyrup.length + brokenCages.length + frostHits.length;
    const comboMult = 1 + (this.combo - 1) * 0.5;
    const gained = Math.round(
      removedTiles.length * 45 * comboMult +
        clearedSyrup.length * 80 * comboMult +
        brokenCages.length * 90 * comboMult +
        frostHits.length * 70 * comboMult +
        res.createdSpecials.length * 120
    );
    this.addScore(gained);

    // Process frost hits
    if (frostHits.length > 0) {
      this.drawFrostLayer();
      this.audio?.playFrostCrack();
      for (const hit of frostHits) {
        const pos = this.cellToWorld(hit.row, hit.col);
        this.shardEmitter.setParticleTint(0xa8f5ff);
        this.shardEmitter.emitParticleAt(pos.x, pos.y, hit.remaining === 0 ? 7 : 4);
        this.sparkleEmitter.setParticleTint(0xffffff);
        this.sparkleEmitter.emitParticleAt(pos.x, pos.y, 4);
        if (hit.remaining === 0) {
          this.incrementObjective('frost', 1);
        }
      }
    }

    // Process broken sugar cages (freed candies stay on board!)
    if (brokenCages.length > 0) {
      this.audio?.playCageBreak();
      for (const tile of brokenCages) {
        this.incrementObjective('cage', 1);
        const vis = this.visuals.get(tile.id);
        if (vis) {
          vis.caged = false;
          this.refreshCandyOverlays(vis);
          this.shardEmitter.setParticleTint(0xffe49e);
          this.shardEmitter.emitParticleAt(vis.container.x, vis.container.y, 8);
          this.sparkleEmitter.setParticleTint(0xffffff);
          this.sparkleEmitter.emitParticleAt(vis.container.x, vis.container.y, 5);
          this.tweens.add({
            targets: vis.container,
            scaleX: 1.24,
            scaleY: 1.24,
            duration: 130,
            yoyo: true,
            ease: 'Back.easeOut',
          });
        }
      }
    }

    // Process cleared syrup blockers
    if (clearedSyrup.length > 0) {
      this.syrupClearedThisTurn = true;
      this.audio?.playSyrupClear();
      for (const st of clearedSyrup) {
        this.incrementObjective('syrup', 1);
        const vis = this.visuals.get(st.id);
        if (vis) {
          this.visuals.delete(st.id);
          this.shardEmitter.setParticleTint(0xc96b2b);
          this.shardEmitter.emitParticleAt(vis.container.x, vis.container.y, 7);
          this.sparkleEmitter.setParticleTint(0x9b3b8c);
          this.sparkleEmitter.emitParticleAt(vis.container.x, vis.container.y, 6);
          this.tweens.add({
            targets: vis.container,
            scaleX: 1.28,
            scaleY: 0.72,
            alpha: 0,
            duration: 190,
            ease: 'Back.easeIn',
            onComplete: () => vis.container.destroy(),
          });
        }
      }
      // If all syrup on the board is eradicated, complete any syrup objective so it can never soft-lock
      if (this.board.countSyrupTiles() === 0) {
        for (const obj of this.objectives) {
          if (obj.kind === 'syrup') obj.current = Math.max(obj.current, obj.target);
        }
      }
    }

    // Update collect objectives for popped candies
    for (const obj of this.objectives) {
      if (obj.kind === 'collect') {
        for (const rt of removedTiles) {
          if (rt.kind === 'candy' && rt.color === obj.color && rt.special !== 'prism') {
            obj.current++;
          }
        }
      }
    }

    // Fill Sugar Rush meter
    const rushGain = totalActions * 2.8 + (this.combo > 1 ? this.combo * 7 : 0);
    this.sugarRush = Math.min(100, this.sugarRush + rushGain);

    // Floating score & combo banner
    const avgPos = this.averageWorldPos(res.cleared);
    if (gained > 0) {
      this.spawnFloatingText(avgPos.x, avgPos.y - 10, `+${gained}`, '#fff27a', 24);
    }
    if (this.combo >= 2) {
      const label = COMBO_CALLOUTS[Math.min(this.combo - 2, COMBO_CALLOUTS.length - 1)];
      const bannerColor = this.combo >= 4 ? '#ffd447' : this.combo === 3 ? '#ff9ae0' : '#7df9ff';
      this.spawnFloatingText(
        this.boardX + this.boardPx * 0.5,
        this.boardY + this.boardPx * 0.34,
        `${label} x${this.combo}`,
        bannerColor,
        this.combo >= 4 ? 36 : 32,
        true
      );

      if (this.combo >= 3) {
        const shakeDur = Math.min(150, 80 + (this.combo - 3) * 30);
        const shakeInt = Math.min(0.005, 0.0022 + (this.combo - 3) * 0.0014);
        this.cameras.main.shake(shakeDur, shakeInt);

        const rimHex = this.combo >= 4 ? 0xffd24d : 0xff69b8;
        this.pulseBoardRim(rimHex, Math.min(0.85, 0.45 + (this.combo - 3) * 0.2), 300);
        this.emitPerimeterCelebration(Math.min(16, 8 + (this.combo - 3) * 4));
      }
    }

    try {
      navigator.vibrate?.(this.combo >= 3 ? 28 : this.combo === 2 ? 18 : 10);
    } catch {
      // ignore
    }

    // Pop removed candies
    const sparklePerTile = Math.min(10, 5 + this.combo);
    const shardPerTile = Math.min(6, 2 + this.combo);
    for (const rt of removedTiles) {
      const vis = this.visuals.get(rt.id);
      if (!vis) continue;
      this.visuals.delete(rt.id);
      const hex = rt.special === 'prism' ? 0xffffff : CANDY_CATALOG[rt.color].hex;
      this.sparkleEmitter.setParticleTint(hex);
      this.sparkleEmitter.emitParticleAt(vis.container.x, vis.container.y, sparklePerTile);
      this.shardEmitter.setParticleTint(hex);
      this.shardEmitter.emitParticleAt(vis.container.x, vis.container.y, shardPerTile);

      this.tweens.add({
        targets: vis.container,
        scaleX: 1.35,
        scaleY: 1.35,
        alpha: 0,
        duration: 190,
        ease: 'Back.easeIn',
        onComplete: () => vis.container.destroy(),
      });
    }

    // Update any freed candies that got upgraded directly into a special
    const upgradedIds = new Set(upgradedExistingSpecials.map((t) => t.id));
    for (const up of upgradedExistingSpecials) {
      const vis = this.visuals.get(up.id);
      if (vis) {
        vis.special = up.special;
        vis.color = up.color;
        vis.bombTimer = 0;
        vis.sprite.setTexture(this.getTextureKeyForTile(up));
        this.refreshCandyOverlays(vis);
      }
    }

    // Spawn visuals for newly created special candies
    for (const spec of res.createdSpecials) {
      const tile = this.board.grid[spec.row][spec.col];
      if (!tile || upgradedIds.has(tile.id) || this.visuals.has(tile.id)) continue;
      const vis = this.createCandyVisual(tile);
      const pos = this.cellToWorld(spec.row, spec.col);
      vis.container.setPosition(pos.x, pos.y);
      vis.container.setScale(0.2);
      this.tweens.add({
        targets: vis.container,
        scaleX: 1.18,
        scaleY: 1.18,
        duration: 180,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: vis.container,
            scaleX: 1,
            scaleY: 1,
            duration: 100,
          });
        },
      });
    }

    this.emitState();
    this.time.delayedCall(205, () => this.collapseAndContinue());
  }

  private collapseAndContinue(): void {
    const drops = this.board.collapseAndRefill();
    let maxDuration = 140;

    for (const drop of drops) {
      let vis = this.visuals.get(drop.tile.id);
      const targetPos = this.cellToWorld(drop.toRow, drop.col);
      if (!vis) {
        vis = this.createCandyVisual(drop.tile);
        const startPos = this.cellToWorld(drop.fromRow, drop.col);
        vis.container.setPosition(startPos.x, startPos.y);
      }
      const rowsFallen = Math.max(1, drop.toRow - drop.fromRow);
      const dur = Math.min(360, 105 + rowsFallen * 40);
      if (dur > maxDuration) maxDuration = dur;

      this.tweens.add({
        targets: vis.container,
        x: targetPos.x,
        y: targetPos.y,
        duration: dur,
        ease: 'Bounce.easeOut',
        onComplete: () => {
          if (vis && vis.container.active) {
            this.tweens.add({
              targets: vis.container,
              scaleX: 1.1,
              scaleY: 0.9,
              duration: 60,
              yoyo: true,
              ease: 'Sine.easeOut',
            });
          }
        },
      });
    }

    this.time.delayedCall(maxDuration + 70, () => {
      // 1. Check if any Drop-Down Ingredients reached the bottom exit chutes!
      const collectedIngredients = this.board.collectBottomIngredients();
      if (collectedIngredients.length > 0) {
        this.audio?.playIngredientCollect();
        for (const ing of collectedIngredients) {
          this.incrementObjective('ingredient', 1);
          this.addScore(500);
          const vis = this.visuals.get(ing.id);
          if (vis) {
            this.visuals.delete(ing.id);
            const wx = vis.container.x;
            const wy = vis.container.y;
            this.sparkleEmitter.setParticleTint(0xffd447);
            this.sparkleEmitter.emitParticleAt(wx, wy, 14);
            this.confettiEmitter.setParticleTint(0xffea70);
            this.confettiEmitter.emitParticleAt(wx, wy, 6);
            this.spawnFloatingText(wx, wy - 16, '+500', '#ffd24d', 24, true);
            this.tweens.add({
              targets: vis.container,
              y: wy + this.cellSize * 0.9,
              scaleX: 1.25,
              scaleY: 0.75,
              alpha: 0,
              duration: 220,
              ease: 'Cubic.easeIn',
              onComplete: () => vis.container.destroy(),
            });
          }
        }
        this.emitState();
        this.time.delayedCall(235, () => this.collapseAndContinue());
        return;
      }

      // 2. Check for cascading matches!
      const nextRes = this.board.findAndResolveMatches();
      if (nextRes) {
        this.executeResolution(nextRes);
        return;
      }

      // 3. Trigger celebratory Sugar Rush if meter hit 100%!
      if (this.sugarRush >= 100 && !this.areObjectivesComplete()) {
        this.triggerSugarRush();
        return;
      }

      this.finishTurn();
    });
  }

  private triggerSugarRush(): void {
    this.sugarRush = 0;
    const bonus = this.mode === 'blitz' ? 1000 : 500 * this.stageConfig.stage;
    this.addScore(bonus);

    let bannerText = `SUGAR RUSH! +${bonus}`;
    if (this.mode === 'blitz') {
      this.timeLeft = Math.min(90, this.timeLeft + 5);
      this.lastEmittedSecond = Math.ceil(this.timeLeft);
      bannerText = `SUGAR RUSH! +5s`;
    }

    const centerX = this.boardX + this.boardPx * 0.5;
    const centerY = this.boardY + this.boardPx * 0.5;

    this.audio?.playSugarRush();
    this.cameras.main.shake(240, 0.0085);
    try {
      navigator.vibrate?.([25, 35, 45]);
    } catch {
      // ignore
    }

    this.pulseBoardRim(0xffd447, 1.0, 640);
    const wave = this.add.circle(centerX, centerY, this.cellSize * 0.55, 0xffd447, 0.08);
    wave.setStrokeStyle(5, 0xfff3a8, 0.9);
    wave.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(wave);
    this.tweens.add({
      targets: wave,
      scaleX: (this.boardPx * 0.62) / (this.cellSize * 0.55),
      scaleY: (this.boardPx * 0.62) / (this.cellSize * 0.55),
      alpha: 0,
      duration: 380,
      ease: 'Cubic.easeOut',
      onComplete: () => wave.destroy(),
    });

    this.emitPerimeterCelebration(24);
    this.sparkleEmitter.setParticleTint(0xfff3a8);
    this.sparkleEmitter.emitParticleAt(centerX, centerY, 16);

    this.spawnFloatingText(
      centerX,
      this.boardY + this.boardPx * 0.42,
      bannerText,
      '#ffd447',
      38,
      true
    );

    // Upgrade 2 random free normal candies into Striped / Wrapped specials!
    const candidates: TileData[] = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const t = this.board.grid[r][c];
        if (t && t.kind === 'candy' && t.special === 'none' && !t.caged && t.bombTimer === 0) {
          candidates.push(t);
        }
      }
    }
    Phaser.Utils.Array.Shuffle(candidates);
    const upgraded = candidates.slice(0, 2);
    for (let i = 0; i < upgraded.length; i++) {
      const tile = upgraded[i];
      const nextSpecial: SpecialType =
        i === 0 ? (Math.random() < 0.5 ? 'striped_h' : 'striped_v') : 'wrapped';
      tile.special = nextSpecial;
      const vis = this.visuals.get(tile.id);
      if (vis) {
        const targetX = vis.container.x;
        const targetY = vis.container.y;
        const cometColor = i === 0 ? 0x48f0ff : 0xff69b8;
        this.launchGlowingTrail(centerX, centerY, targetX, targetY, cometColor, 240 + i * 75, () => {
          if (!vis.container.active) return;
          vis.special = tile.special;
          this.refreshCandyOverlays(vis);
          this.cameras.main.shake(85, 0.003);

          const tileHex = CANDY_CATALOG[tile.color].hex;
          this.sparkleEmitter.setParticleTint(0xffea70);
          this.sparkleEmitter.emitParticleAt(targetX, targetY, 14);
          this.shardEmitter.setParticleTint(tileHex);
          this.shardEmitter.emitParticleAt(targetX, targetY, 8);

          const miniRing = this.add.circle(targetX, targetY, this.cellSize * 0.25, cometColor, 0.15);
          miniRing.setStrokeStyle(3, 0xffffff, 0.95);
          miniRing.setBlendMode(Phaser.BlendModes.ADD);
          this.fxLayer.add(miniRing);
          this.tweens.add({
            targets: miniRing,
            scaleX: 2.3,
            scaleY: 2.3,
            alpha: 0,
            duration: 240,
            ease: 'Cubic.easeOut',
            onComplete: () => miniRing.destroy(),
          });

          this.tweens.add({
            targets: vis.container,
            scaleX: 1.32,
            scaleY: 1.32,
            duration: 170,
            yoyo: true,
            ease: 'Back.easeOut',
          });
        });
      }
    }

    this.emitState();
    this.time.delayedCall(540, () => this.finishTurn());
  }

  private finishBlitzRun(): void {
    if (this.score > this.blitzHighScore) {
      this.blitzHighScore = this.score;
    }
    this.won = true;
    this.failReason = 'time';
    this.starsEarned = this.computeStars(this.score);
    this.screen = 'gameover';
    this.busy = false;
    this.audio?.playStageClear();
    this.emitState();
    this.onStageResult?.(true, 'blitz', 0, this.score, this.starsEarned);
  }

  private finishTurn(): void {
    // Timed Blitz mode: check clock instead of move limits / stage objectives
    if (this.mode === 'blitz') {
      if (this.timeLeft <= 0) {
        this.finishBlitzRun();
        return;
      }
      this.ensurePlayableBoard();
      this.busy = false;
      this.emitState();
      return;
    }

    // 1. Check Campaign Victory first
    if (this.areObjectivesComplete()) {
      const moveBonus = this.movesLeft * 150;
      this.addScore(moveBonus);
      this.won = true;
      this.failReason = 'none';
      this.starsEarned = this.computeStars(this.score);
      this.screen = 'gameover';
      this.busy = false;
      this.audio?.playStageClear();
      this.emitState();
      this.onStageResult?.(true, 'campaign', this.stageConfig.stage, this.score, this.starsEarned);
      return;
    }

    // 2. Tick Countdown Bombs
    const bombTick = this.board.tickBombs();
    for (const bt of bombTick.ticked) {
      const vis = this.visuals.get(bt.id);
      if (vis) {
        vis.bombTimer = bt.bombTimer;
        this.refreshCandyOverlays(vis);
      }
    }
    if (bombTick.exploded.length > 0) {
      const boomTile = bombTick.exploded[0];
      const boomPos = this.cellToWorld(boomTile.row, boomTile.col);
      this.audio?.playBombExplode();
      this.cameras.main.shake(320, 0.014);
      this.pulseBoardRim(0xff2e55, 1.0, 600);
      this.spawnFloatingText(boomPos.x, boomPos.y - 12, 'BOOM!', '#ff4d6d', 36, true);
      this.sparkleEmitter.setParticleTint(0xff2e55);
      this.sparkleEmitter.emitParticleAt(boomPos.x, boomPos.y, 24);

      this.won = false;
      this.failReason = 'bomb';
      this.starsEarned = 0;
      this.screen = 'gameover';
      this.busy = false;
      this.audio?.playStageFail();
      this.emitState();
      this.onStageResult?.(false, 'campaign', this.stageConfig.stage, this.score, 0);
      return;
    }
    if (bombTick.minTimer !== null && bombTick.minTimer <= 3) {
      this.audio?.playBombTick();
    }

    // 3. Spreading Syrup Blockers (spreads to 1 adjacent cell if no syrup was cleared this turn)
    if (!this.syrupClearedThisTurn && this.board.countSyrupTiles() > 0) {
      const spread = this.board.spreadSyrup();
      if (spread) {
        const oldVis = this.visuals.get(spread.replacedTile.id);
        if (oldVis) {
          this.visuals.delete(spread.replacedTile.id);
          oldVis.container.destroy();
        }
        const newVis = this.createCandyVisual(spread.newSyrup);
        const pos = this.cellToWorld(spread.newSyrup.row, spread.newSyrup.col);
        newVis.container.setPosition(pos.x, pos.y);
        newVis.container.setScale(0.2);
        this.tweens.add({
          targets: newVis.container,
          scaleX: 1,
          scaleY: 1,
          duration: 240,
          ease: 'Back.easeOut',
        });
        this.audio?.playSyrupSpread();
        this.shardEmitter.setParticleTint(0xc96b2b);
        this.shardEmitter.emitParticleAt(pos.x, pos.y, 5);
      }
    }

    // 4. Optional periodic bomb spawn on Countdown Bomb stages
    const bombCfg = this.stageConfig.setup?.bombs;
    if (
      bombCfg?.spawnIntervalMoves &&
      this.movesTaken > 0 &&
      this.movesTaken % bombCfg.spawnIntervalMoves === 0
    ) {
      const spawned = this.board.spawnBomb(bombCfg.spawnTimer ?? 10, bombCfg.maxOnBoard ?? 2);
      if (spawned) {
        const vis = this.visuals.get(spawned.id);
        if (vis) {
          vis.bombTimer = spawned.bombTimer;
          this.refreshCandyOverlays(vis);
          this.tweens.add({
            targets: vis.container,
            scaleX: 1.25,
            scaleY: 1.25,
            duration: 150,
            yoyo: true,
          });
        }
      }
    }

    // 5. Check Out of Moves
    if (this.movesLeft <= 0) {
      this.won = false;
      this.failReason = 'moves';
      this.starsEarned = 0;
      this.screen = 'gameover';
      this.busy = false;
      this.audio?.playStageFail();
      this.emitState();
      this.onStageResult?.(false, 'campaign', this.stageConfig.stage, this.score, 0);
      return;
    }

    // 6. Ensure board has a valid move
    this.ensurePlayableBoard();

    this.busy = false;
    this.emitState();
  }

  private ensurePlayableBoard(): void {
    if (!this.board.findHintMove()) {
      this.board.shuffleUntilPlayable();
      this.spawnFloatingText(
        this.boardX + this.boardPx * 0.5,
        this.boardY + this.boardPx * 0.5,
        'SHUFFLE',
        '#ff9ae0',
        28
      );
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const tile = this.board.grid[r][c];
          if (!tile || tile.kind !== 'candy') continue;
          const vis = this.visuals.get(tile.id);
          if (vis) {
            vis.color = tile.color;
            if (tile.special !== 'prism') {
              vis.sprite.setTexture(CANDY_CATALOG[tile.color].key);
            }
            this.tweens.add({
              targets: vis.container,
              scaleX: 0.7,
              scaleY: 0.7,
              duration: 140,
              yoyo: true,
            });
          }
        }
      }
    }
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.mode === 'blitz') {
      if (this.score > this.blitzHighScore) this.blitzHighScore = this.score;
    } else {
      if (this.score > this.highScore) this.highScore = this.score;
    }
    for (const obj of this.objectives) {
      if (obj.kind === 'score') obj.current = this.score;
    }
  }

  private incrementObjective(kind: StageObjective['kind'], amount: number): void {
    for (const obj of this.objectives) {
      if (obj.kind === kind) {
        obj.current += amount;
      }
    }
  }

  private areObjectivesComplete(): boolean {
    if (this.mode === 'blitz' || this.objectives.length === 0) return false;
    return this.objectives.every((o) => o.current >= o.target);
  }

  private computeStars(score: number): number {
    const [s1, s2, s3] = this.stageConfig.starThresholds;
    if (score >= s3) return 3;
    if (score >= s2) return 2;
    if (score >= s1) return 1;
    return 1;
  }

  private playSpecialEffect(fx: SpecialTriggerEffect): void {
    const pos = this.cellToWorld(fx.row, fx.col);
    const hex = CANDY_CATALOG[fx.color]?.hex ?? 0xffffff;

    if (fx.kind === 'striped_h' || fx.kind === 'striped_v' || fx.kind === 'mega_cross') {
      this.audio?.playStripeBlast();
      this.cameras.main.shake(120, 0.004);
      const drawBeam = (horizontal: boolean, offsetCells: number) => {
        const beam = this.add.rectangle(
          horizontal ? this.boardX + this.boardPx * 0.5 : pos.x + offsetCells * this.cellSize,
          horizontal ? pos.y + offsetCells * this.cellSize : this.boardY + this.boardPx * 0.5,
          horizontal ? this.boardPx : this.cellSize * 0.55,
          horizontal ? this.cellSize * 0.55 : this.boardPx,
          0xffffff,
          0.9
        );
        beam.setBlendMode(Phaser.BlendModes.ADD);
        this.fxLayer.add(beam);
        this.tweens.add({
          targets: beam,
          alpha: 0,
          scaleX: horizontal ? 1 : 2.1,
          scaleY: horizontal ? 2.1 : 1,
          duration: 280,
          ease: 'Cubic.easeOut',
          onComplete: () => beam.destroy(),
        });
      };

      if (fx.kind === 'striped_h') drawBeam(true, 0);
      else if (fx.kind === 'striped_v') drawBeam(false, 0);
      else {
        for (const o of [-1, 0, 1]) {
          drawBeam(true, o);
          drawBeam(false, o);
        }
      }
    } else if (fx.kind === 'wrapped' || fx.kind === 'mega_bomb') {
      this.audio?.playBombBlast();
      this.cameras.main.shake(180, fx.kind === 'mega_bomb' ? 0.011 : 0.007);
      const maxR = this.cellSize * (fx.kind === 'mega_bomb' ? 2.8 : 1.8);
      const ring = this.add.circle(pos.x, pos.y, this.cellSize * 0.35, hex, 0.45);
      ring.setStrokeStyle(5, 0xfff59d, 1);
      ring.setBlendMode(Phaser.BlendModes.ADD);
      this.fxLayer.add(ring);
      this.tweens.add({
        targets: ring,
        scaleX: maxR / (this.cellSize * 0.35),
        scaleY: maxR / (this.cellSize * 0.35),
        alpha: 0,
        duration: 320,
        ease: 'Cubic.easeOut',
        onComplete: () => ring.destroy(),
      });
    } else if (fx.kind === 'prism' || fx.kind === 'prism_prism') {
      this.audio?.playPrismBlast();
      this.cameras.main.shake(240, 0.009);
      const g = this.add.graphics();
      g.setBlendMode(Phaser.BlendModes.ADD);
      this.fxLayer.add(g);
      const targets = fx.targets ?? [];
      g.lineStyle(4, fx.kind === 'prism_prism' ? 0xffffff : hex, 0.95);
      for (const t of targets) {
        const tp = this.cellToWorld(t.row, t.col);
        g.lineBetween(pos.x, pos.y, tp.x, tp.y);
      }
      this.tweens.add({
        targets: g,
        alpha: 0,
        duration: 360,
        onComplete: () => g.destroy(),
      });
    }
  }

  private pulseBoardRim(color: number, intensity: number, durationMs: number): void {
    const pad = Math.max(10, Math.round(this.cellSize * 0.18));
    this.tweens.killTweensOf(this.boardRushGlow);
    this.boardRushGlow.clear();
    this.boardRushGlow.lineStyle(12, color, 0.32 * intensity);
    this.boardRushGlow.strokeRoundedRect(
      this.boardX - pad - 3,
      this.boardY - pad - 3,
      this.boardPx + pad * 2 + 6,
      this.boardPx + pad * 2 + 6,
      25
    );
    this.boardRushGlow.lineStyle(4, 0xffffff, 0.85 * intensity);
    this.boardRushGlow.strokeRoundedRect(
      this.boardX - pad,
      this.boardY - pad,
      this.boardPx + pad * 2,
      this.boardPx + pad * 2,
      22
    );
    this.boardRushGlow.setAlpha(1);
    this.tweens.add({
      targets: this.boardRushGlow,
      alpha: 0,
      duration: durationMs,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (this.boardRushGlow) this.boardRushGlow.clear();
      },
    });
  }

  private emitPerimeterCelebration(count: number): void {
    const palette = [0xff4fa3, 0xffd447, 0x48f0ff, 0x52f29b, 0xc77dff, 0xff9a1f];
    const pad = Math.max(10, Math.round(this.cellSize * 0.18));
    const leftX = this.boardX - pad;
    const rightX = this.boardX + this.boardPx + pad;
    const topY = this.boardY - pad;

    for (let i = 0; i < count; i++) {
      const tint = palette[i % palette.length];
      let px: number;
      let py: number;
      if (i % 3 === 0) {
        px = this.boardX + Phaser.Math.Between(12, Math.max(24, this.boardPx - 12));
        py = topY;
      } else if (i % 3 === 1) {
        px = leftX;
        py = this.boardY + Phaser.Math.Between(16, Math.max(32, Math.round(this.boardPx * 0.72)));
      } else {
        px = rightX;
        py = this.boardY + Phaser.Math.Between(16, Math.max(32, Math.round(this.boardPx * 0.72)));
      }
      this.confettiEmitter.setParticleTint(tint);
      this.confettiEmitter.emitParticleAt(px, py, 1);
      if (i % 2 === 0) {
        this.sparkleEmitter.setParticleTint(tint);
        this.sparkleEmitter.emitParticleAt(px, py, 1);
      }
    }
  }

  private launchGlowingTrail(
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    color: number,
    durationMs: number,
    onArrive?: () => void
  ): void {
    const midX = (fromX + toX) * 0.5 + Phaser.Math.Between(-56, 56);
    const midY = Math.min(fromY, toY) - Phaser.Math.Between(36, 86);

    const orb = this.add.image(fromX, fromY, 'sparkle_dot').setTint(color).setScale(0.65);
    orb.setBlendMode(Phaser.BlendModes.ADD);
    this.fxLayer.add(orb);

    const state = { t: 0 };
    let lastEmitT = -0.1;

    this.tweens.add({
      targets: state,
      t: 1,
      duration: durationMs,
      ease: 'Cubic.easeInOut',
      onUpdate: () => {
        const u = 1 - state.t;
        const x = u * u * fromX + 2 * u * state.t * midX + state.t * state.t * toX;
        const y = u * u * fromY + 2 * u * state.t * midY + state.t * state.t * toY;
        orb.setPosition(x, y);
        if (state.t - lastEmitT >= 0.08) {
          lastEmitT = state.t;
          this.trailEmitter.setParticleTint(color);
          this.trailEmitter.emitParticleAt(x, y, 1);
        }
      },
      onComplete: () => {
        this.trailEmitter.setParticleTint(0xffffff);
        this.trailEmitter.emitParticleAt(toX, toY, 2);
        orb.destroy();
        onArrive?.();
      },
    });
  }

  private spawnFloatingText(
    x: number,
    y: number,
    label: string,
    color: string,
    sizePx: number,
    celebratory = false
  ): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${sizePx}px`,
        color,
        stroke: '#2c0a4a',
        strokeThickness: celebratory ? 8 : 6,
      })
      .setOrigin(0.5)
      .setDepth(35);

    if (celebratory) {
      txt.setScale(0.45);
      this.tweens.add({
        targets: txt,
        scaleX: 1.18,
        scaleY: 1.18,
        duration: 150,
        ease: 'Back.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: txt,
            y: y - 54,
            alpha: 0,
            scaleX: 1.0,
            scaleY: 1.0,
            duration: 640,
            ease: 'Cubic.easeOut',
            onComplete: () => txt.destroy(),
          });
        },
      });
    } else {
      this.tweens.add({
        targets: txt,
        y: y - 48,
        alpha: 0,
        scaleX: 1.15,
        scaleY: 1.15,
        duration: 780,
        ease: 'Cubic.easeOut',
        onComplete: () => txt.destroy(),
      });
    }
  }

  private averageWorldPos(cells: CellPos[]): { x: number; y: number } {
    if (cells.length === 0) {
      return { x: this.boardX + this.boardPx * 0.5, y: this.boardY + this.boardPx * 0.5 };
    }
    let sx = 0;
    let sy = 0;
    for (const p of cells) {
      const w = this.cellToWorld(p.row, p.col);
      sx += w.x;
      sy += w.y;
    }
    return { x: sx / cells.length, y: sy / cells.length };
  }

  private emitState(): void {
    this.onStateChange?.(this.getSnapshot(), this.stageConfig.title);
  }
}
