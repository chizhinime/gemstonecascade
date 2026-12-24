import { CANDY_CATALOG, GameStateSnapshot, INGREDIENT_ASSET, SaveData, SYRUP_ASSET } from './types';
import { getAllBaseStages } from './stages';

export interface UICallbacks {
  onPlay: () => void;
  onStartBlitz: () => void;
  onSelectStage: (stage: number) => void;
  onNextStage: () => void;
  onRetry: () => void;
  onRestart: () => void;
  onToggleMute: () => boolean;
  onPauseForModal: (paused: boolean) => void;
}

const SVG_SOUND_ON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>`;
const SVG_SOUND_OFF = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
const SVG_BOLT = `<svg class="ui-ico" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>`;
const SVG_TROPHY = `<svg class="ui-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/></svg>`;
const SVG_STAR = `<svg class="ui-ico" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`;
const SVG_ICE = `<svg class="ui-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9beeff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" fill="rgba(155,238,255,0.22)"/><line x1="8" y1="8" x2="13" y2="13"/><line x1="16" y1="9" x2="12" y2="13"/></svg>`;
const SVG_CAGE = `<svg class="ui-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffe29c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`;

export class GameUI {
  private hudEl = document.getElementById('hud')!;
  private titleEl = document.getElementById('title-screen')!;
  private stageSelectEl = document.getElementById('stage-select-screen')!;
  private resultEl = document.getElementById('result-screen')!;

  private stageEl = document.getElementById('hud-stage')!;
  private limitLabelEl = document.getElementById('hud-limit-label')!;
  private movesEl = document.getElementById('hud-moves')!;
  private scoreEl = document.getElementById('hud-score')!;
  private objectivesLabelEl = document.getElementById('hud-objectives-label')!;
  private objectivesEl = document.getElementById('hud-objectives')!;
  private rushPctEl = document.getElementById('hud-rush-pct')!;
  private rushFillEl = document.getElementById('hud-rush-fill')!;
  private hintEl = document.getElementById('hud-hint')!;

  private titleBestEl = document.getElementById('title-best')!;
  private btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
  private btnBlitz = document.getElementById('btn-blitz') as HTMLButtonElement;
  private btnStages = document.getElementById('btn-stages') as HTMLButtonElement;
  private btnStagesHud = document.getElementById('btn-stages-hud') as HTMLButtonElement;
  private btnCloseSelect = document.getElementById('btn-close-select') as HTMLButtonElement;
  private btnSelectBlitz = document.getElementById('btn-select-blitz') as HTMLButtonElement;
  private selectBlitzSubEl = document.getElementById('select-blitz-sub')!;
  private stagesGridEl = document.getElementById('stages-grid')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private resultTitleEl = document.getElementById('result-title')!;
  private resultSubtitleEl = document.getElementById('result-subtitle')!;
  private resultStarsEl = document.getElementById('result-stars')!;
  private resultScoreEl = document.getElementById('result-score')!;
  private resultBestLabelEl = document.getElementById('result-best-label')!;
  private resultBestEl = document.getElementById('result-best')!;
  private btnNextStage = document.getElementById('btn-next-stage') as HTMLButtonElement;
  private btnRetry = document.getElementById('btn-retry') as HTMLButtonElement;
  private btnResultStages = document.getElementById('btn-result-stages') as HTMLButtonElement;

  private lastObjectiveSig = '';
  private stageSelectOpen = false;
  private latestProgress: SaveData = {
    schemaVersion: 2,
    unlockedStage: 1,
    highScore: 0,
    blitzHighScore: 0,
    stageStars: {},
  };

  constructor(private callbacks: UICallbacks) {
    this.btnPlay.addEventListener('click', () => {
      this.closeStageSelect();
      this.callbacks.onPlay();
    });
    this.btnBlitz.addEventListener('click', () => {
      this.closeStageSelect();
      this.callbacks.onStartBlitz();
    });
    this.btnSelectBlitz.addEventListener('click', () => {
      this.closeStageSelect();
      this.callbacks.onStartBlitz();
    });
    this.btnStages.addEventListener('click', () => this.openStageSelect());
    this.btnStagesHud.addEventListener('click', () => this.openStageSelect());
    this.btnResultStages.addEventListener('click', () => this.openStageSelect());
    this.btnCloseSelect.addEventListener('click', () => this.closeStageSelect());
    this.btnNextStage.addEventListener('click', () => this.callbacks.onNextStage());
    this.btnRetry.addEventListener('click', () => this.callbacks.onRetry());
    this.btnRestart.addEventListener('click', () => this.callbacks.onRestart());
    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMuteIcon(muted);
    });

    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.hintEl.textContent = isCoarse ? 'Swipe or tap to swap' : 'Drag or click to swap';
  }

  public setMuteIcon(muted: boolean): void {
    this.btnMute.innerHTML = muted ? SVG_SOUND_OFF : SVG_SOUND_ON;
    this.btnMute.setAttribute('aria-pressed', String(muted));
  }

  public updateProgress(progress: SaveData): void {
    this.latestProgress = {
      ...progress,
      stageStars: { ...progress.stageStars },
    };

    const parts: string[] = [];
    if (progress.unlockedStage > 1) parts.push(`Stage ${progress.unlockedStage}`);
    if (progress.highScore > 0) parts.push(`Best ${progress.highScore.toLocaleString()}`);
    if (progress.blitzHighScore > 0) parts.push(`Blitz ${progress.blitzHighScore.toLocaleString()}`);

    if (parts.length > 0) {
      this.titleBestEl.style.display = 'inline-flex';
      this.titleBestEl.textContent = parts.join(' · ');
      this.btnPlay.textContent = progress.unlockedStage > 1 ? `STAGE ${progress.unlockedStage}` : 'PLAY';
    } else {
      this.titleBestEl.style.display = 'none';
      this.btnPlay.textContent = 'PLAY';
    }

    this.selectBlitzSubEl.textContent =
      progress.blitzHighScore > 0
        ? `Best ${progress.blitzHighScore.toLocaleString()} · Sugar Rush +5s`
        : '60s · Sugar Rush +5s';

    if (this.stageSelectOpen) {
      this.renderStageCards();
    }
  }

  public openStageSelect(): void {
    this.stageSelectOpen = true;
    this.renderStageCards();
    this.stageSelectEl.classList.add('visible');
    this.callbacks.onPauseForModal(true);
  }

  public closeStageSelect(): void {
    if (!this.stageSelectOpen) return;
    this.stageSelectOpen = false;
    this.stageSelectEl.classList.remove('visible');
    this.callbacks.onPauseForModal(false);
  }

  private renderStageCards(): void {
    this.stagesGridEl.innerHTML = '';
    const stages = getAllBaseStages();
    for (const st of stages) {
      const earned = this.latestProgress.stageStars[String(st.stage)] ?? 0;
      const isCurrent = st.stage === this.latestProgress.unlockedStage;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `stage-card${isCurrent ? ' current' : ''}`;

      const starsHtml = [0, 1, 2]
        .map((i) => `<span class="${i < earned ? 'lit' : ''}">${SVG_STAR}</span>`)
        .join('');

      card.innerHTML = `
        <div class="stage-card-top">
          <span class="stage-card-num">STAGE ${st.stage}</span>
          <span class="stage-card-stars" aria-label="${earned} stars">${starsHtml}</span>
        </div>
        <div class="stage-card-name">${st.title}</div>
        <div class="stage-card-tag">${st.challengeTag}</div>
      `;

      card.addEventListener('click', () => {
        this.closeStageSelect();
        this.callbacks.onSelectStage(st.stage);
      });

      this.stagesGridEl.appendChild(card);
    }
  }

  public syncLayoutClass(width: number, height: number): void {
    const body = document.body;
    body.classList.remove('layout-landscape', 'layout-landscape-compact', 'layout-portrait');
    if (height > width * 1.05) {
      body.classList.add('layout-portrait');
    } else if (height <= 480) {
      body.classList.add('layout-landscape-compact');
    } else {
      body.classList.add('layout-landscape');
    }
  }

  private formatClock(seconds: number): string {
    const clamped = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  public render(state: GameStateSnapshot, stageTitle: string): void {
    this.titleEl.classList.toggle('visible', state.screen === 'title');
    this.hudEl.classList.toggle('visible', state.screen === 'playing');
    this.resultEl.classList.toggle('visible', state.screen === 'gameover');

    if (state.screen === 'playing') {
      const isBlitz = state.mode === 'blitz';
      if (isBlitz) {
        this.stageEl.innerHTML = `${SVG_BOLT}<span>BLITZ</span>`;
      } else {
        this.stageEl.textContent = `STAGE ${state.stage}`;
      }
      this.stageEl.classList.toggle('blitz', isBlitz);

      if (isBlitz) {
        this.limitLabelEl.textContent = 'Time';
        this.movesEl.textContent = this.formatClock(state.timeLeft);
        this.movesEl.classList.toggle('low-moves', state.timeLeft <= 10);
      } else {
        this.limitLabelEl.textContent = 'Moves';
        this.movesEl.textContent = String(state.movesLeft);
        this.movesEl.classList.toggle('low-moves', state.movesLeft <= 5);
      }

      this.scoreEl.textContent = state.score.toLocaleString();

      const rushPct = Math.min(100, Math.round(state.sugarRush));
      this.rushPctEl.textContent = `${rushPct}%`;
      this.rushFillEl.style.width = `${rushPct}%`;
      this.rushFillEl.classList.toggle('active', rushPct >= 80);

      if (isBlitz) {
        this.objectivesLabelEl.textContent = 'Blitz';
        const sig = `blitz:${state.blitzHighScore}`;
        if (sig !== this.lastObjectiveSig) {
          this.lastObjectiveSig = sig;
          this.objectivesEl.innerHTML = `
            <div class="obj-pill blitz-pill">${SVG_TROPHY}<span>Best ${state.blitzHighScore.toLocaleString()}</span></div>
            <div class="obj-pill blitz-pill">${SVG_BOLT}<span>Rush +5s</span></div>
          `;
        }
      } else {
        this.objectivesLabelEl.textContent = 'Goals';
        const sig = state.objectives
          .map((o) => `${o.kind}:${o.color ?? ''}:${Math.min(o.current, o.target)}/${o.target}`)
          .join('|');
        if (sig !== this.lastObjectiveSig) {
          this.lastObjectiveSig = sig;
          this.objectivesEl.innerHTML = '';
          for (const obj of state.objectives) {
            const done = obj.current >= obj.target;
            const pill = document.createElement('div');
            pill.className = `obj-pill${done ? ' done' : ''}`;
            const cur = Math.min(obj.current, obj.target);
            if (obj.kind === 'score') {
              pill.innerHTML = `<span class="obj-star">${SVG_STAR}</span><span>${cur.toLocaleString()}/${obj.target.toLocaleString()}</span>`;
            } else if (obj.kind === 'collect') {
              const meta = CANDY_CATALOG[obj.color ?? 0];
              pill.innerHTML = `<img class="obj-icon" src="${meta.assetPath}" alt="${meta.name}" /><span>${cur}/${obj.target}</span>`;
            } else if (obj.kind === 'frost') {
              pill.innerHTML = `${SVG_ICE}<span>${cur}/${obj.target}</span>`;
            } else if (obj.kind === 'cage') {
              pill.innerHTML = `${SVG_CAGE}<span>${cur}/${obj.target}</span>`;
            } else if (obj.kind === 'ingredient') {
              pill.innerHTML = `<img class="obj-icon" src="${INGREDIENT_ASSET.assetPath}" alt="Cherry" /><span>${cur}/${obj.target}</span>`;
            } else if (obj.kind === 'syrup') {
              pill.innerHTML = `<img class="obj-icon" src="${SYRUP_ASSET.assetPath}" alt="Syrup" /><span>${cur}/${obj.target}</span>`;
            }
            this.objectivesEl.appendChild(pill);
          }
        }
      }
    }

    if (state.screen === 'gameover') {
      if (state.mode === 'blitz') {
        this.resultTitleEl.textContent = "TIME'S UP";
        this.resultSubtitleEl.textContent =
          state.score >= state.blitzHighScore && state.score > 0
            ? 'New high score'
            : '60-second run complete';
        this.resultScoreEl.textContent = state.score.toLocaleString();
        this.resultBestLabelEl.textContent = 'Blitz Best';
        this.resultBestEl.textContent = state.blitzHighScore.toLocaleString();
        this.btnNextStage.style.display = 'none';
        this.btnRetry.textContent = 'PLAY AGAIN';
      } else {
        if (state.won) {
          this.resultTitleEl.textContent = 'STAGE CLEAR';
          this.resultSubtitleEl.textContent = stageTitle;
        } else if (state.failReason === 'bomb') {
          this.resultTitleEl.textContent = 'BOMB DETONATED';
          this.resultSubtitleEl.textContent = 'A countdown bomb reached 0';
        } else {
          this.resultTitleEl.textContent = 'OUT OF MOVES';
          this.resultSubtitleEl.textContent = stageTitle;
        }
        this.resultScoreEl.textContent = state.score.toLocaleString();
        this.resultBestLabelEl.textContent = 'Best';
        this.resultBestEl.textContent = state.highScore.toLocaleString();
        this.btnNextStage.style.display = state.won ? 'inline-block' : 'none';
        this.btnRetry.textContent = state.won ? 'REPLAY' : 'TRY AGAIN';
      }

      const starEls = this.resultStarsEl.querySelectorAll('.star-icon');
      starEls.forEach((el, idx) => {
        el.classList.toggle('earned', state.won && idx < state.starsEarned);
      });
    }
  }
}
