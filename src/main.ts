import Phaser from 'phaser';
import { GameScene } from './scenes/GameScene';
import { GameAudio } from './audio';
import { GameUI } from './ui';
import { bindAutoSave, loadProgress, saveProgress } from './storage';
import { GameMode, SaveData } from './types';

function boot(): void {
  const audio = new GameAudio();
  const progress: SaveData = {
    schemaVersion: 2,
    unlockedStage: 1,
    highScore: 0,
    blitzHighScore: 0,
    stageStars: {},
  };
  let currentStage = 1;
  let currentMode: GameMode = 'campaign';

  const scene = new GameScene();

  const ui = new GameUI({
    onPlay: () => {
      audio.unlockAndStart();
      audio.playUiClick();
      currentMode = 'campaign';
      scene.startStage(currentStage);
    },
    onStartBlitz: () => {
      audio.unlockAndStart();
      audio.playUiClick();
      currentMode = 'blitz';
      scene.startBlitz();
    },
    onSelectStage: (stage: number) => {
      audio.unlockAndStart();
      audio.playUiClick();
      currentMode = 'campaign';
      currentStage = stage;
      scene.startStage(currentStage);
    },
    onNextStage: () => {
      audio.playUiClick();
      currentMode = 'campaign';
      currentStage++;
      scene.startStage(currentStage);
    },
    onRetry: () => {
      audio.playUiClick();
      if (currentMode === 'blitz') {
        scene.startBlitz();
      } else {
        scene.startStage(currentStage);
      }
    },
    onRestart: () => {
      audio.playUiClick();
      if (currentMode === 'blitz') {
        scene.startBlitz();
      } else {
        scene.startStage(currentStage);
      }
    },
    onToggleMute: () => {
      return audio.toggleMute();
    },
    onPauseForModal: (paused: boolean) => {
      scene.setPaused(paused);
    },
  });

  ui.setMuteIcon(audio.isMuted());
  ui.updateProgress(progress);
  ui.syncLayoutClass(window.innerWidth, window.innerHeight);

  scene.configure({
    audio,
    highScore: progress.highScore,
    blitzHighScore: progress.blitzHighScore,
    onStateChange: (snap, stageTitle) => {
      if (snap.mode === 'blitz') {
        if (snap.score > progress.blitzHighScore) {
          progress.blitzHighScore = snap.score;
        }
      } else if (snap.score > progress.highScore) {
        progress.highScore = snap.score;
      }
      ui.render(snap, stageTitle);
    },
    onStageResult: (won, mode, stage, score, stars) => {
      if (mode === 'blitz') {
        if (score > progress.blitzHighScore) {
          progress.blitzHighScore = score;
        }
      } else {
        if (score > progress.highScore) {
          progress.highScore = score;
        }
        if (won) {
          progress.unlockedStage = Math.max(progress.unlockedStage, stage + 1);
          const key = String(stage);
          progress.stageStars[key] = Math.max(progress.stageStars[key] ?? 0, stars);
        }
      }
      ui.updateProgress(progress);
      void saveProgress(progress);
    },
  });

  // Boot Phaser immediately so the live canvas renders without waiting for storage I/O
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#26123f',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  game.scale.on('resize', (gameSize: Phaser.Structs.Size) => {
    ui.syncLayoutClass(gameSize.width, gameSize.height);
  });

  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        scene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        scene.setPaused(false);
      });
    }
  });

  // Hydrate saved progress asynchronously without delaying first frame
  void loadProgress().then((loaded) => {
    progress.unlockedStage = Math.max(progress.unlockedStage, loaded.unlockedStage);
    progress.highScore = Math.max(progress.highScore, loaded.highScore);
    progress.blitzHighScore = Math.max(progress.blitzHighScore, loaded.blitzHighScore);
    for (const [k, v] of Object.entries(loaded.stageStars)) {
      progress.stageStars[k] = Math.max(progress.stageStars[k] ?? 0, v);
    }
    if (scene.getSnapshot().screen === 'title') {
      currentStage = progress.unlockedStage;
    }
    scene.syncHighScores(progress.highScore, progress.blitzHighScore);
    ui.updateProgress(progress);
  });

  bindAutoSave(() => ({ ...progress }));

  window.game = {
    get state() {
      return scene.getSnapshot();
    },
    sim(seconds: number) {
      scene.stepSim(seconds);
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startStage(stage?: number) {
      ui.closeStageSelect();
      currentMode = 'campaign';
      currentStage = stage ?? currentStage;
      scene.startStage(currentStage);
    },
    startBlitz() {
      ui.closeStageSelect();
      currentMode = 'blitz';
      scene.startBlitz();
    },
    triggerValidMove() {
      return scene.triggerValidMove();
    },
    triggerSugarRush() {
      return scene.triggerSugarRushNow();
    },
  };

  registerOfflineServiceWorker();
}

function registerOfflineServiceWorker(): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  const proto = window.location?.protocol;
  if (proto !== 'https:' && proto !== 'http:') return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      // Ignore registration failures in restricted preview sandboxes
    });
  });
}

boot();
