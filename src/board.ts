import { CandyColor, SpecialType, StageBoardSetup, TileData, TileKind } from './types';

export const GRID_SIZE = 8;

export interface CellPos {
  row: number;
  col: number;
}

export interface SpecialCreation {
  row: number;
  col: number;
  color: CandyColor;
  special: SpecialType;
}

export interface SpecialTriggerEffect {
  kind: 'striped_h' | 'striped_v' | 'wrapped' | 'prism' | 'mega_cross' | 'mega_bomb' | 'prism_prism';
  row: number;
  col: number;
  color: CandyColor;
  targets?: CellPos[];
}

export interface MatchResolution {
  cleared: CellPos[];
  matchedCells: CellPos[]; // Cells that formed direct color matches (for adjacent syrup clearing)
  createdSpecials: SpecialCreation[];
  effects: SpecialTriggerEffect[];
}

export interface ClearOutcome {
  removedTiles: TileData[];
  clearedSyrup: TileData[];
  brokenCages: TileData[];
  frostHits: Array<{ row: number; col: number; remaining: number }>;
  upgradedExistingSpecials: TileData[];
}

export interface DropMove {
  tile: TileData;
  fromRow: number;
  toRow: number;
  col: number;
  isNew: boolean;
}

export interface BombTickResult {
  ticked: TileData[];
  exploded: TileData[];
  minTimer: number | null;
}

export interface SyrupSpreadResult {
  replacedTile: TileData;
  newSyrup: TileData;
}

const ORTHO_DIRS: ReadonlyArray<[number, number]> = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export class MatchBoard {
  public readonly rows = GRID_SIZE;
  public readonly cols = GRID_SIZE;
  public grid: (TileData | null)[][] = [];
  public frostGrid: number[][] = [];
  public numColors = 5;
  public ingredientsToSpawn = 0;
  public maxIngredientsOnBoard = 2;
  public hasIngredients = false;
  private nextId = 1;

  public init(numColors: number, setup?: StageBoardSetup): void {
    this.numColors = Math.max(4, Math.min(6, numColors));
    this.grid = Array.from({ length: this.rows }, () => Array<TileData | null>(this.cols).fill(null));
    this.frostGrid = Array.from({ length: this.rows }, () => Array<number>(this.cols).fill(0));
    this.ingredientsToSpawn = 0;
    this.maxIngredientsOnBoard = 2;
    this.hasIngredients = false;

    // 1. Apply frost layer layout
    if (setup?.frost) {
      for (const f of setup.frost) {
        if (this.inBounds(f.row, f.col)) {
          this.frostGrid[f.row][f.col] = f.layers;
        }
      }
    }

    // 2. Fill board with non-matching candies and apply challenge tiles
    let attempts = 0;
    do {
      this.fillWithoutInitialMatches();
      this.applySetupTiles(setup);
      attempts++;
    } while (!this.findHintMove() && attempts < 25);

    if (!this.findHintMove()) {
      this.shuffleUntilPlayable();
    }
  }

  private applySetupTiles(setup?: StageBoardSetup): void {
    if (!setup) return;

    // Syrup blockers
    if (setup.syrup) {
      for (const s of setup.syrup) {
        if (this.inBounds(s.row, s.col)) {
          this.grid[s.row][s.col] = this.createTile(s.row, s.col, 0, 'none', 'syrup');
        }
      }
    }

    // Drop-down ingredients
    if (setup.ingredients) {
      this.hasIngredients = true;
      this.maxIngredientsOnBoard = Math.max(1, setup.ingredients.maxOnBoard);
      let placed = 0;
      for (const ing of setup.ingredients.initial) {
        if (this.inBounds(ing.row, ing.col) && ing.row < this.rows - 1) {
          this.grid[ing.row][ing.col] = this.createTile(ing.row, ing.col, 0, 'none', 'ingredient');
          placed++;
        }
      }
      this.ingredientsToSpawn = Math.max(0, setup.ingredients.totalToSpawn - placed);
    }

    // Sugar-caged candies
    if (setup.cages) {
      for (const cg of setup.cages) {
        if (this.inBounds(cg.row, cg.col)) {
          const tile = this.grid[cg.row][cg.col];
          if (tile && tile.kind === 'candy') {
            tile.caged = true;
          }
        }
      }
    }

    // Countdown bombs
    if (setup.bombs) {
      for (const b of setup.bombs.initial) {
        if (this.inBounds(b.row, b.col)) {
          const tile = this.grid[b.row][b.col];
          if (tile && tile.kind === 'candy' && !tile.caged) {
            tile.bombTimer = Math.max(3, Math.floor(b.timer));
          }
        }
      }
    }
  }

  private randomColor(): CandyColor {
    return Math.floor(Math.random() * this.numColors) as CandyColor;
  }

  private createTile(
    row: number,
    col: number,
    color?: CandyColor,
    special: SpecialType = 'none',
    kind: TileKind = 'candy',
    caged = false,
    bombTimer = 0
  ): TileData {
    return {
      id: this.nextId++,
      row,
      col,
      kind,
      color: color ?? this.randomColor(),
      special,
      caged,
      bombTimer,
    };
  }

  private fillWithoutInitialMatches(): void {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        let color = this.randomColor();
        let guard = 0;
        while (guard < 20) {
          const matchLeft =
            c >= 2 &&
            this.grid[r][c - 1]?.kind === 'candy' &&
            this.grid[r][c - 2]?.kind === 'candy' &&
            this.grid[r][c - 1]?.color === color &&
            this.grid[r][c - 2]?.color === color;
          const matchUp =
            r >= 2 &&
            this.grid[r - 1][c]?.kind === 'candy' &&
            this.grid[r - 2][c]?.kind === 'candy' &&
            this.grid[r - 1][c]?.color === color &&
            this.grid[r - 2][c]?.color === color;
          if (!matchLeft && !matchUp) break;
          color = this.randomColor();
          guard++;
        }
        this.grid[r][c] = this.createTile(r, c, color, 'none', 'candy');
      }
    }
  }

  public inBounds(r: number, c: number): boolean {
    return r >= 0 && r < this.rows && c >= 0 && c < this.cols;
  }

  public isAdjacent(a: CellPos, b: CellPos): boolean {
    return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
  }

  public canSwapCell(r: number, c: number): boolean {
    if (!this.inBounds(r, c)) return false;
    const tile = this.grid[r][c];
    if (!tile) return false;
    if (tile.kind === 'syrup') return false;
    if (tile.caged) return false;
    return true;
  }

  public isStationaryTile(tile: TileData | null): boolean {
    if (!tile) return false;
    return tile.kind === 'syrup' || tile.caged;
  }

  public swapTiles(a: CellPos, b: CellPos): void {
    const ta = this.grid[a.row][a.col];
    const tb = this.grid[b.row][b.col];
    this.grid[a.row][a.col] = tb;
    this.grid[b.row][b.col] = ta;
    if (ta) {
      ta.row = b.row;
      ta.col = b.col;
    }
    if (tb) {
      tb.row = a.row;
      tb.col = a.col;
    }
  }

  /**
   * Resolves a player swap AFTER swapTiles(a, b) has already swapped them in the grid.
   * Handles special+special combos, prism+color swaps, and normal match-3+ runs.
   */
  public resolveSwap(a: CellPos, b: CellPos): MatchResolution | null {
    const tA = this.grid[a.row][a.col];
    const tB = this.grid[b.row][b.col];
    if (!tA || !tB) return null;

    // Syrup or caged tiles cannot be swapped (extra safety guard)
    if (tA.kind === 'syrup' || tB.kind === 'syrup' || tA.caged || tB.caged) {
      return null;
    }

    const bothCandies = tA.kind === 'candy' && tB.kind === 'candy';

    // 1. Special + Special or Prism swaps always activate (only between two candies, not ingredients)
    if (bothCandies) {
      const isPrismA = tA.special === 'prism';
      const isPrismB = tB.special === 'prism';
      const isSpecA = tA.special !== 'none';
      const isSpecB = tB.special !== 'none';

      if (isPrismA && isPrismB) {
        const cleared: CellPos[] = [];
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const cell = this.grid[r][c];
            if (cell && cell.kind !== 'ingredient') {
              cleared.push({ row: r, col: c });
            } else if (this.frostGrid[r][c] > 0) {
              cleared.push({ row: r, col: c });
            }
          }
        }
        return {
          cleared,
          matchedCells: [],
          createdSpecials: [],
          effects: [{ kind: 'prism_prism', row: b.row, col: b.col, color: 0, targets: cleared }],
        };
      }

      if (isPrismA || isPrismB) {
        const prismPos = isPrismA ? a : b;
        const otherTile = isPrismA ? tB : tA;
        const targetColor = otherTile.color;
        const clearedSet = new Set<string>();
        const effects: SpecialTriggerEffect[] = [];
        const targets: CellPos[] = [];

        const addCell = (r: number, c: number) => {
          if (this.inBounds(r, c) && this.grid[r][c] && this.grid[r][c]!.kind !== 'ingredient') {
            clearedSet.add(`${r},${c}`);
          }
        };

        addCell(prismPos.row, prismPos.col);
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const tile = this.grid[r][c];
            if (tile && tile.kind === 'candy' && tile.color === targetColor && tile.special !== 'prism') {
              targets.push({ row: r, col: c });
              addCell(r, c);
              if (!tile.caged) {
                if (otherTile.special === 'striped_h' || otherTile.special === 'striped_v') {
                  tile.special = Math.random() < 0.5 ? 'striped_h' : 'striped_v';
                } else if (otherTile.special === 'wrapped') {
                  tile.special = 'wrapped';
                }
              }
            }
          }
        }
        effects.push({ kind: 'prism', row: prismPos.row, col: prismPos.col, color: targetColor, targets });
        this.expandSpecialChain(clearedSet, effects);
        return {
          cleared: Array.from(clearedSet).map(parseKey),
          matchedCells: [],
          createdSpecials: [],
          effects,
        };
      }

      if (isSpecA && isSpecB) {
        const clearedSet = new Set<string>();
        const effects: SpecialTriggerEffect[] = [];
        const addCell = (r: number, c: number) => {
          if (!this.inBounds(r, c)) return;
          const t = this.grid[r][c];
          if ((t && t.kind !== 'ingredient') || this.frostGrid[r][c] > 0) {
            clearedSet.add(`${r},${c}`);
          }
        };

        const aIsStriped = tA.special === 'striped_h' || tA.special === 'striped_v';
        const bIsStriped = tB.special === 'striped_h' || tB.special === 'striped_v';

        if (aIsStriped && bIsStriped) {
          for (let c = 0; c < this.cols; c++) addCell(b.row, c);
          for (let r = 0; r < this.rows; r++) addCell(r, b.col);
          effects.push({ kind: 'striped_h', row: b.row, col: b.col, color: tB.color });
          effects.push({ kind: 'striped_v', row: b.row, col: b.col, color: tA.color });
        } else if ((aIsStriped && tB.special === 'wrapped') || (bIsStriped && tA.special === 'wrapped')) {
          for (let dr = -1; dr <= 1; dr++) {
            for (let c = 0; c < this.cols; c++) addCell(b.row + dr, c);
          }
          for (let dc = -1; dc <= 1; dc++) {
            for (let r = 0; r < this.rows; r++) addCell(r, b.col + dc);
          }
          effects.push({ kind: 'mega_cross', row: b.row, col: b.col, color: tB.color });
        } else {
          for (let dr = -2; dr <= 2; dr++) {
            for (let dc = -2; dc <= 2; dc++) addCell(b.row + dr, b.col + dc);
          }
          effects.push({ kind: 'mega_bomb', row: b.row, col: b.col, color: tB.color });
        }
        addCell(a.row, a.col);
        addCell(b.row, b.col);
        this.expandSpecialChain(clearedSet, effects);
        return {
          cleared: Array.from(clearedSet).map(parseKey),
          matchedCells: [],
          createdSpecials: [],
          effects,
        };
      }
    }

    // 2. Normal match detection (works for candy+candy and candy+ingredient swaps)
    return this.findAndResolveMatches([b, a], a.row === b.row);
  }

  /**
   * Scans the entire board for all horizontal/vertical matches of 3+,
   * creates Striped (4), Wrapped (L/T), and Prism (5+) specials,
   * and expands any hit specials in a chain reaction.
   */
  public findAndResolveMatches(preferredCells: CellPos[] = [], horizontalSwap = true): MatchResolution | null {
    interface Run {
      cells: CellPos[];
      color: CandyColor;
      dir: 'h' | 'v';
    }

    const runs: Run[] = [];
    const isMatchable = (t: TileData | null): t is TileData =>
      Boolean(t && t.kind === 'candy' && t.special !== 'prism');

    // Horizontal runs
    for (let r = 0; r < this.rows; r++) {
      let c = 0;
      while (c < this.cols) {
        const tile = this.grid[r][c];
        if (!isMatchable(tile)) {
          c++;
          continue;
        }
        let end = c + 1;
        while (end < this.cols) {
          const next = this.grid[r][end];
          if (!isMatchable(next) || next.color !== tile.color) break;
          end++;
        }
        const len = end - c;
        if (len >= 3) {
          const cells: CellPos[] = [];
          for (let k = c; k < end; k++) cells.push({ row: r, col: k });
          runs.push({ cells, color: tile.color, dir: 'h' });
        }
        c = end;
      }
    }

    // Vertical runs
    for (let c = 0; c < this.cols; c++) {
      let r = 0;
      while (r < this.rows) {
        const tile = this.grid[r][c];
        if (!isMatchable(tile)) {
          r++;
          continue;
        }
        let end = r + 1;
        while (end < this.rows) {
          const next = this.grid[end][c];
          if (!isMatchable(next) || next.color !== tile.color) break;
          end++;
        }
        const len = end - r;
        if (len >= 3) {
          const cells: CellPos[] = [];
          for (let k = r; k < end; k++) cells.push({ row: k, col: c });
          runs.push({ cells, color: tile.color, dir: 'v' });
        }
        r = end;
      }
    }

    if (runs.length === 0) return null;

    const visited = new Array<boolean>(runs.length).fill(false);
    const clearedSet = new Set<string>();
    const matchedSet = new Set<string>();
    const createdSpecials: SpecialCreation[] = [];
    const effects: SpecialTriggerEffect[] = [];

    for (let i = 0; i < runs.length; i++) {
      if (visited[i]) continue;
      const cluster: Run[] = [runs[i]];
      visited[i] = true;
      const clusterKeys = new Set<string>(runs[i].cells.map(toKey));

      let expanded = true;
      while (expanded) {
        expanded = false;
        for (let j = 0; j < runs.length; j++) {
          if (visited[j] || runs[j].color !== runs[i].color) continue;
          if (runs[j].cells.some((p) => clusterKeys.has(toKey(p)))) {
            visited[j] = true;
            cluster.push(runs[j]);
            for (const p of runs[j].cells) clusterKeys.add(toKey(p));
            expanded = true;
          }
        }
      }

      const uniqueCells = Array.from(clusterKeys).map(parseKey);
      for (const key of clusterKeys) {
        clearedSet.add(key);
        matchedSet.add(key);
      }

      const maxRunLen = Math.max(...cluster.map((r) => r.cells.length));
      const hasH = cluster.some((r) => r.dir === 'h');
      const hasV = cluster.some((r) => r.dir === 'v');

      // Prefer a non-caged preferred cell, else intersection, else center non-caged cell
      const uncagedCells = uniqueCells.filter((p) => !this.grid[p.row][p.col]?.caged);
      const pool = uncagedCells.length > 0 ? uncagedCells : uniqueCells;
      const poolKeys = new Set(pool.map(toKey));

      let spawnCell =
        preferredCells.find((p) => poolKeys.has(toKey(p))) ??
        pool[Math.floor(pool.length / 2)];

      if (hasH && hasV) {
        const hSet = new Set<string>();
        for (const r of cluster) {
          if (r.dir === 'h') r.cells.forEach((p) => hSet.add(toKey(p)));
        }
        const intersect = cluster
          .filter((r) => r.dir === 'v')
          .flatMap((r) => r.cells)
          .find((p) => hSet.has(toKey(p)) && poolKeys.has(toKey(p)));
        if (intersect && !preferredCells.some((p) => poolKeys.has(toKey(p)))) {
          spawnCell = intersect;
        }
      }

      if (maxRunLen >= 5) {
        createdSpecials.push({
          row: spawnCell.row,
          col: spawnCell.col,
          color: runs[i].color,
          special: 'prism',
        });
      } else if (hasH && hasV) {
        createdSpecials.push({
          row: spawnCell.row,
          col: spawnCell.col,
          color: runs[i].color,
          special: 'wrapped',
        });
      } else if (maxRunLen === 4) {
        const stripeType: SpecialType =
          preferredCells.length > 0
            ? horizontalSwap
              ? 'striped_h'
              : 'striped_v'
            : cluster[0].dir === 'h'
              ? 'striped_h'
              : 'striped_v';
        createdSpecials.push({
          row: spawnCell.row,
          col: spawnCell.col,
          color: runs[i].color,
          special: stripeType,
        });
      }
    }

    this.expandSpecialChain(clearedSet, effects);

    return {
      cleared: Array.from(clearedSet).map(parseKey),
      matchedCells: Array.from(matchedSet).map(parseKey),
      createdSpecials,
      effects,
    };
  }

  private expandSpecialChain(clearedSet: Set<string>, effects: SpecialTriggerEffect[]): void {
    const triggered = new Set<string>();
    const queue = Array.from(clearedSet);

    while (queue.length > 0) {
      const key = queue.shift()!;
      if (triggered.has(key)) continue;
      const { row, col } = parseKey(key);
      const tile = this.grid[row]?.[col];
      if (!tile || tile.kind !== 'candy' || tile.special === 'none' || tile.caged) continue;
      triggered.add(key);

      const enqueue = (r: number, c: number) => {
        if (!this.inBounds(r, c)) return;
        const target = this.grid[r][c];
        // Special blasts can hit candies, cages, syrup, and frost under ingredients,
        // but never destroy ingredients themselves
        if (!target && this.frostGrid[r][c] <= 0) return;
        const k = `${r},${c}`;
        if (!clearedSet.has(k)) {
          clearedSet.add(k);
          if (target && target.kind === 'candy' && target.special !== 'none' && !target.caged) {
            queue.push(k);
          }
        }
      };

      if (tile.special === 'striped_h') {
        effects.push({ kind: 'striped_h', row, col, color: tile.color });
        for (let c = 0; c < this.cols; c++) enqueue(row, c);
      } else if (tile.special === 'striped_v') {
        effects.push({ kind: 'striped_v', row, col, color: tile.color });
        for (let r = 0; r < this.rows; r++) enqueue(r, col);
      } else if (tile.special === 'wrapped') {
        effects.push({ kind: 'wrapped', row, col, color: tile.color });
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) enqueue(row + dr, col + dc);
        }
      } else if (tile.special === 'prism') {
        const targetColor = this.randomColor();
        const targets: CellPos[] = [];
        for (let r = 0; r < this.rows; r++) {
          for (let c = 0; c < this.cols; c++) {
            const candidate = this.grid[r][c];
            if (candidate && candidate.kind === 'candy' && candidate.color === targetColor) {
              targets.push({ row: r, col: c });
              enqueue(r, c);
            }
          }
        }
        effects.push({ kind: 'prism', row, col, color: targetColor, targets });
      }
    }
  }

  public applyClearsAndSpecials(res: MatchResolution): ClearOutcome {
    const removedTiles: TileData[] = [];
    const clearedSyrup: TileData[] = [];
    const brokenCages: TileData[] = [];
    const frostHits: Array<{ row: number; col: number; remaining: number }> = [];
    const upgradedExistingSpecials: TileData[] = [];
    const frostDamagedKeys = new Set<string>();
    const syrupRemovedKeys = new Set<string>();

    const hitFrost = (r: number, c: number) => {
      const k = `${r},${c}`;
      if (frostDamagedKeys.has(k)) return;
      if (this.frostGrid[r][c] > 0) {
        frostDamagedKeys.add(k);
        this.frostGrid[r][c]--;
        frostHits.push({ row: r, col: c, remaining: this.frostGrid[r][c] });
      }
    };

    for (const pos of res.cleared) {
      const tile = this.grid[pos.row][pos.col];
      // Even if an ingredient sits on frost and a special blast passes over it, crack the frost!
      hitFrost(pos.row, pos.col);

      if (!tile) continue;
      if (tile.kind === 'ingredient') continue;

      if (tile.kind === 'syrup') {
        const k = `${pos.row},${pos.col}`;
        if (!syrupRemovedKeys.has(k)) {
          syrupRemovedKeys.add(k);
          clearedSyrup.push(tile);
          this.grid[pos.row][pos.col] = null;
        }
        continue;
      }

      // Sugar-caged candy: matching/hitting breaks the cage and frees the candy!
      if (tile.caged) {
        tile.caged = false;
        brokenCages.push(tile);
        continue;
      }

      removedTiles.push(tile);
      this.grid[pos.row][pos.col] = null;
    }

    // Normal matches also clear orthogonally adjacent Spreading Syrup blockers
    for (const pos of res.matchedCells) {
      for (const [dr, dc] of ORTHO_DIRS) {
        const nr = pos.row + dr;
        const nc = pos.col + dc;
        if (!this.inBounds(nr, nc)) continue;
        const k = `${nr},${nc}`;
        if (syrupRemovedKeys.has(k)) continue;
        const neighbor = this.grid[nr][nc];
        if (neighbor && neighbor.kind === 'syrup') {
          syrupRemovedKeys.add(k);
          clearedSyrup.push(neighbor);
          this.grid[nr][nc] = null;
          hitFrost(nr, nc);
        }
      }
    }

    // Place or upgrade newly created special candies
    for (const spec of res.createdSpecials) {
      const existing = this.grid[spec.row][spec.col];
      if (!existing) {
        this.grid[spec.row][spec.col] = this.createTile(spec.row, spec.col, spec.color, spec.special, 'candy');
      } else if (existing.kind === 'candy') {
        // E.g. a candy whose cage just broke at the spawn position
        existing.special = spec.special;
        existing.color = spec.color;
        existing.bombTimer = 0;
        upgradedExistingSpecials.push(existing);
      }
    }

    return {
      removedTiles,
      clearedSyrup,
      brokenCages,
      frostHits,
      upgradedExistingSpecials,
    };
  }

  /**
   * Gravity collapse & refill that keeps stationary tiles (syrup blockers & caged candies)
   * strictly anchored in place while allowing movable candies and ingredients to flow around them
   * so no empty holes are ever left on the board.
   */
  public collapseAndRefill(): DropMove[] {
    const moves: DropMove[] = [];
    const activeIngredients = this.countIngredientsOnBoard();
    let canSpawnIngredients = Math.min(
      this.ingredientsToSpawn,
      Math.max(0, this.maxIngredientsOnBoard - activeIngredients)
    );

    // Choose preferred columns for spawning a new ingredient if needed
    const ingredientCols = new Set<number>();
    if (canSpawnIngredients > 0) {
      const candidateCols: number[] = [];
      for (let c = 1; c < this.cols - 1; c++) {
        // Check if column needs at least one new tile and doesn't already have an ingredient at row 0
        const hasEmpty = this.columnHasEmptySlot(c);
        const topIsIngredient = this.grid[0][c]?.kind === 'ingredient';
        if (hasEmpty && !topIsIngredient) candidateCols.push(c);
      }
      if (candidateCols.length === 0) {
        for (let c = 0; c < this.cols; c++) {
          if (this.columnHasEmptySlot(c)) candidateCols.push(c);
        }
      }
      // Shuffle candidate columns
      for (let i = candidateCols.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [candidateCols[i], candidateCols[j]] = [candidateCols[j], candidateCols[i]];
      }
      for (let i = 0; i < Math.min(canSpawnIngredients, candidateCols.length); i++) {
        ingredientCols.add(candidateCols[i]);
      }
    }

    for (let c = 0; c < this.cols; c++) {
      // Collect all non-stationary row indices from bottom to top
      const movableRows: number[] = [];
      const movableTiles: Array<{ tile: TileData; fromRow: number }> = [];

      for (let r = this.rows - 1; r >= 0; r--) {
        const tile = this.grid[r][c];
        if (this.isStationaryTile(tile)) {
          continue;
        }
        movableRows.push(r);
        if (tile) {
          movableTiles.push({ tile, fromRow: r });
          this.grid[r][c] = null;
        }
      }

      // Place existing movable tiles into the lowest available movable slots
      let slotIdx = 0;
      for (const entry of movableTiles) {
        const toRow = movableRows[slotIdx++];
        this.grid[toRow][c] = entry.tile;
        entry.tile.row = toRow;
        entry.tile.col = c;
        if (entry.fromRow !== toRow) {
          moves.push({
            tile: entry.tile,
            fromRow: entry.fromRow,
            toRow,
            col: c,
            isNew: false,
          });
        }
      }

      // Fill remaining movable slots near the top with newly spawned tiles
      let spawnOffset = 1;
      const shouldSpawnIngredient = ingredientCols.has(c) && this.ingredientsToSpawn > 0;
      let spawnedIngredientInCol = false;

      for (let i = slotIdx; i < movableRows.length; i++) {
        const toRow = movableRows[i];
        let tile: TileData;
        // Spawn ingredient near the top of the refill batch (last slot = smallest row index)
        if (shouldSpawnIngredient && !spawnedIngredientInCol && i === movableRows.length - 1) {
          tile = this.createTile(toRow, c, 0, 'none', 'ingredient');
          this.ingredientsToSpawn--;
          spawnedIngredientInCol = true;
        } else {
          tile = this.createTile(toRow, c, this.randomColor(), 'none', 'candy');
        }
        this.grid[toRow][c] = tile;
        moves.push({
          tile,
          fromRow: -spawnOffset,
          toRow,
          col: c,
          isNew: true,
        });
        spawnOffset++;
      }
    }

    return moves;
  }

  private columnHasEmptySlot(col: number): boolean {
    for (let r = 0; r < this.rows; r++) {
      if (!this.grid[r][col]) return true;
    }
    return false;
  }

  public collectBottomIngredients(): TileData[] {
    const collected: TileData[] = [];
    const bottomRow = this.rows - 1;
    for (let c = 0; c < this.cols; c++) {
      const tile = this.grid[bottomRow][c];
      if (tile && tile.kind === 'ingredient') {
        collected.push(tile);
        this.grid[bottomRow][c] = null;
      }
    }
    return collected;
  }

  public tickBombs(): BombTickResult {
    const ticked: TileData[] = [];
    const exploded: TileData[] = [];
    let minTimer: number | null = null;

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const t = this.grid[r][c];
        if (t && t.kind === 'candy' && t.bombTimer > 0) {
          t.bombTimer = Math.max(0, t.bombTimer - 1);
          ticked.push(t);
          if (t.bombTimer === 0) {
            exploded.push(t);
          }
          if (minTimer === null || t.bombTimer < minTimer) {
            minTimer = t.bombTimer;
          }
        }
      }
    }

    return { ticked, exploded, minTimer };
  }

  public spawnBomb(timer: number, maxOnBoard: number): TileData | null {
    let activeBombs = 0;
    const candidates: TileData[] = [];

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const t = this.grid[r][c];
        if (!t) continue;
        if (t.bombTimer > 0) {
          activeBombs++;
        } else if (r <= 3 && t.kind === 'candy' && t.special === 'none' && !t.caged) {
          candidates.push(t);
        }
      }
    }

    if (activeBombs >= maxOnBoard || candidates.length === 0) return null;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    pick.bombTimer = Math.max(4, Math.floor(timer));
    return pick;
  }

  public spreadSyrup(): SyrupSpreadResult | null {
    const primaryTargets: CellPos[] = [];
    const fallbackTargets: CellPos[] = [];
    const seen = new Set<string>();

    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const tile = this.grid[r][c];
        if (!tile || tile.kind !== 'syrup') continue;

        for (const [dr, dc] of ORTHO_DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (!this.inBounds(nr, nc)) continue;
          const key = `${nr},${nc}`;
          if (seen.has(key)) continue;
          const neighbor = this.grid[nr][nc];
          if (!neighbor || neighbor.kind !== 'candy' || neighbor.caged || neighbor.bombTimer > 0) continue;
          seen.add(key);
          if (neighbor.special === 'none') {
            primaryTargets.push({ row: nr, col: nc });
          } else {
            fallbackTargets.push({ row: nr, col: nc });
          }
        }
      }
    }

    const pool = primaryTargets.length > 0 ? primaryTargets : fallbackTargets;
    if (pool.length === 0) return null;

    const target = pool[Math.floor(Math.random() * pool.length)];
    const replacedTile = this.grid[target.row][target.col]!;
    const newSyrup = this.createTile(target.row, target.col, 0, 'none', 'syrup');
    this.grid[target.row][target.col] = newSyrup;

    return { replacedTile, newSyrup };
  }

  public countFrostCells(): number {
    let count = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.frostGrid[r][c] > 0) count++;
      }
    }
    return count;
  }

  public countCagedCandies(): number {
    let count = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c]?.caged) count++;
      }
    }
    return count;
  }

  public countSyrupTiles(): number {
    let count = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c]?.kind === 'syrup') count++;
      }
    }
    return count;
  }

  public countIngredientsOnBoard(): number {
    let count = 0;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (this.grid[r][c]?.kind === 'ingredient') count++;
      }
    }
    return count;
  }

  public getMinBombTimer(): number | null {
    let min: number | null = null;
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const t = this.grid[r][c];
        if (t && t.bombTimer > 0) {
          if (min === null || t.bombTimer < min) min = t.bombTimer;
        }
      }
    }
    return min;
  }

  public findHintMove(): [CellPos, CellPos] | null {
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        if (!this.canSwapCell(r, c)) continue;
        const t = this.grid[r][c]!;
        const neighbors: CellPos[] = [
          { row: r, col: c + 1 },
          { row: r + 1, col: c },
        ];
        for (const n of neighbors) {
          if (!this.canSwapCell(n.row, n.col)) continue;
          const nt = this.grid[n.row][n.col]!;

          if (t.kind === 'candy' && nt.kind === 'candy') {
            if (
              t.special === 'prism' ||
              nt.special === 'prism' ||
              (t.special !== 'none' && nt.special !== 'none')
            ) {
              return [{ row: r, col: c }, n];
            }
            if (t.color === nt.color) continue;
          }

          this.swapTiles({ row: r, col: c }, n);
          const hasMatch = this.hasQuickMatchAt(r, c) || this.hasQuickMatchAt(n.row, n.col);
          this.swapTiles({ row: r, col: c }, n);
          if (hasMatch) {
            return [{ row: r, col: c }, n];
          }
        }
      }
    }
    return null;
  }

  private hasQuickMatchAt(r: number, c: number): boolean {
    const tile = this.grid[r][c];
    if (!tile || tile.kind !== 'candy' || tile.special === 'prism') return false;
    const color = tile.color;

    const matches = (rr: number, cc: number) => {
      const t = this.grid[rr]?.[cc];
      return Boolean(t && t.kind === 'candy' && t.special !== 'prism' && t.color === color);
    };

    let hCount = 1;
    for (let cc = c - 1; cc >= 0 && matches(r, cc); cc--) hCount++;
    for (let cc = c + 1; cc < this.cols && matches(r, cc); cc++) hCount++;
    if (hCount >= 3) return true;

    let vCount = 1;
    for (let rr = r - 1; rr >= 0 && matches(rr, c); rr--) vCount++;
    for (let rr = r + 1; rr < this.rows && matches(rr, c); rr++) vCount++;
    return vCount >= 3;
  }

  public shuffleUntilPlayable(): void {
    const normals: TileData[] = [];
    for (let r = 0; r < this.rows; r++) {
      for (let c = 0; c < this.cols; c++) {
        const t = this.grid[r][c];
        if (t && t.kind === 'candy' && t.special === 'none' && !t.caged && t.bombTimer === 0) {
          normals.push(t);
        }
      }
    }
    for (let attempt = 0; attempt < 35; attempt++) {
      for (let i = normals.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmpColor = normals[i].color;
        normals[i].color = normals[j].color;
        normals[j].color = tmpColor;
      }
      if (!this.findAndResolveMatches() && this.findHintMove()) {
        return;
      }
    }
    // Fallback: re-roll colors on free normal candies without touching blockers/cages/ingredients
    for (const t of normals) {
      t.color = this.randomColor();
    }
  }
}

function toKey(p: CellPos): string {
  return `${p.row},${p.col}`;
}

function parseKey(k: string): CellPos {
  const [r, c] = k.split(',').map(Number);
  return { row: r, col: c };
}
