(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-6k7dxj/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-6k7dxj/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/types.ts
  var CANDY_CATALOG = [
    { color: 0, key: "candy_ruby", name: "Ruby Heart", assetPath: "assets/sprites/candy_ruby.png", hex: 16723541, cssHex: "#ff2e55" },
    { color: 1, key: "candy_amber", name: "Amber Star", assetPath: "assets/sprites/candy_amber.png", hex: 16751135, cssHex: "#ff9a1f" },
    { color: 2, key: "candy_emerald", name: "Emerald Drop", assetPath: "assets/sprites/candy_emerald.png", hex: 3008597, cssHex: "#2de855" },
    { color: 3, key: "candy_sapphire", name: "Sapphire Gem", assetPath: "assets/sprites/candy_sapphire.png", hex: 2140415, cssHex: "#20a8ff" },
    { color: 4, key: "candy_amethyst", name: "Amethyst Hex", assetPath: "assets/sprites/candy_amethyst.png", hex: 11551487, cssHex: "#b042ff" },
    { color: 5, key: "candy_citrine", name: "Citrine Bean", assetPath: "assets/sprites/candy_citrine.png", hex: 16770094, cssHex: "#ffe42e" }
  ];
  var PRISM_ASSET = {
    key: "candy_prism",
    assetPath: "assets/sprites/candy_prism.png"
  };
  var INGREDIENT_ASSET = {
    key: "ingredient_cherry",
    assetPath: "assets/sprites/ingredient_cherry.png"
  };
  var SYRUP_ASSET = {
    key: "blocker_syrup",
    assetPath: "assets/sprites/blocker_syrup.png"
  };

  // src/board.ts
  var GRID_SIZE = 8;
  var ORTHO_DIRS = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];
  var MatchBoard = class {
    rows = GRID_SIZE;
    cols = GRID_SIZE;
    grid = [];
    frostGrid = [];
    numColors = 5;
    ingredientsToSpawn = 0;
    maxIngredientsOnBoard = 2;
    hasIngredients = false;
    nextId = 1;
    init(numColors, setup) {
      this.numColors = Math.max(4, Math.min(6, numColors));
      this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(null));
      this.frostGrid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
      this.ingredientsToSpawn = 0;
      this.maxIngredientsOnBoard = 2;
      this.hasIngredients = false;
      if (setup?.frost) {
        for (const f of setup.frost) {
          if (this.inBounds(f.row, f.col)) {
            this.frostGrid[f.row][f.col] = f.layers;
          }
        }
      }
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
    applySetupTiles(setup) {
      if (!setup) return;
      if (setup.syrup) {
        for (const s of setup.syrup) {
          if (this.inBounds(s.row, s.col)) {
            this.grid[s.row][s.col] = this.createTile(s.row, s.col, 0, "none", "syrup");
          }
        }
      }
      if (setup.ingredients) {
        this.hasIngredients = true;
        this.maxIngredientsOnBoard = Math.max(1, setup.ingredients.maxOnBoard);
        let placed = 0;
        for (const ing of setup.ingredients.initial) {
          if (this.inBounds(ing.row, ing.col) && ing.row < this.rows - 1) {
            this.grid[ing.row][ing.col] = this.createTile(ing.row, ing.col, 0, "none", "ingredient");
            placed++;
          }
        }
        this.ingredientsToSpawn = Math.max(0, setup.ingredients.totalToSpawn - placed);
      }
      if (setup.cages) {
        for (const cg of setup.cages) {
          if (this.inBounds(cg.row, cg.col)) {
            const tile = this.grid[cg.row][cg.col];
            if (tile && tile.kind === "candy") {
              tile.caged = true;
            }
          }
        }
      }
      if (setup.bombs) {
        for (const b of setup.bombs.initial) {
          if (this.inBounds(b.row, b.col)) {
            const tile = this.grid[b.row][b.col];
            if (tile && tile.kind === "candy" && !tile.caged) {
              tile.bombTimer = Math.max(3, Math.floor(b.timer));
            }
          }
        }
      }
    }
    randomColor() {
      return Math.floor(Math.random() * this.numColors);
    }
    createTile(row, col, color, special = "none", kind = "candy", caged = false, bombTimer = 0) {
      return {
        id: this.nextId++,
        row,
        col,
        kind,
        color: color ?? this.randomColor(),
        special,
        caged,
        bombTimer
      };
    }
    fillWithoutInitialMatches() {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          let color = this.randomColor();
          let guard = 0;
          while (guard < 20) {
            const matchLeft = c >= 2 && this.grid[r][c - 1]?.kind === "candy" && this.grid[r][c - 2]?.kind === "candy" && this.grid[r][c - 1]?.color === color && this.grid[r][c - 2]?.color === color;
            const matchUp = r >= 2 && this.grid[r - 1][c]?.kind === "candy" && this.grid[r - 2][c]?.kind === "candy" && this.grid[r - 1][c]?.color === color && this.grid[r - 2][c]?.color === color;
            if (!matchLeft && !matchUp) break;
            color = this.randomColor();
            guard++;
          }
          this.grid[r][c] = this.createTile(r, c, color, "none", "candy");
        }
      }
    }
    inBounds(r, c) {
      return r >= 0 && r < this.rows && c >= 0 && c < this.cols;
    }
    isAdjacent(a, b) {
      return Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1;
    }
    canSwapCell(r, c) {
      if (!this.inBounds(r, c)) return false;
      const tile = this.grid[r][c];
      if (!tile) return false;
      if (tile.kind === "syrup") return false;
      if (tile.caged) return false;
      return true;
    }
    isStationaryTile(tile) {
      if (!tile) return false;
      return tile.kind === "syrup" || tile.caged;
    }
    swapTiles(a, b) {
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
    resolveSwap(a, b) {
      const tA = this.grid[a.row][a.col];
      const tB = this.grid[b.row][b.col];
      if (!tA || !tB) return null;
      if (tA.kind === "syrup" || tB.kind === "syrup" || tA.caged || tB.caged) {
        return null;
      }
      const bothCandies = tA.kind === "candy" && tB.kind === "candy";
      if (bothCandies) {
        const isPrismA = tA.special === "prism";
        const isPrismB = tB.special === "prism";
        const isSpecA = tA.special !== "none";
        const isSpecB = tB.special !== "none";
        if (isPrismA && isPrismB) {
          const cleared = [];
          for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
              const cell = this.grid[r][c];
              if (cell && cell.kind !== "ingredient") {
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
            effects: [{ kind: "prism_prism", row: b.row, col: b.col, color: 0, targets: cleared }]
          };
        }
        if (isPrismA || isPrismB) {
          const prismPos = isPrismA ? a : b;
          const otherTile = isPrismA ? tB : tA;
          const targetColor = otherTile.color;
          const clearedSet = /* @__PURE__ */ new Set();
          const effects = [];
          const targets = [];
          const addCell = (r, c) => {
            if (this.inBounds(r, c) && this.grid[r][c] && this.grid[r][c].kind !== "ingredient") {
              clearedSet.add(`${r},${c}`);
            }
          };
          addCell(prismPos.row, prismPos.col);
          for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
              const tile = this.grid[r][c];
              if (tile && tile.kind === "candy" && tile.color === targetColor && tile.special !== "prism") {
                targets.push({ row: r, col: c });
                addCell(r, c);
                if (!tile.caged) {
                  if (otherTile.special === "striped_h" || otherTile.special === "striped_v") {
                    tile.special = Math.random() < 0.5 ? "striped_h" : "striped_v";
                  } else if (otherTile.special === "wrapped") {
                    tile.special = "wrapped";
                  }
                }
              }
            }
          }
          effects.push({ kind: "prism", row: prismPos.row, col: prismPos.col, color: targetColor, targets });
          this.expandSpecialChain(clearedSet, effects);
          return {
            cleared: Array.from(clearedSet).map(parseKey),
            matchedCells: [],
            createdSpecials: [],
            effects
          };
        }
        if (isSpecA && isSpecB) {
          const clearedSet = /* @__PURE__ */ new Set();
          const effects = [];
          const addCell = (r, c) => {
            if (!this.inBounds(r, c)) return;
            const t = this.grid[r][c];
            if (t && t.kind !== "ingredient" || this.frostGrid[r][c] > 0) {
              clearedSet.add(`${r},${c}`);
            }
          };
          const aIsStriped = tA.special === "striped_h" || tA.special === "striped_v";
          const bIsStriped = tB.special === "striped_h" || tB.special === "striped_v";
          if (aIsStriped && bIsStriped) {
            for (let c = 0; c < this.cols; c++) addCell(b.row, c);
            for (let r = 0; r < this.rows; r++) addCell(r, b.col);
            effects.push({ kind: "striped_h", row: b.row, col: b.col, color: tB.color });
            effects.push({ kind: "striped_v", row: b.row, col: b.col, color: tA.color });
          } else if (aIsStriped && tB.special === "wrapped" || bIsStriped && tA.special === "wrapped") {
            for (let dr = -1; dr <= 1; dr++) {
              for (let c = 0; c < this.cols; c++) addCell(b.row + dr, c);
            }
            for (let dc = -1; dc <= 1; dc++) {
              for (let r = 0; r < this.rows; r++) addCell(r, b.col + dc);
            }
            effects.push({ kind: "mega_cross", row: b.row, col: b.col, color: tB.color });
          } else {
            for (let dr = -2; dr <= 2; dr++) {
              for (let dc = -2; dc <= 2; dc++) addCell(b.row + dr, b.col + dc);
            }
            effects.push({ kind: "mega_bomb", row: b.row, col: b.col, color: tB.color });
          }
          addCell(a.row, a.col);
          addCell(b.row, b.col);
          this.expandSpecialChain(clearedSet, effects);
          return {
            cleared: Array.from(clearedSet).map(parseKey),
            matchedCells: [],
            createdSpecials: [],
            effects
          };
        }
      }
      return this.findAndResolveMatches([b, a], a.row === b.row);
    }
    /**
     * Scans the entire board for all horizontal/vertical matches of 3+,
     * creates Striped (4), Wrapped (L/T), and Prism (5+) specials,
     * and expands any hit specials in a chain reaction.
     */
    findAndResolveMatches(preferredCells = [], horizontalSwap = true) {
      const runs = [];
      const isMatchable = (t) => Boolean(t && t.kind === "candy" && t.special !== "prism");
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
            const cells = [];
            for (let k = c; k < end; k++) cells.push({ row: r, col: k });
            runs.push({ cells, color: tile.color, dir: "h" });
          }
          c = end;
        }
      }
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
            const cells = [];
            for (let k = r; k < end; k++) cells.push({ row: k, col: c });
            runs.push({ cells, color: tile.color, dir: "v" });
          }
          r = end;
        }
      }
      if (runs.length === 0) return null;
      const visited = new Array(runs.length).fill(false);
      const clearedSet = /* @__PURE__ */ new Set();
      const matchedSet = /* @__PURE__ */ new Set();
      const createdSpecials = [];
      const effects = [];
      for (let i = 0; i < runs.length; i++) {
        if (visited[i]) continue;
        const cluster = [runs[i]];
        visited[i] = true;
        const clusterKeys = new Set(runs[i].cells.map(toKey));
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
        const hasH = cluster.some((r) => r.dir === "h");
        const hasV = cluster.some((r) => r.dir === "v");
        const uncagedCells = uniqueCells.filter((p) => !this.grid[p.row][p.col]?.caged);
        const pool = uncagedCells.length > 0 ? uncagedCells : uniqueCells;
        const poolKeys = new Set(pool.map(toKey));
        let spawnCell = preferredCells.find((p) => poolKeys.has(toKey(p))) ?? pool[Math.floor(pool.length / 2)];
        if (hasH && hasV) {
          const hSet = /* @__PURE__ */ new Set();
          for (const r of cluster) {
            if (r.dir === "h") r.cells.forEach((p) => hSet.add(toKey(p)));
          }
          const intersect = cluster.filter((r) => r.dir === "v").flatMap((r) => r.cells).find((p) => hSet.has(toKey(p)) && poolKeys.has(toKey(p)));
          if (intersect && !preferredCells.some((p) => poolKeys.has(toKey(p)))) {
            spawnCell = intersect;
          }
        }
        if (maxRunLen >= 5) {
          createdSpecials.push({
            row: spawnCell.row,
            col: spawnCell.col,
            color: runs[i].color,
            special: "prism"
          });
        } else if (hasH && hasV) {
          createdSpecials.push({
            row: spawnCell.row,
            col: spawnCell.col,
            color: runs[i].color,
            special: "wrapped"
          });
        } else if (maxRunLen === 4) {
          const stripeType = preferredCells.length > 0 ? horizontalSwap ? "striped_h" : "striped_v" : cluster[0].dir === "h" ? "striped_h" : "striped_v";
          createdSpecials.push({
            row: spawnCell.row,
            col: spawnCell.col,
            color: runs[i].color,
            special: stripeType
          });
        }
      }
      this.expandSpecialChain(clearedSet, effects);
      return {
        cleared: Array.from(clearedSet).map(parseKey),
        matchedCells: Array.from(matchedSet).map(parseKey),
        createdSpecials,
        effects
      };
    }
    expandSpecialChain(clearedSet, effects) {
      const triggered = /* @__PURE__ */ new Set();
      const queue = Array.from(clearedSet);
      while (queue.length > 0) {
        const key = queue.shift();
        if (triggered.has(key)) continue;
        const { row, col } = parseKey(key);
        const tile = this.grid[row]?.[col];
        if (!tile || tile.kind !== "candy" || tile.special === "none" || tile.caged) continue;
        triggered.add(key);
        const enqueue = (r, c) => {
          if (!this.inBounds(r, c)) return;
          const target = this.grid[r][c];
          if (!target && this.frostGrid[r][c] <= 0) return;
          const k = `${r},${c}`;
          if (!clearedSet.has(k)) {
            clearedSet.add(k);
            if (target && target.kind === "candy" && target.special !== "none" && !target.caged) {
              queue.push(k);
            }
          }
        };
        if (tile.special === "striped_h") {
          effects.push({ kind: "striped_h", row, col, color: tile.color });
          for (let c = 0; c < this.cols; c++) enqueue(row, c);
        } else if (tile.special === "striped_v") {
          effects.push({ kind: "striped_v", row, col, color: tile.color });
          for (let r = 0; r < this.rows; r++) enqueue(r, col);
        } else if (tile.special === "wrapped") {
          effects.push({ kind: "wrapped", row, col, color: tile.color });
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) enqueue(row + dr, col + dc);
          }
        } else if (tile.special === "prism") {
          const targetColor = this.randomColor();
          const targets = [];
          for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
              const candidate = this.grid[r][c];
              if (candidate && candidate.kind === "candy" && candidate.color === targetColor) {
                targets.push({ row: r, col: c });
                enqueue(r, c);
              }
            }
          }
          effects.push({ kind: "prism", row, col, color: targetColor, targets });
        }
      }
    }
    applyClearsAndSpecials(res) {
      const removedTiles = [];
      const clearedSyrup = [];
      const brokenCages = [];
      const frostHits = [];
      const upgradedExistingSpecials = [];
      const frostDamagedKeys = /* @__PURE__ */ new Set();
      const syrupRemovedKeys = /* @__PURE__ */ new Set();
      const hitFrost = (r, c) => {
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
        hitFrost(pos.row, pos.col);
        if (!tile) continue;
        if (tile.kind === "ingredient") continue;
        if (tile.kind === "syrup") {
          const k = `${pos.row},${pos.col}`;
          if (!syrupRemovedKeys.has(k)) {
            syrupRemovedKeys.add(k);
            clearedSyrup.push(tile);
            this.grid[pos.row][pos.col] = null;
          }
          continue;
        }
        if (tile.caged) {
          tile.caged = false;
          brokenCages.push(tile);
          continue;
        }
        removedTiles.push(tile);
        this.grid[pos.row][pos.col] = null;
      }
      for (const pos of res.matchedCells) {
        for (const [dr, dc] of ORTHO_DIRS) {
          const nr = pos.row + dr;
          const nc = pos.col + dc;
          if (!this.inBounds(nr, nc)) continue;
          const k = `${nr},${nc}`;
          if (syrupRemovedKeys.has(k)) continue;
          const neighbor = this.grid[nr][nc];
          if (neighbor && neighbor.kind === "syrup") {
            syrupRemovedKeys.add(k);
            clearedSyrup.push(neighbor);
            this.grid[nr][nc] = null;
            hitFrost(nr, nc);
          }
        }
      }
      for (const spec of res.createdSpecials) {
        const existing = this.grid[spec.row][spec.col];
        if (!existing) {
          this.grid[spec.row][spec.col] = this.createTile(spec.row, spec.col, spec.color, spec.special, "candy");
        } else if (existing.kind === "candy") {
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
        upgradedExistingSpecials
      };
    }
    /**
     * Gravity collapse & refill that keeps stationary tiles (syrup blockers & caged candies)
     * strictly anchored in place while allowing movable candies and ingredients to flow around them
     * so no empty holes are ever left on the board.
     */
    collapseAndRefill() {
      const moves = [];
      const activeIngredients = this.countIngredientsOnBoard();
      let canSpawnIngredients = Math.min(
        this.ingredientsToSpawn,
        Math.max(0, this.maxIngredientsOnBoard - activeIngredients)
      );
      const ingredientCols = /* @__PURE__ */ new Set();
      if (canSpawnIngredients > 0) {
        const candidateCols = [];
        for (let c = 1; c < this.cols - 1; c++) {
          const hasEmpty = this.columnHasEmptySlot(c);
          const topIsIngredient = this.grid[0][c]?.kind === "ingredient";
          if (hasEmpty && !topIsIngredient) candidateCols.push(c);
        }
        if (candidateCols.length === 0) {
          for (let c = 0; c < this.cols; c++) {
            if (this.columnHasEmptySlot(c)) candidateCols.push(c);
          }
        }
        for (let i = candidateCols.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [candidateCols[i], candidateCols[j]] = [candidateCols[j], candidateCols[i]];
        }
        for (let i = 0; i < Math.min(canSpawnIngredients, candidateCols.length); i++) {
          ingredientCols.add(candidateCols[i]);
        }
      }
      for (let c = 0; c < this.cols; c++) {
        const movableRows = [];
        const movableTiles = [];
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
              isNew: false
            });
          }
        }
        let spawnOffset = 1;
        const shouldSpawnIngredient = ingredientCols.has(c) && this.ingredientsToSpawn > 0;
        let spawnedIngredientInCol = false;
        for (let i = slotIdx; i < movableRows.length; i++) {
          const toRow = movableRows[i];
          let tile;
          if (shouldSpawnIngredient && !spawnedIngredientInCol && i === movableRows.length - 1) {
            tile = this.createTile(toRow, c, 0, "none", "ingredient");
            this.ingredientsToSpawn--;
            spawnedIngredientInCol = true;
          } else {
            tile = this.createTile(toRow, c, this.randomColor(), "none", "candy");
          }
          this.grid[toRow][c] = tile;
          moves.push({
            tile,
            fromRow: -spawnOffset,
            toRow,
            col: c,
            isNew: true
          });
          spawnOffset++;
        }
      }
      return moves;
    }
    columnHasEmptySlot(col) {
      for (let r = 0; r < this.rows; r++) {
        if (!this.grid[r][col]) return true;
      }
      return false;
    }
    collectBottomIngredients() {
      const collected = [];
      const bottomRow = this.rows - 1;
      for (let c = 0; c < this.cols; c++) {
        const tile = this.grid[bottomRow][c];
        if (tile && tile.kind === "ingredient") {
          collected.push(tile);
          this.grid[bottomRow][c] = null;
        }
      }
      return collected;
    }
    tickBombs() {
      const ticked = [];
      const exploded = [];
      let minTimer = null;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (t && t.kind === "candy" && t.bombTimer > 0) {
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
    spawnBomb(timer, maxOnBoard) {
      let activeBombs = 0;
      const candidates = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (!t) continue;
          if (t.bombTimer > 0) {
            activeBombs++;
          } else if (r <= 3 && t.kind === "candy" && t.special === "none" && !t.caged) {
            candidates.push(t);
          }
        }
      }
      if (activeBombs >= maxOnBoard || candidates.length === 0) return null;
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      pick.bombTimer = Math.max(4, Math.floor(timer));
      return pick;
    }
    spreadSyrup() {
      const primaryTargets = [];
      const fallbackTargets = [];
      const seen = /* @__PURE__ */ new Set();
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const tile = this.grid[r][c];
          if (!tile || tile.kind !== "syrup") continue;
          for (const [dr, dc] of ORTHO_DIRS) {
            const nr = r + dr;
            const nc = c + dc;
            if (!this.inBounds(nr, nc)) continue;
            const key = `${nr},${nc}`;
            if (seen.has(key)) continue;
            const neighbor = this.grid[nr][nc];
            if (!neighbor || neighbor.kind !== "candy" || neighbor.caged || neighbor.bombTimer > 0) continue;
            seen.add(key);
            if (neighbor.special === "none") {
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
      const replacedTile = this.grid[target.row][target.col];
      const newSyrup = this.createTile(target.row, target.col, 0, "none", "syrup");
      this.grid[target.row][target.col] = newSyrup;
      return { replacedTile, newSyrup };
    }
    countFrostCells() {
      let count = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.frostGrid[r][c] > 0) count++;
        }
      }
      return count;
    }
    countCagedCandies() {
      let count = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c]?.caged) count++;
        }
      }
      return count;
    }
    countSyrupTiles() {
      let count = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c]?.kind === "syrup") count++;
        }
      }
      return count;
    }
    countIngredientsOnBoard() {
      let count = 0;
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c]?.kind === "ingredient") count++;
        }
      }
      return count;
    }
    getMinBombTimer() {
      let min = null;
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
    findHintMove() {
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (!this.canSwapCell(r, c)) continue;
          const t = this.grid[r][c];
          const neighbors = [
            { row: r, col: c + 1 },
            { row: r + 1, col: c }
          ];
          for (const n of neighbors) {
            if (!this.canSwapCell(n.row, n.col)) continue;
            const nt = this.grid[n.row][n.col];
            if (t.kind === "candy" && nt.kind === "candy") {
              if (t.special === "prism" || nt.special === "prism" || t.special !== "none" && nt.special !== "none") {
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
    hasQuickMatchAt(r, c) {
      const tile = this.grid[r][c];
      if (!tile || tile.kind !== "candy" || tile.special === "prism") return false;
      const color = tile.color;
      const matches = (rr, cc) => {
        const t = this.grid[rr]?.[cc];
        return Boolean(t && t.kind === "candy" && t.special !== "prism" && t.color === color);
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
    shuffleUntilPlayable() {
      const normals = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const t = this.grid[r][c];
          if (t && t.kind === "candy" && t.special === "none" && !t.caged && t.bombTimer === 0) {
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
      for (const t of normals) {
        t.color = this.randomColor();
      }
    }
  };
  function toKey(p) {
    return `${p.row},${p.col}`;
  }
  function parseKey(k) {
    const [r, c] = k.split(",").map(Number);
    return { row: r, col: c };
  }

  // src/stages.ts
  var BLITZ_DURATION_SECONDS = 60;
  var BLITZ_STAGE_CONFIG = {
    stage: 0,
    title: "Timed Blitz",
    challengeTag: "60s Rush",
    moves: 999,
    numColors: 5,
    starThresholds: [4e3, 8e3, 14e3],
    objectives: []
  };
  var BASE_STAGES = [
    {
      stage: 1,
      title: "Frosted Tray",
      challengeTag: "Ice",
      moves: 22,
      numColors: 5,
      starThresholds: [1400, 2600, 4200],
      objectives: [
        { kind: "frost", target: 8 },
        { kind: "score", target: 1200 }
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
          { row: 4, col: 5, layers: 1 }
        ]
      }
    },
    {
      stage: 2,
      title: "Double Glaze",
      challengeTag: "Double Ice",
      moves: 24,
      numColors: 5,
      starThresholds: [2200, 3800, 5600],
      objectives: [
        { kind: "frost", target: 12 },
        { kind: "collect", color: 2, target: 14 }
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
          { row: 5, col: 4, layers: 2 }
        ]
      }
    },
    {
      stage: 3,
      title: "Caramel Lattice",
      challengeTag: "Cages",
      moves: 24,
      numColors: 5,
      starThresholds: [2600, 4400, 6800],
      objectives: [
        { kind: "cage", target: 8 },
        { kind: "score", target: 2400 }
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
          { row: 5, col: 5 }
        ]
      }
    },
    {
      stage: 4,
      title: "Cherry Drop",
      challengeTag: "Cherries",
      moves: 24,
      numColors: 5,
      starThresholds: [2800, 4600, 7e3],
      objectives: [
        { kind: "ingredient", target: 3 },
        { kind: "score", target: 2500 }
      ],
      setup: {
        ingredients: {
          initial: [
            { row: 0, col: 2 },
            { row: 1, col: 5 }
          ],
          totalToSpawn: 3,
          maxOnBoard: 2
        }
      }
    },
    {
      stage: 5,
      title: "Fuse Box",
      challengeTag: "Bombs",
      moves: 24,
      numColors: 6,
      starThresholds: [3600, 5800, 8600],
      objectives: [
        { kind: "collect", color: 0, target: 16 },
        { kind: "collect", color: 3, target: 16 },
        { kind: "score", target: 3400 }
      ],
      setup: {
        bombs: {
          initial: [
            { row: 2, col: 2, timer: 10 },
            { row: 2, col: 5, timer: 12 }
          ],
          spawnIntervalMoves: 7,
          spawnTimer: 10,
          maxOnBoard: 2
        }
      }
    },
    {
      stage: 6,
      title: "Syrup Spill",
      challengeTag: "Syrup",
      moves: 25,
      numColors: 6,
      starThresholds: [4e3, 6400, 9400],
      objectives: [
        { kind: "syrup", target: 6 },
        { kind: "score", target: 3600 }
      ],
      setup: {
        syrup: [
          { row: 3, col: 1 },
          { row: 4, col: 1 },
          { row: 3, col: 2 },
          { row: 3, col: 6 },
          { row: 4, col: 6 },
          { row: 4, col: 5 }
        ]
      }
    },
    {
      stage: 7,
      title: "Grand Pantry",
      challengeTag: "Mixed",
      moves: 26,
      numColors: 6,
      starThresholds: [4800, 7600, 11200],
      objectives: [
        { kind: "ingredient", target: 3 },
        { kind: "frost", target: 8 },
        { kind: "cage", target: 6 }
      ],
      setup: {
        ingredients: {
          initial: [
            { row: 0, col: 2 },
            { row: 0, col: 5 }
          ],
          totalToSpawn: 3,
          maxOnBoard: 2
        },
        cages: [
          { row: 3, col: 1 },
          { row: 3, col: 2 },
          { row: 3, col: 3 },
          { row: 3, col: 4 },
          { row: 3, col: 5 },
          { row: 3, col: 6 }
        ],
        frost: [
          { row: 5, col: 2, layers: 2 },
          { row: 5, col: 3, layers: 2 },
          { row: 5, col: 4, layers: 2 },
          { row: 5, col: 5, layers: 2 },
          { row: 6, col: 2, layers: 1 },
          { row: 6, col: 3, layers: 1 },
          { row: 6, col: 4, layers: 1 },
          { row: 6, col: 5, layers: 1 }
        ]
      }
    },
    {
      stage: 8,
      title: "Crystal Vault",
      challengeTag: "All Hazards",
      moves: 28,
      numColors: 6,
      starThresholds: [6e3, 9400, 13600],
      objectives: [
        { kind: "frost", target: 10 },
        { kind: "syrup", target: 6 },
        { kind: "score", target: 5500 }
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
          { row: 4, col: 5, layers: 1 }
        ],
        syrup: [
          { row: 5, col: 1 },
          { row: 6, col: 1 },
          { row: 6, col: 2 },
          { row: 5, col: 6 },
          { row: 6, col: 6 },
          { row: 6, col: 5 }
        ],
        cages: [
          { row: 2, col: 2 },
          { row: 2, col: 5 }
        ],
        bombs: {
          initial: [
            { row: 1, col: 3, timer: 11 },
            { row: 1, col: 4, timer: 13 }
          ],
          spawnIntervalMoves: 8,
          spawnTimer: 11,
          maxOnBoard: 2
        }
      }
    }
  ];
  var TOTAL_CAMPAIGN_STAGES = BASE_STAGES.length;
  function getAllBaseStages() {
    return BASE_STAGES;
  }
  function getStageConfig(stageNum) {
    const clamped = Math.max(1, Math.floor(stageNum));
    if (clamped <= BASE_STAGES.length) {
      return BASE_STAGES[clamped - 1];
    }
    const extra = clamped - BASE_STAGES.length;
    const targetScore = 6200 + extra * 1800;
    const c1 = clamped * 2 % 6;
    const variant = extra % 3;
    const setup = {};
    const objectives = [{ kind: "score", target: targetScore }];
    let challengeTag = "Endless Cascade";
    if (variant === 1) {
      challengeTag = "Ice & Cages";
      setup.frost = [
        { row: 3, col: 2, layers: 2 },
        { row: 3, col: 3, layers: 2 },
        { row: 3, col: 4, layers: 2 },
        { row: 3, col: 5, layers: 2 },
        { row: 4, col: 2, layers: 1 },
        { row: 4, col: 3, layers: 2 },
        { row: 4, col: 4, layers: 2 },
        { row: 4, col: 5, layers: 1 }
      ];
      setup.cages = [
        { row: 2, col: 2 },
        { row: 2, col: 5 },
        { row: 5, col: 2 },
        { row: 5, col: 5 }
      ];
      objectives.push({ kind: "frost", target: 8 }, { kind: "cage", target: 4 });
    } else if (variant === 2) {
      challengeTag = "Cherries & Bombs";
      setup.ingredients = {
        initial: [
          { row: 0, col: 2 },
          { row: 0, col: 5 }
        ],
        totalToSpawn: 3,
        maxOnBoard: 2
      };
      setup.bombs = {
        initial: [{ row: 2, col: 3, timer: 11 }],
        spawnIntervalMoves: 8,
        spawnTimer: 10,
        maxOnBoard: 2
      };
      objectives.push({ kind: "ingredient", target: 3 }, { kind: "collect", color: c1, target: 20 });
    } else {
      challengeTag = "Syrup & Ice";
      setup.syrup = [
        { row: 3, col: 1 },
        { row: 4, col: 1 },
        { row: 3, col: 6 },
        { row: 4, col: 6 }
      ];
      setup.frost = [
        { row: 2, col: 3, layers: 2 },
        { row: 2, col: 4, layers: 2 },
        { row: 5, col: 3, layers: 2 },
        { row: 5, col: 4, layers: 2 }
      ];
      objectives.push({ kind: "syrup", target: 4 }, { kind: "frost", target: 4 });
    }
    return {
      stage: clamped,
      title: `Stage ${clamped}`,
      challengeTag,
      moves: Math.max(24, 28 - Math.floor(extra / 4)),
      numColors: 6,
      starThresholds: [targetScore, Math.round(targetScore * 1.45), Math.round(targetScore * 2)],
      objectives,
      setup
    };
  }

  // src/scenes/GameScene.ts
  var COMBO_CALLOUTS = ["CASCADE", "DOUBLE", "TRIPLE", "SUPER", "MEGA"];
  var GameScene = class extends import_phaser.default.Scene {
    board = new MatchBoard();
    visuals = /* @__PURE__ */ new Map();
    audio;
    onStateChange;
    onStageResult;
    // Stage & scoring state
    screen = "title";
    mode = "campaign";
    stageConfig = getStageConfig(1);
    score = 0;
    highScore = 0;
    blitzHighScore = 0;
    movesLeft = 20;
    movesTaken = 0;
    timeLeft = 0;
    lastEmittedSecond = -1;
    sugarRush = 0;
    combo = 0;
    won = false;
    failReason = "none";
    starsEarned = 0;
    objectives = [];
    busy = false;
    paused = false;
    syrupClearedThisTurn = false;
    // Layout geometry
    bgImage;
    boardFrame;
    boardCells;
    frostGfx;
    chuteGfx;
    boardRushGlow;
    selectionGfx;
    hintGfx;
    fxLayer;
    candyLayer;
    sparkleEmitter;
    shardEmitter;
    confettiEmitter;
    trailEmitter;
    boardX = 0;
    boardY = 0;
    boardPx = 480;
    cellSize = 60;
    // Input state
    selectedCell = null;
    dragStartCell = null;
    dragStartX = 0;
    dragStartY = 0;
    isDragging = false;
    cursorCell = { row: 3, col: 3 };
    useKeyboardCursor = false;
    // Timers & idle hint
    elapsed = 0;
    idleSeconds = 0;
    hintPair = null;
    gamepadCooldown = 0;
    constructor() {
      super({ key: "GameScene" });
    }
    configure(opts) {
      this.audio = opts.audio;
      this.highScore = opts.highScore;
      this.blitzHighScore = opts.blitzHighScore;
      this.onStateChange = opts.onStateChange;
      this.onStageResult = opts.onStageResult;
    }
    syncHighScores(highScore, blitzHighScore) {
      this.highScore = Math.max(this.highScore, highScore);
      this.blitzHighScore = Math.max(this.blitzHighScore, blitzHighScore);
    }
    preload() {
      this.load.image("confection_bg", "assets/backgrounds/confection_bg.png");
      for (const item of CANDY_CATALOG) {
        this.load.image(item.key, item.assetPath);
      }
      this.load.image(PRISM_ASSET.key, PRISM_ASSET.assetPath);
      this.load.image(INGREDIENT_ASSET.key, INGREDIENT_ASSET.assetPath);
      this.load.image(SYRUP_ASSET.key, SYRUP_ASSET.assetPath);
    }
    create() {
      this.busy = false;
      this.paused = false;
      this.selectedCell = null;
      this.dragStartCell = null;
      this.isDragging = false;
      this.hintPair = null;
      this.idleSeconds = 0;
      this.visuals.clear();
      if (!this.textures.exists("sparkle_dot")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillCircle(16, 16, 10);
        g.fillStyle(16777215, 0.42);
        g.fillCircle(16, 16, 16);
        g.generateTexture("sparkle_dot", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("star_flake")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillTriangle(16, 0, 20, 12, 12, 12);
        g.fillTriangle(16, 32, 20, 20, 12, 20);
        g.fillTriangle(0, 16, 12, 12, 12, 20);
        g.fillTriangle(32, 16, 20, 12, 20, 20);
        g.fillCircle(16, 16, 6);
        g.generateTexture("star_flake", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("gem_shard")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillTriangle(12, 1, 21, 12, 12, 23);
        g.fillTriangle(12, 1, 3, 12, 12, 23);
        g.lineStyle(2, 16777215, 0.9);
        g.lineBetween(12, 3, 18, 12);
        g.generateTexture("gem_shard", 24, 24);
        g.destroy();
      }
      if (!this.textures.exists("confetti_ribbon")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillRoundedRect(2, 5, 20, 10, 4);
        g.generateTexture("confetti_ribbon", 24, 20);
        g.destroy();
      }
      this.bgImage = this.add.image(0, 0, "confection_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.trailEmitter = this.add.particles(0, 0, "sparkle_dot", {
        emitting: false,
        maxParticles: 90,
        lifespan: { min: 220, max: 380 },
        speed: { min: 8, max: 38 },
        scale: { start: 0.62, end: 0 },
        alpha: { start: 0.9, end: 0 },
        blendMode: "ADD"
      });
      this.trailEmitter.setDepth(28);
      this.shardEmitter = this.add.particles(0, 0, "gem_shard", {
        emitting: false,
        maxParticles: 110,
        lifespan: { min: 360, max: 640 },
        speed: { min: 95, max: 280 },
        scale: { start: 0.85, end: 0.1 },
        alpha: { start: 1, end: 0 },
        rotate: { min: 0, max: 360 },
        gravityY: 420
      });
      this.shardEmitter.setDepth(29);
      this.sparkleEmitter = this.add.particles(0, 0, "star_flake", {
        emitting: false,
        maxParticles: 120,
        lifespan: { min: 420, max: 820 },
        speed: { min: 70, max: 250 },
        scale: { start: 0.8, end: 0 },
        alpha: { start: 1, end: 0 },
        rotate: { min: 0, max: 360 },
        gravityY: 200,
        blendMode: "ADD"
      });
      this.sparkleEmitter.setDepth(30);
      this.confettiEmitter = this.add.particles(0, 0, "confetti_ribbon", {
        emitting: false,
        maxParticles: 90,
        lifespan: { min: 650, max: 1150 },
        speed: { min: 130, max: 320 },
        scale: { start: 0.9, end: 0.25 },
        alpha: { start: 0.95, end: 0 },
        rotate: { min: 0, max: 360 },
        gravityY: 310
      });
      this.confettiEmitter.setDepth(31);
      this.boardFrame = this.add.graphics().setDepth(2);
      this.boardCells = this.add.graphics().setDepth(3);
      this.frostGfx = this.add.graphics().setDepth(4);
      this.chuteGfx = this.add.graphics().setDepth(4);
      this.hintGfx = this.add.graphics().setDepth(5);
      this.selectionGfx = this.add.graphics().setDepth(6);
      this.boardRushGlow = this.add.graphics().setDepth(7);
      this.candyLayer = this.add.container(0, 0).setDepth(10);
      this.fxLayer = this.add.container(0, 0).setDepth(25);
      this.loadBoard(1, "campaign", "title");
      this.layoutScene(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.input.on("pointerdown", (pointer) => this.handlePointerDown(pointer));
      this.input.on("pointermove", (pointer) => this.handlePointerMove(pointer));
      this.input.on("pointerup", () => this.handlePointerUp());
      this.input.keyboard?.on("keydown", (ev) => this.handleKeyDown(ev));
      this.emitState();
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepVisuals(dt);
    }
    stepSim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        this.stepVisuals(dt);
        this.time.update(this.elapsed * 1e3, dt * 1e3);
        this.tweens.update();
        remaining -= dt;
      }
    }
    stepVisuals(dt) {
      this.elapsed += dt;
      if (this.bgImage) {
        this.bgImage.x = this.scale.width * 0.5 + Math.sin(this.elapsed * 0.25) * 10;
        this.bgImage.y = this.scale.height * 0.5 + Math.cos(this.elapsed * 0.2) * 6;
      }
      if (this.screen === "playing" && this.mode === "blitz" && !this.paused) {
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
      for (const vis of this.visuals.values()) {
        if (vis.kind === "ingredient") {
          const bob = Math.sin(this.elapsed * 4.2) * 2.5;
          vis.sprite.y = bob;
        } else if (vis.special === "prism") {
          vis.sprite.angle = this.elapsed * 38 % 360;
        } else if (vis.special === "wrapped") {
          const pulse = 1 + Math.sin(this.elapsed * 6) * 0.06;
          vis.overlay.setScale(pulse);
        } else if (vis.special === "striped_h" || vis.special === "striped_v") {
          vis.overlay.alpha = 0.72 + Math.sin(this.elapsed * 7) * 0.24;
        }
        if (vis.bombTimer > 0) {
          const speed = vis.bombTimer <= 3 ? 11 : 4.5;
          const amp = vis.bombTimer <= 3 ? 0.14 : 0.05;
          const s = 1 + Math.sin(this.elapsed * speed) * amp;
          vis.bombText.setScale(s);
        }
      }
      if (this.board.hasIngredients) {
        this.chuteGfx.alpha = 0.65 + 0.35 * Math.sin(this.elapsed * 4.5);
      }
      if (this.screen === "playing" && !this.busy) {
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
    startStage(stageNum) {
      this.audio?.unlockAndStart();
      this.loadBoard(stageNum, "campaign", "playing");
      this.emitState();
    }
    startBlitz() {
      this.audio?.unlockAndStart();
      this.loadBoard(0, "blitz", "playing");
      this.emitState();
    }
    setPaused(p) {
      this.paused = p;
      if (p) {
        this.tweens.pauseAll();
      } else {
        this.tweens.resumeAll();
      }
    }
    getSnapshot() {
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
        lives: this.mode === "blitz" ? Math.max(0, Math.ceil(this.timeLeft)) : this.movesLeft,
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
        player: { x: Math.round(center.x), y: Math.round(center.y) }
      };
    }
    triggerValidMove() {
      if (this.screen !== "playing" || this.busy) return false;
      const hint = this.board.findHintMove();
      if (!hint) return false;
      this.attemptSwap(hint[0], hint[1]);
      return true;
    }
    triggerSugarRushNow() {
      if (this.screen !== "playing" || this.busy) return false;
      this.busy = true;
      this.sugarRush = 100;
      this.triggerSugarRush();
      return true;
    }
    loadBoard(stageNum, mode, nextScreen) {
      this.paused = false;
      this.tweens.resumeAll();
      this.tweens.killAll();
      this.clearAllVisuals();
      this.mode = mode;
      this.stageConfig = mode === "blitz" ? BLITZ_STAGE_CONFIG : getStageConfig(stageNum);
      this.screen = nextScreen;
      this.score = 0;
      this.movesLeft = this.stageConfig.moves;
      this.movesTaken = 0;
      this.timeLeft = mode === "blitz" ? BLITZ_DURATION_SECONDS : 0;
      this.lastEmittedSecond = Math.ceil(this.timeLeft);
      this.sugarRush = 0;
      this.combo = 0;
      this.won = false;
      this.failReason = "none";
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
        current: 0
      }));
      this.board.init(this.stageConfig.numColors, this.stageConfig.setup);
      this.layoutScene(this.scale.width, this.scale.height);
      this.rebuildAllCandyVisuals(nextScreen === "playing");
      this.drawSelection();
    }
    clearAllVisuals() {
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
    rebuildAllCandyVisuals(animateDrop) {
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
              ease: "Back.easeOut"
            });
          } else {
            vis.container.setPosition(target.x, target.y);
          }
        }
      }
    }
    getTextureKeyForTile(tile) {
      if (tile.kind === "ingredient") return INGREDIENT_ASSET.key;
      if (tile.kind === "syrup") return SYRUP_ASSET.key;
      if (tile.special === "prism") return PRISM_ASSET.key;
      return CANDY_CATALOG[tile.color].key;
    }
    getSpriteScaleForKind(kind) {
      if (kind === "syrup") return this.cellSize * 0.9 / 256;
      if (kind === "ingredient") return this.cellSize * 0.88 / 256;
      return this.cellSize * 0.84 / 256;
    }
    createCandyVisual(tile) {
      const container = this.add.container(0, 0);
      const shadow = this.add.ellipse(
        0,
        this.cellSize * 0.34,
        this.cellSize * 0.62,
        this.cellSize * 0.2,
        1443372,
        tile.kind === "syrup" ? 0.2 : 0.36
      );
      const texKey = this.getTextureKeyForTile(tile);
      const sprite = this.add.image(0, 0, texKey);
      sprite.setScale(this.getSpriteScaleForKind(tile.kind));
      const overlay = this.add.graphics();
      const cageOverlay = this.add.graphics();
      const bombBadgeGfx = this.add.graphics();
      const fontSize = Math.max(13, Math.round(this.cellSize * 0.31));
      const bombText = this.add.text(this.cellSize * 0.24, this.cellSize * 0.24, "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${fontSize}px`,
        color: "#ffffff",
        stroke: "#2c0518",
        strokeThickness: 4
      }).setOrigin(0.5);
      container.add([shadow, sprite, overlay, cageOverlay, bombBadgeGfx, bombText]);
      this.candyLayer.add(container);
      const vis = {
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
        bombTimer: tile.bombTimer
      };
      this.refreshCandyOverlays(vis);
      this.visuals.set(tile.id, vis);
      return vis;
    }
    refreshCandyOverlays(vis) {
      this.drawSpecialOverlay(vis.overlay, vis.special, vis.color);
      this.drawCageOverlay(vis.cageOverlay, vis.caged);
      this.drawBombBadge(vis.bombBadgeGfx, vis.bombText, vis.bombTimer);
    }
    drawSpecialOverlay(g, special, color) {
      g.clear();
      if (special === "none") return;
      const r = this.cellSize * 0.4;
      if (special === "striped_h") {
        g.lineStyle(Math.max(3, this.cellSize * 0.085), 16777215, 0.95);
        g.lineBetween(-r * 0.85, -r * 0.26, r * 0.85, -r * 0.26);
        g.lineBetween(-r * 0.85, r * 0.26, r * 0.85, r * 0.26);
        g.lineStyle(Math.max(1.5, this.cellSize * 0.04), CANDY_CATALOG[color].hex, 0.9);
        g.lineBetween(-r * 0.78, 0, r * 0.78, 0);
        g.fillStyle(16777215, 0.95);
        g.fillTriangle(-r * 1.05, 0, -r * 0.75, -r * 0.22, -r * 0.75, r * 0.22);
        g.fillTriangle(r * 1.05, 0, r * 0.75, -r * 0.22, r * 0.75, r * 0.22);
      } else if (special === "striped_v") {
        g.lineStyle(Math.max(3, this.cellSize * 0.085), 16777215, 0.95);
        g.lineBetween(-r * 0.26, -r * 0.85, -r * 0.26, r * 0.85);
        g.lineBetween(r * 0.26, -r * 0.85, r * 0.26, r * 0.85);
        g.lineStyle(Math.max(1.5, this.cellSize * 0.04), CANDY_CATALOG[color].hex, 0.9);
        g.lineBetween(0, -r * 0.78, 0, r * 0.78);
        g.fillStyle(16777215, 0.95);
        g.fillTriangle(0, -r * 1.05, -r * 0.22, -r * 0.75, r * 0.22, -r * 0.75);
        g.fillTriangle(0, r * 1.05, -r * 0.22, r * 0.75, r * 0.22, r * 0.75);
      } else if (special === "wrapped") {
        g.lineStyle(Math.max(3, this.cellSize * 0.075), 16774557, 0.95);
        g.strokeRoundedRect(-r * 0.98, -r * 0.98, r * 1.96, r * 1.96, r * 0.35);
        g.lineStyle(Math.max(2, this.cellSize * 0.045), 16777215, 0.85);
        g.strokeCircle(0, 0, r * 0.62);
      } else if (special === "prism") {
        g.lineStyle(Math.max(2, this.cellSize * 0.055), 16777215, 0.8);
        g.strokeCircle(0, 0, r * 1.02);
      }
    }
    drawCageOverlay(g, caged) {
      g.clear();
      if (!caged) return;
      const half = this.cellSize * 0.44;
      const w = Math.max(2, this.cellSize * 0.055);
      g.fillStyle(16774614, 0.16);
      g.fillRoundedRect(-half, -half, half * 2, half * 2, 10);
      g.lineStyle(w + 1.5, 9063188, 0.65);
      g.lineBetween(-half * 0.82, -half * 0.32, half * 0.32, half * 0.82);
      g.lineBetween(-half * 0.32, -half * 0.82, half * 0.82, half * 0.32);
      g.lineBetween(half * 0.82, -half * 0.32, -half * 0.32, half * 0.82);
      g.lineBetween(half * 0.32, -half * 0.82, -half * 0.82, half * 0.32);
      g.lineStyle(w, 16773314, 0.92);
      g.lineBetween(-half * 0.82, -half * 0.32, half * 0.32, half * 0.82);
      g.lineBetween(-half * 0.32, -half * 0.82, half * 0.82, half * 0.32);
      g.lineBetween(half * 0.82, -half * 0.32, -half * 0.32, half * 0.82);
      g.lineBetween(half * 0.32, -half * 0.82, -half * 0.82, half * 0.32);
      g.lineStyle(Math.max(2.5, this.cellSize * 0.06), 16770206, 0.95);
      g.strokeRoundedRect(-half, -half, half * 2, half * 2, 10);
    }
    drawBombBadge(g, txt, timer) {
      g.clear();
      if (timer <= 0) {
        txt.setVisible(false);
        return;
      }
      const urgent = timer <= 3;
      const bx = this.cellSize * 0.22;
      const by = this.cellSize * 0.22;
      const br = Math.max(10, this.cellSize * 0.23);
      g.lineStyle(2.5, 16766023, 0.95);
      g.lineBetween(0, -this.cellSize * 0.34, this.cellSize * 0.14, -this.cellSize * 0.44);
      g.fillStyle(urgent ? 16726876 : 16774056, 1);
      g.fillCircle(this.cellSize * 0.16, -this.cellSize * 0.45, Math.max(3, this.cellSize * 0.065));
      g.fillStyle(urgent ? 14222377 : 2492475, 0.95);
      g.fillCircle(bx, by, br);
      g.lineStyle(2.5, urgent ? 16771696 : 16739211, 1);
      g.strokeCircle(bx, by, br);
      const fontSize = Math.max(12, Math.round(this.cellSize * 0.3));
      txt.setFontSize(fontSize);
      txt.setPosition(bx, by);
      txt.setColor(urgent ? "#fff59d" : "#ffffff");
      txt.setText(String(timer));
      txt.setVisible(true);
    }
    drawFrostLayer() {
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
            this.frostGfx.fillStyle(12908543, 0.62);
            this.frostGfx.fillRoundedRect(x + 2, y + 2, s - 4, s - 4, 10);
            this.frostGfx.fillStyle(16777215, 0.35);
            this.frostGfx.fillTriangle(x + 5, y + 5, x + s * 0.68, y + 5, x + 5, y + s * 0.68);
            this.frostGfx.lineStyle(3, 15794175, 0.95);
            this.frostGfx.strokeRoundedRect(x + 3, y + 3, s - 6, s - 6, 9);
            this.frostGfx.lineStyle(1.5, 6087167, 0.85);
            this.frostGfx.strokeRoundedRect(x + 7, y + 7, s - 14, s - 14, 6);
          } else {
            this.frostGfx.fillStyle(9170687, 0.34);
            this.frostGfx.fillRoundedRect(x + 2, y + 2, s - 4, s - 4, 10);
            this.frostGfx.lineStyle(2, 13958143, 0.78);
            this.frostGfx.strokeRoundedRect(x + 3, y + 3, s - 6, s - 6, 9);
            this.frostGfx.lineStyle(1.8, 16777215, 0.82);
            this.frostGfx.lineBetween(x + s * 0.2, y + s * 0.22, x + s * 0.52, y + s * 0.48);
            this.frostGfx.lineBetween(x + s * 0.52, y + s * 0.48, x + s * 0.8, y + s * 0.35);
            this.frostGfx.lineBetween(x + s * 0.52, y + s * 0.48, x + s * 0.42, y + s * 0.82);
          }
        }
      }
    }
    drawExitChutes() {
      if (!this.chuteGfx) return;
      this.chuteGfx.clear();
      if (!this.board.hasIngredients) return;
      const bottomY = this.boardY + this.boardPx;
      const arrowW = Math.max(8, this.cellSize * 0.22);
      const arrowH = Math.max(7, this.cellSize * 0.15);
      for (let c = 0; c < GRID_SIZE; c++) {
        const cx = this.boardX + (c + 0.5) * this.cellSize;
        this.chuteGfx.fillStyle(16766023, 0.32);
        this.chuteGfx.fillRoundedRect(
          this.boardX + c * this.cellSize + 6,
          bottomY - 6,
          this.cellSize - 12,
          6,
          3
        );
        this.chuteGfx.fillStyle(16771696, 0.95);
        this.chuteGfx.fillTriangle(cx - arrowW, bottomY + 1, cx + arrowW, bottomY + 1, cx, bottomY + arrowH + 2);
      }
    }
    layoutScene(width, height) {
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
      if (this.screen === "title") {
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
    drawBoardBackdrop() {
      const pad = Math.max(10, Math.round(this.cellSize * 0.18));
      this.boardFrame.clear();
      this.boardFrame.fillStyle(1443881, 0.44);
      this.boardFrame.fillRoundedRect(
        this.boardX - pad - 2,
        this.boardY - pad + 5,
        this.boardPx + pad * 2 + 4,
        this.boardPx + pad * 2 + 4,
        22
      );
      this.boardFrame.fillStyle(2626372, 0.88);
      this.boardFrame.fillRoundedRect(
        this.boardX - pad,
        this.boardY - pad,
        this.boardPx + pad * 2,
        this.boardPx + pad * 2,
        20
      );
      this.boardFrame.lineStyle(2.5, 16109802, 0.55);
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
          this.boardCells.fillStyle(even ? 4136555 : 3216727, even ? 0.65 : 0.74);
          this.boardCells.fillRoundedRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4, 9);
        }
      }
    }
    repositionAllCandies() {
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
    cellToWorld(row, col) {
      return {
        x: this.boardX + (col + 0.5) * this.cellSize,
        y: this.boardY + (row + 0.5) * this.cellSize
      };
    }
    worldToCell(x, y) {
      const col = Math.floor((x - this.boardX) / this.cellSize);
      const row = Math.floor((y - this.boardY) / this.cellSize);
      if (!this.board.inBounds(row, col)) return null;
      return { row, col };
    }
    drawSelection() {
      this.selectionGfx.clear();
      if (this.screen !== "playing") return;
      if (this.useKeyboardCursor) {
        const cx = this.boardX + this.cursorCell.col * this.cellSize;
        const cy = this.boardY + this.cursorCell.row * this.cellSize;
        this.selectionGfx.lineStyle(3, 4780287, 0.85);
        this.selectionGfx.strokeRoundedRect(cx + 3, cy + 3, this.cellSize - 6, this.cellSize - 6, 11);
      }
      if (this.selectedCell) {
        const sx = this.boardX + this.selectedCell.col * this.cellSize;
        const sy = this.boardY + this.selectedCell.row * this.cellSize;
        this.selectionGfx.fillStyle(16766023, 0.2);
        this.selectionGfx.fillRoundedRect(sx + 2, sy + 2, this.cellSize - 4, this.cellSize - 4, 11);
        this.selectionGfx.lineStyle(4, 16771696, 1);
        this.selectionGfx.strokeRoundedRect(sx + 3, sy + 3, this.cellSize - 6, this.cellSize - 6, 11);
      }
    }
    drawHint() {
      this.hintGfx.clear();
      if (!this.hintPair || this.screen !== "playing" || this.busy) return;
      const pulse = 0.45 + 0.45 * Math.sin(this.elapsed * 6.5);
      this.hintGfx.lineStyle(3.5, 8255999, pulse);
      for (const p of this.hintPair) {
        const x = this.boardX + p.col * this.cellSize;
        const y = this.boardY + p.row * this.cellSize;
        this.hintGfx.strokeRoundedRect(x + 4, y + 4, this.cellSize - 8, this.cellSize - 8, 12);
      }
    }
    shakeLockedCell(cell) {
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
          }
        });
      }
    }
    handlePointerDown(pointer) {
      if (this.screen !== "playing" || this.busy || this.paused) return;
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
          ease: "Sine.easeOut"
        });
      }
    }
    handlePointerMove(pointer) {
      if (!this.isDragging || !this.dragStartCell || this.screen !== "playing" || this.busy) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      const threshold = Math.max(16, this.cellSize * 0.3);
      if (Math.hypot(dx, dy) < threshold) return;
      let target;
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
    handlePointerUp() {
      this.isDragging = false;
      this.dragStartCell = null;
    }
    handleKeyDown(ev) {
      if (this.screen !== "playing" || this.busy || this.paused) return;
      const key = ev.key.toLowerCase();
      let dr = 0;
      let dc = 0;
      if (key === "arrowup" || key === "w") dr = -1;
      else if (key === "arrowdown" || key === "s") dr = 1;
      else if (key === "arrowleft" || key === "a") dc = -1;
      else if (key === "arrowright" || key === "d") dc = 1;
      if (dr !== 0 || dc !== 0) {
        this.useKeyboardCursor = true;
        this.idleSeconds = 0;
        const next = {
          row: import_phaser.default.Math.Clamp(this.cursorCell.row + dr, 0, GRID_SIZE - 1),
          col: import_phaser.default.Math.Clamp(this.cursorCell.col + dc, 0, GRID_SIZE - 1)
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
      if (key === " " || key === "enter") {
        this.useKeyboardCursor = true;
        this.idleSeconds = 0;
        if (!this.board.canSwapCell(this.cursorCell.row, this.cursorCell.col)) {
          this.shakeLockedCell(this.cursorCell);
          return;
        }
        if (this.selectedCell && this.selectedCell.row === this.cursorCell.row && this.selectedCell.col === this.cursorCell.col) {
          this.selectedCell = null;
        } else {
          this.selectedCell = { ...this.cursorCell };
        }
        this.drawSelection();
      }
    }
    pollGamepad(dt) {
      if (this.screen !== "playing" || this.busy || this.paused) return;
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
        const next = {
          row: import_phaser.default.Math.Clamp(this.cursorCell.row + dr, 0, GRID_SIZE - 1),
          col: import_phaser.default.Math.Clamp(this.cursorCell.col + dc, 0, GRID_SIZE - 1)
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
    attemptSwap(a, b) {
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
          ease: "Cubic.easeOut"
        });
        this.tweens.add({
          targets: visB.container,
          x: posA.x,
          y: posA.y,
          duration: 145,
          ease: "Cubic.easeOut",
          onComplete: () => {
            if (!resolution) {
              this.board.swapTiles(a, b);
              this.audio?.playInvalid();
              this.tweens.add({
                targets: visA.container,
                x: posA.x,
                y: posA.y,
                duration: 160,
                ease: "Back.easeOut"
              });
              this.tweens.add({
                targets: visB.container,
                x: posB.x,
                y: posB.y,
                duration: 160,
                ease: "Back.easeOut",
                onComplete: () => {
                  this.busy = false;
                  this.emitState();
                }
              });
            } else {
              if (this.mode === "campaign") {
                this.movesLeft = Math.max(0, this.movesLeft - 1);
                this.movesTaken++;
              }
              this.emitState();
              this.executeResolution(resolution);
            }
          }
        });
      } else {
        this.busy = false;
      }
    }
    executeResolution(res) {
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
      const totalActions = removedTiles.length + clearedSyrup.length + brokenCages.length + frostHits.length;
      const comboMult = 1 + (this.combo - 1) * 0.5;
      const gained = Math.round(
        removedTiles.length * 45 * comboMult + clearedSyrup.length * 80 * comboMult + brokenCages.length * 90 * comboMult + frostHits.length * 70 * comboMult + res.createdSpecials.length * 120
      );
      this.addScore(gained);
      if (frostHits.length > 0) {
        this.drawFrostLayer();
        this.audio?.playFrostCrack();
        for (const hit of frostHits) {
          const pos = this.cellToWorld(hit.row, hit.col);
          this.shardEmitter.setParticleTint(11073023);
          this.shardEmitter.emitParticleAt(pos.x, pos.y, hit.remaining === 0 ? 7 : 4);
          this.sparkleEmitter.setParticleTint(16777215);
          this.sparkleEmitter.emitParticleAt(pos.x, pos.y, 4);
          if (hit.remaining === 0) {
            this.incrementObjective("frost", 1);
          }
        }
      }
      if (brokenCages.length > 0) {
        this.audio?.playCageBreak();
        for (const tile of brokenCages) {
          this.incrementObjective("cage", 1);
          const vis = this.visuals.get(tile.id);
          if (vis) {
            vis.caged = false;
            this.refreshCandyOverlays(vis);
            this.shardEmitter.setParticleTint(16770206);
            this.shardEmitter.emitParticleAt(vis.container.x, vis.container.y, 8);
            this.sparkleEmitter.setParticleTint(16777215);
            this.sparkleEmitter.emitParticleAt(vis.container.x, vis.container.y, 5);
            this.tweens.add({
              targets: vis.container,
              scaleX: 1.24,
              scaleY: 1.24,
              duration: 130,
              yoyo: true,
              ease: "Back.easeOut"
            });
          }
        }
      }
      if (clearedSyrup.length > 0) {
        this.syrupClearedThisTurn = true;
        this.audio?.playSyrupClear();
        for (const st of clearedSyrup) {
          this.incrementObjective("syrup", 1);
          const vis = this.visuals.get(st.id);
          if (vis) {
            this.visuals.delete(st.id);
            this.shardEmitter.setParticleTint(13200171);
            this.shardEmitter.emitParticleAt(vis.container.x, vis.container.y, 7);
            this.sparkleEmitter.setParticleTint(10173324);
            this.sparkleEmitter.emitParticleAt(vis.container.x, vis.container.y, 6);
            this.tweens.add({
              targets: vis.container,
              scaleX: 1.28,
              scaleY: 0.72,
              alpha: 0,
              duration: 190,
              ease: "Back.easeIn",
              onComplete: () => vis.container.destroy()
            });
          }
        }
        if (this.board.countSyrupTiles() === 0) {
          for (const obj of this.objectives) {
            if (obj.kind === "syrup") obj.current = Math.max(obj.current, obj.target);
          }
        }
      }
      for (const obj of this.objectives) {
        if (obj.kind === "collect") {
          for (const rt of removedTiles) {
            if (rt.kind === "candy" && rt.color === obj.color && rt.special !== "prism") {
              obj.current++;
            }
          }
        }
      }
      const rushGain = totalActions * 2.8 + (this.combo > 1 ? this.combo * 7 : 0);
      this.sugarRush = Math.min(100, this.sugarRush + rushGain);
      const avgPos = this.averageWorldPos(res.cleared);
      if (gained > 0) {
        this.spawnFloatingText(avgPos.x, avgPos.y - 10, `+${gained}`, "#fff27a", 24);
      }
      if (this.combo >= 2) {
        const label = COMBO_CALLOUTS[Math.min(this.combo - 2, COMBO_CALLOUTS.length - 1)];
        const bannerColor = this.combo >= 4 ? "#ffd447" : this.combo === 3 ? "#ff9ae0" : "#7df9ff";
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
          const shakeInt = Math.min(5e-3, 22e-4 + (this.combo - 3) * 14e-4);
          this.cameras.main.shake(shakeDur, shakeInt);
          const rimHex = this.combo >= 4 ? 16765517 : 16738744;
          this.pulseBoardRim(rimHex, Math.min(0.85, 0.45 + (this.combo - 3) * 0.2), 300);
          this.emitPerimeterCelebration(Math.min(16, 8 + (this.combo - 3) * 4));
        }
      }
      try {
        navigator.vibrate?.(this.combo >= 3 ? 28 : this.combo === 2 ? 18 : 10);
      } catch {
      }
      const sparklePerTile = Math.min(10, 5 + this.combo);
      const shardPerTile = Math.min(6, 2 + this.combo);
      for (const rt of removedTiles) {
        const vis = this.visuals.get(rt.id);
        if (!vis) continue;
        this.visuals.delete(rt.id);
        const hex = rt.special === "prism" ? 16777215 : CANDY_CATALOG[rt.color].hex;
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
          ease: "Back.easeIn",
          onComplete: () => vis.container.destroy()
        });
      }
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
          ease: "Back.easeOut",
          onComplete: () => {
            this.tweens.add({
              targets: vis.container,
              scaleX: 1,
              scaleY: 1,
              duration: 100
            });
          }
        });
      }
      this.emitState();
      this.time.delayedCall(205, () => this.collapseAndContinue());
    }
    collapseAndContinue() {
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
          ease: "Bounce.easeOut",
          onComplete: () => {
            if (vis && vis.container.active) {
              this.tweens.add({
                targets: vis.container,
                scaleX: 1.1,
                scaleY: 0.9,
                duration: 60,
                yoyo: true,
                ease: "Sine.easeOut"
              });
            }
          }
        });
      }
      this.time.delayedCall(maxDuration + 70, () => {
        const collectedIngredients = this.board.collectBottomIngredients();
        if (collectedIngredients.length > 0) {
          this.audio?.playIngredientCollect();
          for (const ing of collectedIngredients) {
            this.incrementObjective("ingredient", 1);
            this.addScore(500);
            const vis = this.visuals.get(ing.id);
            if (vis) {
              this.visuals.delete(ing.id);
              const wx = vis.container.x;
              const wy = vis.container.y;
              this.sparkleEmitter.setParticleTint(16766023);
              this.sparkleEmitter.emitParticleAt(wx, wy, 14);
              this.confettiEmitter.setParticleTint(16771696);
              this.confettiEmitter.emitParticleAt(wx, wy, 6);
              this.spawnFloatingText(wx, wy - 16, "+500", "#ffd24d", 24, true);
              this.tweens.add({
                targets: vis.container,
                y: wy + this.cellSize * 0.9,
                scaleX: 1.25,
                scaleY: 0.75,
                alpha: 0,
                duration: 220,
                ease: "Cubic.easeIn",
                onComplete: () => vis.container.destroy()
              });
            }
          }
          this.emitState();
          this.time.delayedCall(235, () => this.collapseAndContinue());
          return;
        }
        const nextRes = this.board.findAndResolveMatches();
        if (nextRes) {
          this.executeResolution(nextRes);
          return;
        }
        if (this.sugarRush >= 100 && !this.areObjectivesComplete()) {
          this.triggerSugarRush();
          return;
        }
        this.finishTurn();
      });
    }
    triggerSugarRush() {
      this.sugarRush = 0;
      const bonus = this.mode === "blitz" ? 1e3 : 500 * this.stageConfig.stage;
      this.addScore(bonus);
      let bannerText = `SUGAR RUSH! +${bonus}`;
      if (this.mode === "blitz") {
        this.timeLeft = Math.min(90, this.timeLeft + 5);
        this.lastEmittedSecond = Math.ceil(this.timeLeft);
        bannerText = `SUGAR RUSH! +5s`;
      }
      const centerX = this.boardX + this.boardPx * 0.5;
      const centerY = this.boardY + this.boardPx * 0.5;
      this.audio?.playSugarRush();
      this.cameras.main.shake(240, 85e-4);
      try {
        navigator.vibrate?.([25, 35, 45]);
      } catch {
      }
      this.pulseBoardRim(16766023, 1, 640);
      const wave = this.add.circle(centerX, centerY, this.cellSize * 0.55, 16766023, 0.08);
      wave.setStrokeStyle(5, 16774056, 0.9);
      wave.setBlendMode(import_phaser.default.BlendModes.ADD);
      this.fxLayer.add(wave);
      this.tweens.add({
        targets: wave,
        scaleX: this.boardPx * 0.62 / (this.cellSize * 0.55),
        scaleY: this.boardPx * 0.62 / (this.cellSize * 0.55),
        alpha: 0,
        duration: 380,
        ease: "Cubic.easeOut",
        onComplete: () => wave.destroy()
      });
      this.emitPerimeterCelebration(24);
      this.sparkleEmitter.setParticleTint(16774056);
      this.sparkleEmitter.emitParticleAt(centerX, centerY, 16);
      this.spawnFloatingText(
        centerX,
        this.boardY + this.boardPx * 0.42,
        bannerText,
        "#ffd447",
        38,
        true
      );
      const candidates = [];
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const t = this.board.grid[r][c];
          if (t && t.kind === "candy" && t.special === "none" && !t.caged && t.bombTimer === 0) {
            candidates.push(t);
          }
        }
      }
      import_phaser.default.Utils.Array.Shuffle(candidates);
      const upgraded = candidates.slice(0, 2);
      for (let i = 0; i < upgraded.length; i++) {
        const tile = upgraded[i];
        const nextSpecial = i === 0 ? Math.random() < 0.5 ? "striped_h" : "striped_v" : "wrapped";
        tile.special = nextSpecial;
        const vis = this.visuals.get(tile.id);
        if (vis) {
          const targetX = vis.container.x;
          const targetY = vis.container.y;
          const cometColor = i === 0 ? 4780287 : 16738744;
          this.launchGlowingTrail(centerX, centerY, targetX, targetY, cometColor, 240 + i * 75, () => {
            if (!vis.container.active) return;
            vis.special = tile.special;
            this.refreshCandyOverlays(vis);
            this.cameras.main.shake(85, 3e-3);
            const tileHex = CANDY_CATALOG[tile.color].hex;
            this.sparkleEmitter.setParticleTint(16771696);
            this.sparkleEmitter.emitParticleAt(targetX, targetY, 14);
            this.shardEmitter.setParticleTint(tileHex);
            this.shardEmitter.emitParticleAt(targetX, targetY, 8);
            const miniRing = this.add.circle(targetX, targetY, this.cellSize * 0.25, cometColor, 0.15);
            miniRing.setStrokeStyle(3, 16777215, 0.95);
            miniRing.setBlendMode(import_phaser.default.BlendModes.ADD);
            this.fxLayer.add(miniRing);
            this.tweens.add({
              targets: miniRing,
              scaleX: 2.3,
              scaleY: 2.3,
              alpha: 0,
              duration: 240,
              ease: "Cubic.easeOut",
              onComplete: () => miniRing.destroy()
            });
            this.tweens.add({
              targets: vis.container,
              scaleX: 1.32,
              scaleY: 1.32,
              duration: 170,
              yoyo: true,
              ease: "Back.easeOut"
            });
          });
        }
      }
      this.emitState();
      this.time.delayedCall(540, () => this.finishTurn());
    }
    finishBlitzRun() {
      if (this.score > this.blitzHighScore) {
        this.blitzHighScore = this.score;
      }
      this.won = true;
      this.failReason = "time";
      this.starsEarned = this.computeStars(this.score);
      this.screen = "gameover";
      this.busy = false;
      this.audio?.playStageClear();
      this.emitState();
      this.onStageResult?.(true, "blitz", 0, this.score, this.starsEarned);
    }
    finishTurn() {
      if (this.mode === "blitz") {
        if (this.timeLeft <= 0) {
          this.finishBlitzRun();
          return;
        }
        this.ensurePlayableBoard();
        this.busy = false;
        this.emitState();
        return;
      }
      if (this.areObjectivesComplete()) {
        const moveBonus = this.movesLeft * 150;
        this.addScore(moveBonus);
        this.won = true;
        this.failReason = "none";
        this.starsEarned = this.computeStars(this.score);
        this.screen = "gameover";
        this.busy = false;
        this.audio?.playStageClear();
        this.emitState();
        this.onStageResult?.(true, "campaign", this.stageConfig.stage, this.score, this.starsEarned);
        return;
      }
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
        this.pulseBoardRim(16723541, 1, 600);
        this.spawnFloatingText(boomPos.x, boomPos.y - 12, "BOOM!", "#ff4d6d", 36, true);
        this.sparkleEmitter.setParticleTint(16723541);
        this.sparkleEmitter.emitParticleAt(boomPos.x, boomPos.y, 24);
        this.won = false;
        this.failReason = "bomb";
        this.starsEarned = 0;
        this.screen = "gameover";
        this.busy = false;
        this.audio?.playStageFail();
        this.emitState();
        this.onStageResult?.(false, "campaign", this.stageConfig.stage, this.score, 0);
        return;
      }
      if (bombTick.minTimer !== null && bombTick.minTimer <= 3) {
        this.audio?.playBombTick();
      }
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
            ease: "Back.easeOut"
          });
          this.audio?.playSyrupSpread();
          this.shardEmitter.setParticleTint(13200171);
          this.shardEmitter.emitParticleAt(pos.x, pos.y, 5);
        }
      }
      const bombCfg = this.stageConfig.setup?.bombs;
      if (bombCfg?.spawnIntervalMoves && this.movesTaken > 0 && this.movesTaken % bombCfg.spawnIntervalMoves === 0) {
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
              yoyo: true
            });
          }
        }
      }
      if (this.movesLeft <= 0) {
        this.won = false;
        this.failReason = "moves";
        this.starsEarned = 0;
        this.screen = "gameover";
        this.busy = false;
        this.audio?.playStageFail();
        this.emitState();
        this.onStageResult?.(false, "campaign", this.stageConfig.stage, this.score, 0);
        return;
      }
      this.ensurePlayableBoard();
      this.busy = false;
      this.emitState();
    }
    ensurePlayableBoard() {
      if (!this.board.findHintMove()) {
        this.board.shuffleUntilPlayable();
        this.spawnFloatingText(
          this.boardX + this.boardPx * 0.5,
          this.boardY + this.boardPx * 0.5,
          "SHUFFLE",
          "#ff9ae0",
          28
        );
        for (let r = 0; r < GRID_SIZE; r++) {
          for (let c = 0; c < GRID_SIZE; c++) {
            const tile = this.board.grid[r][c];
            if (!tile || tile.kind !== "candy") continue;
            const vis = this.visuals.get(tile.id);
            if (vis) {
              vis.color = tile.color;
              if (tile.special !== "prism") {
                vis.sprite.setTexture(CANDY_CATALOG[tile.color].key);
              }
              this.tweens.add({
                targets: vis.container,
                scaleX: 0.7,
                scaleY: 0.7,
                duration: 140,
                yoyo: true
              });
            }
          }
        }
      }
    }
    addScore(points) {
      this.score += points;
      if (this.mode === "blitz") {
        if (this.score > this.blitzHighScore) this.blitzHighScore = this.score;
      } else {
        if (this.score > this.highScore) this.highScore = this.score;
      }
      for (const obj of this.objectives) {
        if (obj.kind === "score") obj.current = this.score;
      }
    }
    incrementObjective(kind, amount) {
      for (const obj of this.objectives) {
        if (obj.kind === kind) {
          obj.current += amount;
        }
      }
    }
    areObjectivesComplete() {
      if (this.mode === "blitz" || this.objectives.length === 0) return false;
      return this.objectives.every((o) => o.current >= o.target);
    }
    computeStars(score) {
      const [s1, s2, s3] = this.stageConfig.starThresholds;
      if (score >= s3) return 3;
      if (score >= s2) return 2;
      if (score >= s1) return 1;
      return 1;
    }
    playSpecialEffect(fx) {
      const pos = this.cellToWorld(fx.row, fx.col);
      const hex = CANDY_CATALOG[fx.color]?.hex ?? 16777215;
      if (fx.kind === "striped_h" || fx.kind === "striped_v" || fx.kind === "mega_cross") {
        this.audio?.playStripeBlast();
        this.cameras.main.shake(120, 4e-3);
        const drawBeam = (horizontal, offsetCells) => {
          const beam = this.add.rectangle(
            horizontal ? this.boardX + this.boardPx * 0.5 : pos.x + offsetCells * this.cellSize,
            horizontal ? pos.y + offsetCells * this.cellSize : this.boardY + this.boardPx * 0.5,
            horizontal ? this.boardPx : this.cellSize * 0.55,
            horizontal ? this.cellSize * 0.55 : this.boardPx,
            16777215,
            0.9
          );
          beam.setBlendMode(import_phaser.default.BlendModes.ADD);
          this.fxLayer.add(beam);
          this.tweens.add({
            targets: beam,
            alpha: 0,
            scaleX: horizontal ? 1 : 2.1,
            scaleY: horizontal ? 2.1 : 1,
            duration: 280,
            ease: "Cubic.easeOut",
            onComplete: () => beam.destroy()
          });
        };
        if (fx.kind === "striped_h") drawBeam(true, 0);
        else if (fx.kind === "striped_v") drawBeam(false, 0);
        else {
          for (const o of [-1, 0, 1]) {
            drawBeam(true, o);
            drawBeam(false, o);
          }
        }
      } else if (fx.kind === "wrapped" || fx.kind === "mega_bomb") {
        this.audio?.playBombBlast();
        this.cameras.main.shake(180, fx.kind === "mega_bomb" ? 0.011 : 7e-3);
        const maxR = this.cellSize * (fx.kind === "mega_bomb" ? 2.8 : 1.8);
        const ring = this.add.circle(pos.x, pos.y, this.cellSize * 0.35, hex, 0.45);
        ring.setStrokeStyle(5, 16774557, 1);
        ring.setBlendMode(import_phaser.default.BlendModes.ADD);
        this.fxLayer.add(ring);
        this.tweens.add({
          targets: ring,
          scaleX: maxR / (this.cellSize * 0.35),
          scaleY: maxR / (this.cellSize * 0.35),
          alpha: 0,
          duration: 320,
          ease: "Cubic.easeOut",
          onComplete: () => ring.destroy()
        });
      } else if (fx.kind === "prism" || fx.kind === "prism_prism") {
        this.audio?.playPrismBlast();
        this.cameras.main.shake(240, 9e-3);
        const g = this.add.graphics();
        g.setBlendMode(import_phaser.default.BlendModes.ADD);
        this.fxLayer.add(g);
        const targets = fx.targets ?? [];
        g.lineStyle(4, fx.kind === "prism_prism" ? 16777215 : hex, 0.95);
        for (const t of targets) {
          const tp = this.cellToWorld(t.row, t.col);
          g.lineBetween(pos.x, pos.y, tp.x, tp.y);
        }
        this.tweens.add({
          targets: g,
          alpha: 0,
          duration: 360,
          onComplete: () => g.destroy()
        });
      }
    }
    pulseBoardRim(color, intensity, durationMs) {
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
      this.boardRushGlow.lineStyle(4, 16777215, 0.85 * intensity);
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
        ease: "Cubic.easeOut",
        onComplete: () => {
          if (this.boardRushGlow) this.boardRushGlow.clear();
        }
      });
    }
    emitPerimeterCelebration(count) {
      const palette = [16732067, 16766023, 4780287, 5436059, 13073919, 16751135];
      const pad = Math.max(10, Math.round(this.cellSize * 0.18));
      const leftX = this.boardX - pad;
      const rightX = this.boardX + this.boardPx + pad;
      const topY = this.boardY - pad;
      for (let i = 0; i < count; i++) {
        const tint = palette[i % palette.length];
        let px;
        let py;
        if (i % 3 === 0) {
          px = this.boardX + import_phaser.default.Math.Between(12, Math.max(24, this.boardPx - 12));
          py = topY;
        } else if (i % 3 === 1) {
          px = leftX;
          py = this.boardY + import_phaser.default.Math.Between(16, Math.max(32, Math.round(this.boardPx * 0.72)));
        } else {
          px = rightX;
          py = this.boardY + import_phaser.default.Math.Between(16, Math.max(32, Math.round(this.boardPx * 0.72)));
        }
        this.confettiEmitter.setParticleTint(tint);
        this.confettiEmitter.emitParticleAt(px, py, 1);
        if (i % 2 === 0) {
          this.sparkleEmitter.setParticleTint(tint);
          this.sparkleEmitter.emitParticleAt(px, py, 1);
        }
      }
    }
    launchGlowingTrail(fromX, fromY, toX, toY, color, durationMs, onArrive) {
      const midX = (fromX + toX) * 0.5 + import_phaser.default.Math.Between(-56, 56);
      const midY = Math.min(fromY, toY) - import_phaser.default.Math.Between(36, 86);
      const orb = this.add.image(fromX, fromY, "sparkle_dot").setTint(color).setScale(0.65);
      orb.setBlendMode(import_phaser.default.BlendModes.ADD);
      this.fxLayer.add(orb);
      const state = { t: 0 };
      let lastEmitT = -0.1;
      this.tweens.add({
        targets: state,
        t: 1,
        duration: durationMs,
        ease: "Cubic.easeInOut",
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
          this.trailEmitter.setParticleTint(16777215);
          this.trailEmitter.emitParticleAt(toX, toY, 2);
          orb.destroy();
          onArrive?.();
        }
      });
    }
    spawnFloatingText(x, y, label, color, sizePx, celebratory = false) {
      const txt = this.add.text(x, y, label, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${sizePx}px`,
        color,
        stroke: "#2c0a4a",
        strokeThickness: celebratory ? 8 : 6
      }).setOrigin(0.5).setDepth(35);
      if (celebratory) {
        txt.setScale(0.45);
        this.tweens.add({
          targets: txt,
          scaleX: 1.18,
          scaleY: 1.18,
          duration: 150,
          ease: "Back.easeOut",
          onComplete: () => {
            this.tweens.add({
              targets: txt,
              y: y - 54,
              alpha: 0,
              scaleX: 1,
              scaleY: 1,
              duration: 640,
              ease: "Cubic.easeOut",
              onComplete: () => txt.destroy()
            });
          }
        });
      } else {
        this.tweens.add({
          targets: txt,
          y: y - 48,
          alpha: 0,
          scaleX: 1.15,
          scaleY: 1.15,
          duration: 780,
          ease: "Cubic.easeOut",
          onComplete: () => txt.destroy()
        });
      }
    }
    averageWorldPos(cells) {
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
    emitState() {
      this.onStateChange?.(this.getSnapshot(), this.stageConfig.title);
    }
  };

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_cascade.mp3",
    swap: "assets/audio/sfx_swap.wav",
    invalid: "assets/audio/sfx_invalid.wav",
    pop: "assets/audio/sfx_pop.wav",
    special: "assets/audio/sfx_special.wav",
    stripe: "assets/audio/sfx_stripe.wav",
    bomb: "assets/audio/sfx_bomb.wav",
    prism: "assets/audio/sfx_prism.wav",
    sugar_rush: "assets/audio/sfx_sugar_rush.wav",
    stage_clear: "assets/audio/sfx_stage_clear.wav",
    stage_fail: "assets/audio/sfx_stage_fail.wav",
    ui_click: "assets/audio/sfx_ui_click.wav"
  };
  var COMBO_RATES = [1, 1.122, 1.26, 1.498, 1.682, 2, 2.245];
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "gemstone_cascade_mute",
        defaultSfxMinGapMs: 35
      });
    }
    async unlockAndStart() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load(TRACKS);
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.mgr.unlock();
      const muted = this.mgr.toggleMute();
      if (!muted && !this.bgmStarted && this.loaded) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    playSwap() {
      this.mgr.playSfx("swap", { volume: 0.55, jitter: 0.05 });
    }
    playInvalid() {
      this.mgr.playSfx("invalid", { volume: 0.6 });
    }
    playPop(comboIndex) {
      const idx = Math.min(Math.max(0, comboIndex - 1), COMBO_RATES.length - 1);
      this.mgr.playSfx("pop", { volume: 0.65, rate: COMBO_RATES[idx], jitter: 0.03, minGapMs: 40 });
    }
    playSpecialCreate() {
      this.mgr.playSfx("special", { volume: 0.75 });
    }
    playStripeBlast() {
      this.mgr.playSfx("stripe", { volume: 0.75, jitter: 0.04 });
    }
    playBombBlast() {
      this.mgr.playSfx("bomb", { volume: 0.8 });
    }
    playPrismBlast() {
      this.mgr.playSfx("prism", { volume: 0.85 });
    }
    playSugarRush() {
      this.mgr.playSfx("sugar_rush", { volume: 0.85 });
    }
    playFrostCrack() {
      this.mgr.playSfx("pop", { volume: 0.62, rate: 1.85, jitter: 0.06, minGapMs: 50 });
    }
    playCageBreak() {
      this.mgr.playSfx("special", { volume: 0.68, rate: 1.38, jitter: 0.04, minGapMs: 50 });
    }
    playIngredientCollect() {
      this.mgr.playSfx("special", { volume: 0.85, rate: 1.2 });
    }
    playSyrupClear() {
      this.mgr.playSfx("pop", { volume: 0.65, rate: 0.78, jitter: 0.04, minGapMs: 50 });
    }
    playSyrupSpread() {
      this.mgr.playSfx("invalid", { volume: 0.52, rate: 0.72 });
    }
    playBombTick() {
      this.mgr.playSfx("ui_click", { volume: 0.55, rate: 1.55, minGapMs: 80 });
    }
    playBombExplode() {
      this.mgr.playSfx("bomb", { volume: 0.95, rate: 0.74 });
    }
    playBlitzTick() {
      this.mgr.playSfx("ui_click", { volume: 0.48, rate: 1.35, minGapMs: 120 });
    }
    playStageClear() {
      this.mgr.playSfx("stage_clear", { volume: 0.85 });
    }
    playStageFail() {
      this.mgr.playSfx("stage_fail", { volume: 0.75 });
    }
    playUiClick() {
      this.mgr.playSfx("ui_click", { volume: 0.55 });
    }
  };

  // src/ui.ts
  var SVG_SOUND_ON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.5 9.5 0 0 1 0 14"/></svg>`;
  var SVG_SOUND_OFF = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;
  var SVG_BOLT = `<svg class="ui-ico" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>`;
  var SVG_TROPHY = `<svg class="ui-ico" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/></svg>`;
  var SVG_STAR = `<svg class="ui-ico" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>`;
  var SVG_ICE = `<svg class="ui-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9beeff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" fill="rgba(155,238,255,0.22)"/><line x1="8" y1="8" x2="13" y2="13"/><line x1="16" y1="9" x2="12" y2="13"/></svg>`;
  var SVG_CAGE = `<svg class="ui-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffe29c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="12" y1="4" x2="12" y2="20"/></svg>`;
  var GameUI = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.btnPlay.addEventListener("click", () => {
        this.closeStageSelect();
        this.callbacks.onPlay();
      });
      this.btnBlitz.addEventListener("click", () => {
        this.closeStageSelect();
        this.callbacks.onStartBlitz();
      });
      this.btnSelectBlitz.addEventListener("click", () => {
        this.closeStageSelect();
        this.callbacks.onStartBlitz();
      });
      this.btnStages.addEventListener("click", () => this.openStageSelect());
      this.btnStagesHud.addEventListener("click", () => this.openStageSelect());
      this.btnResultStages.addEventListener("click", () => this.openStageSelect());
      this.btnCloseSelect.addEventListener("click", () => this.closeStageSelect());
      this.btnNextStage.addEventListener("click", () => this.callbacks.onNextStage());
      this.btnRetry.addEventListener("click", () => this.callbacks.onRetry());
      this.btnRestart.addEventListener("click", () => this.callbacks.onRestart());
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMuteIcon(muted);
      });
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.hintEl.textContent = isCoarse ? "Swipe or tap to swap" : "Drag or click to swap";
    }
    callbacks;
    hudEl = document.getElementById("hud");
    titleEl = document.getElementById("title-screen");
    stageSelectEl = document.getElementById("stage-select-screen");
    resultEl = document.getElementById("result-screen");
    stageEl = document.getElementById("hud-stage");
    limitLabelEl = document.getElementById("hud-limit-label");
    movesEl = document.getElementById("hud-moves");
    scoreEl = document.getElementById("hud-score");
    objectivesLabelEl = document.getElementById("hud-objectives-label");
    objectivesEl = document.getElementById("hud-objectives");
    rushPctEl = document.getElementById("hud-rush-pct");
    rushFillEl = document.getElementById("hud-rush-fill");
    hintEl = document.getElementById("hud-hint");
    titleBestEl = document.getElementById("title-best");
    btnPlay = document.getElementById("btn-play");
    btnBlitz = document.getElementById("btn-blitz");
    btnStages = document.getElementById("btn-stages");
    btnStagesHud = document.getElementById("btn-stages-hud");
    btnCloseSelect = document.getElementById("btn-close-select");
    btnSelectBlitz = document.getElementById("btn-select-blitz");
    selectBlitzSubEl = document.getElementById("select-blitz-sub");
    stagesGridEl = document.getElementById("stages-grid");
    btnMute = document.getElementById("btn-mute");
    btnRestart = document.getElementById("btn-restart");
    resultTitleEl = document.getElementById("result-title");
    resultSubtitleEl = document.getElementById("result-subtitle");
    resultStarsEl = document.getElementById("result-stars");
    resultScoreEl = document.getElementById("result-score");
    resultBestLabelEl = document.getElementById("result-best-label");
    resultBestEl = document.getElementById("result-best");
    btnNextStage = document.getElementById("btn-next-stage");
    btnRetry = document.getElementById("btn-retry");
    btnResultStages = document.getElementById("btn-result-stages");
    lastObjectiveSig = "";
    stageSelectOpen = false;
    latestProgress = {
      schemaVersion: 2,
      unlockedStage: 1,
      highScore: 0,
      blitzHighScore: 0,
      stageStars: {}
    };
    setMuteIcon(muted) {
      this.btnMute.innerHTML = muted ? SVG_SOUND_OFF : SVG_SOUND_ON;
      this.btnMute.setAttribute("aria-pressed", String(muted));
    }
    updateProgress(progress) {
      this.latestProgress = {
        ...progress,
        stageStars: { ...progress.stageStars }
      };
      const parts = [];
      if (progress.unlockedStage > 1) parts.push(`Stage ${progress.unlockedStage}`);
      if (progress.highScore > 0) parts.push(`Best ${progress.highScore.toLocaleString()}`);
      if (progress.blitzHighScore > 0) parts.push(`Blitz ${progress.blitzHighScore.toLocaleString()}`);
      if (parts.length > 0) {
        this.titleBestEl.style.display = "inline-flex";
        this.titleBestEl.textContent = parts.join(" \xB7 ");
        this.btnPlay.textContent = progress.unlockedStage > 1 ? `STAGE ${progress.unlockedStage}` : "PLAY";
      } else {
        this.titleBestEl.style.display = "none";
        this.btnPlay.textContent = "PLAY";
      }
      this.selectBlitzSubEl.textContent = progress.blitzHighScore > 0 ? `Best ${progress.blitzHighScore.toLocaleString()} \xB7 Sugar Rush +5s` : "60s \xB7 Sugar Rush +5s";
      if (this.stageSelectOpen) {
        this.renderStageCards();
      }
    }
    openStageSelect() {
      this.stageSelectOpen = true;
      this.renderStageCards();
      this.stageSelectEl.classList.add("visible");
      this.callbacks.onPauseForModal(true);
    }
    closeStageSelect() {
      if (!this.stageSelectOpen) return;
      this.stageSelectOpen = false;
      this.stageSelectEl.classList.remove("visible");
      this.callbacks.onPauseForModal(false);
    }
    renderStageCards() {
      this.stagesGridEl.innerHTML = "";
      const stages = getAllBaseStages();
      for (const st of stages) {
        const earned = this.latestProgress.stageStars[String(st.stage)] ?? 0;
        const isCurrent = st.stage === this.latestProgress.unlockedStage;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `stage-card${isCurrent ? " current" : ""}`;
        const starsHtml = [0, 1, 2].map((i) => `<span class="${i < earned ? "lit" : ""}">${SVG_STAR}</span>`).join("");
        card.innerHTML = `
        <div class="stage-card-top">
          <span class="stage-card-num">STAGE ${st.stage}</span>
          <span class="stage-card-stars" aria-label="${earned} stars">${starsHtml}</span>
        </div>
        <div class="stage-card-name">${st.title}</div>
        <div class="stage-card-tag">${st.challengeTag}</div>
      `;
        card.addEventListener("click", () => {
          this.closeStageSelect();
          this.callbacks.onSelectStage(st.stage);
        });
        this.stagesGridEl.appendChild(card);
      }
    }
    syncLayoutClass(width, height) {
      const body = document.body;
      body.classList.remove("layout-landscape", "layout-landscape-compact", "layout-portrait");
      if (height > width * 1.05) {
        body.classList.add("layout-portrait");
      } else if (height <= 480) {
        body.classList.add("layout-landscape-compact");
      } else {
        body.classList.add("layout-landscape");
      }
    }
    formatClock(seconds) {
      const clamped = Math.max(0, Math.ceil(seconds));
      const m = Math.floor(clamped / 60);
      const s = clamped % 60;
      return `${m}:${s < 10 ? "0" : ""}${s}`;
    }
    render(state, stageTitle) {
      this.titleEl.classList.toggle("visible", state.screen === "title");
      this.hudEl.classList.toggle("visible", state.screen === "playing");
      this.resultEl.classList.toggle("visible", state.screen === "gameover");
      if (state.screen === "playing") {
        const isBlitz = state.mode === "blitz";
        if (isBlitz) {
          this.stageEl.innerHTML = `${SVG_BOLT}<span>BLITZ</span>`;
        } else {
          this.stageEl.textContent = `STAGE ${state.stage}`;
        }
        this.stageEl.classList.toggle("blitz", isBlitz);
        if (isBlitz) {
          this.limitLabelEl.textContent = "Time";
          this.movesEl.textContent = this.formatClock(state.timeLeft);
          this.movesEl.classList.toggle("low-moves", state.timeLeft <= 10);
        } else {
          this.limitLabelEl.textContent = "Moves";
          this.movesEl.textContent = String(state.movesLeft);
          this.movesEl.classList.toggle("low-moves", state.movesLeft <= 5);
        }
        this.scoreEl.textContent = state.score.toLocaleString();
        const rushPct = Math.min(100, Math.round(state.sugarRush));
        this.rushPctEl.textContent = `${rushPct}%`;
        this.rushFillEl.style.width = `${rushPct}%`;
        this.rushFillEl.classList.toggle("active", rushPct >= 80);
        if (isBlitz) {
          this.objectivesLabelEl.textContent = "Blitz";
          const sig = `blitz:${state.blitzHighScore}`;
          if (sig !== this.lastObjectiveSig) {
            this.lastObjectiveSig = sig;
            this.objectivesEl.innerHTML = `
            <div class="obj-pill blitz-pill">${SVG_TROPHY}<span>Best ${state.blitzHighScore.toLocaleString()}</span></div>
            <div class="obj-pill blitz-pill">${SVG_BOLT}<span>Rush +5s</span></div>
          `;
          }
        } else {
          this.objectivesLabelEl.textContent = "Goals";
          const sig = state.objectives.map((o) => `${o.kind}:${o.color ?? ""}:${Math.min(o.current, o.target)}/${o.target}`).join("|");
          if (sig !== this.lastObjectiveSig) {
            this.lastObjectiveSig = sig;
            this.objectivesEl.innerHTML = "";
            for (const obj of state.objectives) {
              const done = obj.current >= obj.target;
              const pill = document.createElement("div");
              pill.className = `obj-pill${done ? " done" : ""}`;
              const cur = Math.min(obj.current, obj.target);
              if (obj.kind === "score") {
                pill.innerHTML = `<span class="obj-star">${SVG_STAR}</span><span>${cur.toLocaleString()}/${obj.target.toLocaleString()}</span>`;
              } else if (obj.kind === "collect") {
                const meta = CANDY_CATALOG[obj.color ?? 0];
                pill.innerHTML = `<img class="obj-icon" src="${meta.assetPath}" alt="${meta.name}" /><span>${cur}/${obj.target}</span>`;
              } else if (obj.kind === "frost") {
                pill.innerHTML = `${SVG_ICE}<span>${cur}/${obj.target}</span>`;
              } else if (obj.kind === "cage") {
                pill.innerHTML = `${SVG_CAGE}<span>${cur}/${obj.target}</span>`;
              } else if (obj.kind === "ingredient") {
                pill.innerHTML = `<img class="obj-icon" src="${INGREDIENT_ASSET.assetPath}" alt="Cherry" /><span>${cur}/${obj.target}</span>`;
              } else if (obj.kind === "syrup") {
                pill.innerHTML = `<img class="obj-icon" src="${SYRUP_ASSET.assetPath}" alt="Syrup" /><span>${cur}/${obj.target}</span>`;
              }
              this.objectivesEl.appendChild(pill);
            }
          }
        }
      }
      if (state.screen === "gameover") {
        if (state.mode === "blitz") {
          this.resultTitleEl.textContent = "TIME'S UP";
          this.resultSubtitleEl.textContent = state.score >= state.blitzHighScore && state.score > 0 ? "New high score" : "60-second run complete";
          this.resultScoreEl.textContent = state.score.toLocaleString();
          this.resultBestLabelEl.textContent = "Blitz Best";
          this.resultBestEl.textContent = state.blitzHighScore.toLocaleString();
          this.btnNextStage.style.display = "none";
          this.btnRetry.textContent = "PLAY AGAIN";
        } else {
          if (state.won) {
            this.resultTitleEl.textContent = "STAGE CLEAR";
            this.resultSubtitleEl.textContent = stageTitle;
          } else if (state.failReason === "bomb") {
            this.resultTitleEl.textContent = "BOMB DETONATED";
            this.resultSubtitleEl.textContent = "A countdown bomb reached 0";
          } else {
            this.resultTitleEl.textContent = "OUT OF MOVES";
            this.resultSubtitleEl.textContent = stageTitle;
          }
          this.resultScoreEl.textContent = state.score.toLocaleString();
          this.resultBestLabelEl.textContent = "Best";
          this.resultBestEl.textContent = state.highScore.toLocaleString();
          this.btnNextStage.style.display = state.won ? "inline-block" : "none";
          this.btnRetry.textContent = state.won ? "REPLAY" : "TRY AGAIN";
        }
        const starEls = this.resultStarsEl.querySelectorAll(".star-icon");
        starEls.forEach((el, idx) => {
          el.classList.toggle("earned", state.won && idx < state.starsEarned);
        });
      }
    }
  };

  // src/storage.ts
  var SAVE_KEY = "gemstone_cascade_save";
  var DEFAULT_SAVE = {
    schemaVersion: 2,
    unlockedStage: 1,
    highScore: 0,
    blitzHighScore: 0,
    stageStars: {}
  };
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, stageStars: {} };
    }
    const stars = {};
    if (raw.stageStars && typeof raw.stageStars === "object") {
      for (const [k, v] of Object.entries(raw.stageStars)) {
        if (typeof v === "number" && Number.isFinite(v)) {
          stars[k] = Math.max(0, Math.min(3, Math.floor(v)));
        }
      }
    }
    return {
      schemaVersion: 2,
      unlockedStage: typeof raw.unlockedStage === "number" && Number.isFinite(raw.unlockedStage) && raw.unlockedStage >= 1 ? Math.floor(raw.unlockedStage) : 1,
      highScore: typeof raw.highScore === "number" && Number.isFinite(raw.highScore) && raw.highScore >= 0 ? Math.floor(raw.highScore) : 0,
      blitzHighScore: typeof raw.blitzHighScore === "number" && Number.isFinite(raw.blitzHighScore) && raw.blitzHighScore >= 0 ? Math.floor(raw.blitzHighScore) : 0,
      stageStars: stars
    };
  }
  async function saveProgress(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12e3 });
  }

  // src/main.ts
  function boot() {
    const audio = new GameAudio();
    const progress = {
      schemaVersion: 2,
      unlockedStage: 1,
      highScore: 0,
      blitzHighScore: 0,
      stageStars: {}
    };
    let currentStage = 1;
    let currentMode = "campaign";
    const scene = new GameScene();
    const ui = new GameUI({
      onPlay: () => {
        audio.unlockAndStart();
        audio.playUiClick();
        currentMode = "campaign";
        scene.startStage(currentStage);
      },
      onStartBlitz: () => {
        audio.unlockAndStart();
        audio.playUiClick();
        currentMode = "blitz";
        scene.startBlitz();
      },
      onSelectStage: (stage) => {
        audio.unlockAndStart();
        audio.playUiClick();
        currentMode = "campaign";
        currentStage = stage;
        scene.startStage(currentStage);
      },
      onNextStage: () => {
        audio.playUiClick();
        currentMode = "campaign";
        currentStage++;
        scene.startStage(currentStage);
      },
      onRetry: () => {
        audio.playUiClick();
        if (currentMode === "blitz") {
          scene.startBlitz();
        } else {
          scene.startStage(currentStage);
        }
      },
      onRestart: () => {
        audio.playUiClick();
        if (currentMode === "blitz") {
          scene.startBlitz();
        } else {
          scene.startStage(currentStage);
        }
      },
      onToggleMute: () => {
        return audio.toggleMute();
      },
      onPauseForModal: (paused) => {
        scene.setPaused(paused);
      }
    });
    ui.setMuteIcon(audio.isMuted());
    ui.updateProgress(progress);
    ui.syncLayoutClass(window.innerWidth, window.innerHeight);
    scene.configure({
      audio,
      highScore: progress.highScore,
      blitzHighScore: progress.blitzHighScore,
      onStateChange: (snap, stageTitle) => {
        if (snap.mode === "blitz") {
          if (snap.score > progress.blitzHighScore) {
            progress.blitzHighScore = snap.score;
          }
        } else if (snap.score > progress.highScore) {
          progress.highScore = snap.score;
        }
        ui.render(snap, stageTitle);
      },
      onStageResult: (won, mode, stage, score, stars) => {
        if (mode === "blitz") {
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
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#26123f",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.scale.on("resize", (gameSize) => {
      ui.syncLayoutClass(gameSize.width, gameSize.height);
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          scene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.setPaused(false);
        });
      }
    });
    void loadProgress().then((loaded) => {
      progress.unlockedStage = Math.max(progress.unlockedStage, loaded.unlockedStage);
      progress.highScore = Math.max(progress.highScore, loaded.highScore);
      progress.blitzHighScore = Math.max(progress.blitzHighScore, loaded.blitzHighScore);
      for (const [k, v] of Object.entries(loaded.stageStars)) {
        progress.stageStars[k] = Math.max(progress.stageStars[k] ?? 0, v);
      }
      if (scene.getSnapshot().screen === "title") {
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
      sim(seconds) {
        scene.stepSim(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startStage(stage) {
        ui.closeStageSelect();
        currentMode = "campaign";
        currentStage = stage ?? currentStage;
        scene.startStage(currentStage);
      },
      startBlitz() {
        ui.closeStageSelect();
        currentMode = "blitz";
        scene.startBlitz();
      },
      triggerValidMove() {
        return scene.triggerValidMove();
      },
      triggerSugarRush() {
        return scene.triggerSugarRushNow();
      }
    };
    registerOfflineServiceWorker();
  }
  function registerOfflineServiceWorker() {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const proto = window.location?.protocol;
    if (proto !== "https:" && proto !== "http:") return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
      });
    });
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTZrN2R4ai9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvYm9hcmQudHMiLCAiLi4vc3JjL3N0YWdlcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvc3RvcmFnZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYW1lU2NlbmUnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IGJpbmRBdXRvU2F2ZSwgbG9hZFByb2dyZXNzLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgR2FtZU1vZGUsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGJvb3QoKTogdm9pZCB7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICBjb25zdCBwcm9ncmVzczogU2F2ZURhdGEgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMixcbiAgICB1bmxvY2tlZFN0YWdlOiAxLFxuICAgIGhpZ2hTY29yZTogMCxcbiAgICBibGl0ekhpZ2hTY29yZTogMCxcbiAgICBzdGFnZVN0YXJzOiB7fSxcbiAgfTtcbiAgbGV0IGN1cnJlbnRTdGFnZSA9IDE7XG4gIGxldCBjdXJyZW50TW9kZTogR2FtZU1vZGUgPSAnY2FtcGFpZ24nO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IEdhbWVTY2VuZSgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IEdhbWVVSSh7XG4gICAgb25QbGF5OiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIGN1cnJlbnRNb2RlID0gJ2NhbXBhaWduJztcbiAgICAgIHNjZW5lLnN0YXJ0U3RhZ2UoY3VycmVudFN0YWdlKTtcbiAgICB9LFxuICAgIG9uU3RhcnRCbGl0ejogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICBjdXJyZW50TW9kZSA9ICdibGl0eic7XG4gICAgICBzY2VuZS5zdGFydEJsaXR6KCk7XG4gICAgfSxcbiAgICBvblNlbGVjdFN0YWdlOiAoc3RhZ2U6IG51bWJlcikgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICBjdXJyZW50TW9kZSA9ICdjYW1wYWlnbic7XG4gICAgICBjdXJyZW50U3RhZ2UgPSBzdGFnZTtcbiAgICAgIHNjZW5lLnN0YXJ0U3RhZ2UoY3VycmVudFN0YWdlKTtcbiAgICB9LFxuICAgIG9uTmV4dFN0YWdlOiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgY3VycmVudE1vZGUgPSAnY2FtcGFpZ24nO1xuICAgICAgY3VycmVudFN0YWdlKys7XG4gICAgICBzY2VuZS5zdGFydFN0YWdlKGN1cnJlbnRTdGFnZSk7XG4gICAgfSxcbiAgICBvblJldHJ5OiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgaWYgKGN1cnJlbnRNb2RlID09PSAnYmxpdHonKSB7XG4gICAgICAgIHNjZW5lLnN0YXJ0QmxpdHooKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNjZW5lLnN0YXJ0U3RhZ2UoY3VycmVudFN0YWdlKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uUmVzdGFydDogKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIGlmIChjdXJyZW50TW9kZSA9PT0gJ2JsaXR6Jykge1xuICAgICAgICBzY2VuZS5zdGFydEJsaXR6KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzY2VuZS5zdGFydFN0YWdlKGN1cnJlbnRTdGFnZSk7XG4gICAgICB9XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIHJldHVybiBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgfSxcbiAgICBvblBhdXNlRm9yTW9kYWw6IChwYXVzZWQ6IGJvb2xlYW4pID0+IHtcbiAgICAgIHNjZW5lLnNldFBhdXNlZChwYXVzZWQpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHVpLnNldE11dGVJY29uKGF1ZGlvLmlzTXV0ZWQoKSk7XG4gIHVpLnVwZGF0ZVByb2dyZXNzKHByb2dyZXNzKTtcbiAgdWkuc3luY0xheW91dENsYXNzKHdpbmRvdy5pbm5lcldpZHRoLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuXG4gIHNjZW5lLmNvbmZpZ3VyZSh7XG4gICAgYXVkaW8sXG4gICAgaGlnaFNjb3JlOiBwcm9ncmVzcy5oaWdoU2NvcmUsXG4gICAgYmxpdHpIaWdoU2NvcmU6IHByb2dyZXNzLmJsaXR6SGlnaFNjb3JlLFxuICAgIG9uU3RhdGVDaGFuZ2U6IChzbmFwLCBzdGFnZVRpdGxlKSA9PiB7XG4gICAgICBpZiAoc25hcC5tb2RlID09PSAnYmxpdHonKSB7XG4gICAgICAgIGlmIChzbmFwLnNjb3JlID4gcHJvZ3Jlc3MuYmxpdHpIaWdoU2NvcmUpIHtcbiAgICAgICAgICBwcm9ncmVzcy5ibGl0ekhpZ2hTY29yZSA9IHNuYXAuc2NvcmU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc25hcC5zY29yZSA+IHByb2dyZXNzLmhpZ2hTY29yZSkge1xuICAgICAgICBwcm9ncmVzcy5oaWdoU2NvcmUgPSBzbmFwLnNjb3JlO1xuICAgICAgfVxuICAgICAgdWkucmVuZGVyKHNuYXAsIHN0YWdlVGl0bGUpO1xuICAgIH0sXG4gICAgb25TdGFnZVJlc3VsdDogKHdvbiwgbW9kZSwgc3RhZ2UsIHNjb3JlLCBzdGFycykgPT4ge1xuICAgICAgaWYgKG1vZGUgPT09ICdibGl0eicpIHtcbiAgICAgICAgaWYgKHNjb3JlID4gcHJvZ3Jlc3MuYmxpdHpIaWdoU2NvcmUpIHtcbiAgICAgICAgICBwcm9ncmVzcy5ibGl0ekhpZ2hTY29yZSA9IHNjb3JlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpZiAoc2NvcmUgPiBwcm9ncmVzcy5oaWdoU2NvcmUpIHtcbiAgICAgICAgICBwcm9ncmVzcy5oaWdoU2NvcmUgPSBzY29yZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAod29uKSB7XG4gICAgICAgICAgcHJvZ3Jlc3MudW5sb2NrZWRTdGFnZSA9IE1hdGgubWF4KHByb2dyZXNzLnVubG9ja2VkU3RhZ2UsIHN0YWdlICsgMSk7XG4gICAgICAgICAgY29uc3Qga2V5ID0gU3RyaW5nKHN0YWdlKTtcbiAgICAgICAgICBwcm9ncmVzcy5zdGFnZVN0YXJzW2tleV0gPSBNYXRoLm1heChwcm9ncmVzcy5zdGFnZVN0YXJzW2tleV0gPz8gMCwgc3RhcnMpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB1aS51cGRhdGVQcm9ncmVzcyhwcm9ncmVzcyk7XG4gICAgICB2b2lkIHNhdmVQcm9ncmVzcyhwcm9ncmVzcyk7XG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gQm9vdCBQaGFzZXIgaW1tZWRpYXRlbHkgc28gdGhlIGxpdmUgY2FudmFzIHJlbmRlcnMgd2l0aG91dCB3YWl0aW5nIGZvciBzdG9yYWdlIEkvT1xuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyNjEyM2YnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6ICcxMDAlJyxcbiAgICAgIGhlaWdodDogJzEwMCUnLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgZ2FtZS5zY2FsZS5vbigncmVzaXplJywgKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgdWkuc3luY0xheW91dENsYXNzKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9KTtcblxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIHNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEh5ZHJhdGUgc2F2ZWQgcHJvZ3Jlc3MgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBkZWxheWluZyBmaXJzdCBmcmFtZVxuICB2b2lkIGxvYWRQcm9ncmVzcygpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgIHByb2dyZXNzLnVubG9ja2VkU3RhZ2UgPSBNYXRoLm1heChwcm9ncmVzcy51bmxvY2tlZFN0YWdlLCBsb2FkZWQudW5sb2NrZWRTdGFnZSk7XG4gICAgcHJvZ3Jlc3MuaGlnaFNjb3JlID0gTWF0aC5tYXgocHJvZ3Jlc3MuaGlnaFNjb3JlLCBsb2FkZWQuaGlnaFNjb3JlKTtcbiAgICBwcm9ncmVzcy5ibGl0ekhpZ2hTY29yZSA9IE1hdGgubWF4KHByb2dyZXNzLmJsaXR6SGlnaFNjb3JlLCBsb2FkZWQuYmxpdHpIaWdoU2NvcmUpO1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGxvYWRlZC5zdGFnZVN0YXJzKSkge1xuICAgICAgcHJvZ3Jlc3Muc3RhZ2VTdGFyc1trXSA9IE1hdGgubWF4KHByb2dyZXNzLnN0YWdlU3RhcnNba10gPz8gMCwgdik7XG4gICAgfVxuICAgIGlmIChzY2VuZS5nZXRTbmFwc2hvdCgpLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgY3VycmVudFN0YWdlID0gcHJvZ3Jlc3MudW5sb2NrZWRTdGFnZTtcbiAgICB9XG4gICAgc2NlbmUuc3luY0hpZ2hTY29yZXMocHJvZ3Jlc3MuaGlnaFNjb3JlLCBwcm9ncmVzcy5ibGl0ekhpZ2hTY29yZSk7XG4gICAgdWkudXBkYXRlUHJvZ3Jlc3MocHJvZ3Jlc3MpO1xuICB9KTtcblxuICBiaW5kQXV0b1NhdmUoKCkgPT4gKHsgLi4ucHJvZ3Jlc3MgfSkpO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgc2NlbmUuc3RlcFNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0U3RhZ2Uoc3RhZ2U/OiBudW1iZXIpIHtcbiAgICAgIHVpLmNsb3NlU3RhZ2VTZWxlY3QoKTtcbiAgICAgIGN1cnJlbnRNb2RlID0gJ2NhbXBhaWduJztcbiAgICAgIGN1cnJlbnRTdGFnZSA9IHN0YWdlID8/IGN1cnJlbnRTdGFnZTtcbiAgICAgIHNjZW5lLnN0YXJ0U3RhZ2UoY3VycmVudFN0YWdlKTtcbiAgICB9LFxuICAgIHN0YXJ0QmxpdHooKSB7XG4gICAgICB1aS5jbG9zZVN0YWdlU2VsZWN0KCk7XG4gICAgICBjdXJyZW50TW9kZSA9ICdibGl0eic7XG4gICAgICBzY2VuZS5zdGFydEJsaXR6KCk7XG4gICAgfSxcbiAgICB0cmlnZ2VyVmFsaWRNb3ZlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLnRyaWdnZXJWYWxpZE1vdmUoKTtcbiAgICB9LFxuICAgIHRyaWdnZXJTdWdhclJ1c2goKSB7XG4gICAgICByZXR1cm4gc2NlbmUudHJpZ2dlclN1Z2FyUnVzaE5vdygpO1xuICAgIH0sXG4gIH07XG5cbiAgcmVnaXN0ZXJPZmZsaW5lU2VydmljZVdvcmtlcigpO1xufVxuXG5mdW5jdGlvbiByZWdpc3Rlck9mZmxpbmVTZXJ2aWNlV29ya2VyKCk6IHZvaWQge1xuICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgISgnc2VydmljZVdvcmtlcicgaW4gbmF2aWdhdG9yKSkgcmV0dXJuO1xuICBjb25zdCBwcm90byA9IHdpbmRvdy5sb2NhdGlvbj8ucHJvdG9jb2w7XG4gIGlmIChwcm90byAhPT0gJ2h0dHBzOicgJiYgcHJvdG8gIT09ICdodHRwOicpIHJldHVybjtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2xvYWQnLCAoKSA9PiB7XG4gICAgbmF2aWdhdG9yLnNlcnZpY2VXb3JrZXIucmVnaXN0ZXIoJy4vc3cuanMnLCB7IHNjb3BlOiAnLi8nIH0pLmNhdGNoKCgpID0+IHtcbiAgICAgIC8vIElnbm9yZSByZWdpc3RyYXRpb24gZmFpbHVyZXMgaW4gcmVzdHJpY3RlZCBwcmV2aWV3IHNhbmRib3hlc1xuICAgIH0pO1xuICB9KTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIENBTkRZX0NBVEFMT0csXG4gIENhbmR5Q29sb3IsXG4gIEZhaWxSZWFzb24sXG4gIEdhbWVNb2RlLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgSU5HUkVESUVOVF9BU1NFVCxcbiAgUFJJU01fQVNTRVQsXG4gIFNZUlVQX0FTU0VULFxuICBTcGVjaWFsVHlwZSxcbiAgU3RhZ2VDb25maWcsXG4gIFN0YWdlT2JqZWN0aXZlLFxuICBUaWxlRGF0YSxcbiAgVGlsZUtpbmQsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IENlbGxQb3MsIEdSSURfU0laRSwgTWF0Y2hCb2FyZCwgTWF0Y2hSZXNvbHV0aW9uLCBTcGVjaWFsVHJpZ2dlckVmZmVjdCB9IGZyb20gJy4uL2JvYXJkJztcbmltcG9ydCB7IEJMSVRaX0RVUkFUSU9OX1NFQ09ORFMsIEJMSVRaX1NUQUdFX0NPTkZJRywgZ2V0U3RhZ2VDb25maWcgfSBmcm9tICcuLi9zdGFnZXMnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5pbnRlcmZhY2UgQ2FuZHlWaXN1YWwge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNoYWRvdzogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBvdmVybGF5OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGNhZ2VPdmVybGF5OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJvbWJCYWRnZUdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBib21iVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGtpbmQ6IFRpbGVLaW5kO1xuICBjb2xvcjogQ2FuZHlDb2xvcjtcbiAgc3BlY2lhbDogU3BlY2lhbFR5cGU7XG4gIGNhZ2VkOiBib29sZWFuO1xuICBib21iVGltZXI6IG51bWJlcjtcbn1cblxuY29uc3QgQ09NQk9fQ0FMTE9VVFMgPSBbJ0NBU0NBREUnLCAnRE9VQkxFJywgJ1RSSVBMRScsICdTVVBFUicsICdNRUdBJ107XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJvYXJkID0gbmV3IE1hdGNoQm9hcmQoKTtcbiAgcHJpdmF0ZSB2aXN1YWxzID0gbmV3IE1hcDxudW1iZXIsIENhbmR5VmlzdWFsPigpO1xuICBwcml2YXRlIGF1ZGlvITogR2FtZUF1ZGlvO1xuICBwcml2YXRlIG9uU3RhdGVDaGFuZ2UhOiAoc25hcDogR2FtZVN0YXRlU25hcHNob3QsIHN0YWdlVGl0bGU6IHN0cmluZykgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblN0YWdlUmVzdWx0ITogKFxuICAgIHdvbjogYm9vbGVhbixcbiAgICBtb2RlOiBHYW1lTW9kZSxcbiAgICBzdGFnZTogbnVtYmVyLFxuICAgIHNjb3JlOiBudW1iZXIsXG4gICAgc3RhcnM6IG51bWJlclxuICApID0+IHZvaWQ7XG5cbiAgLy8gU3RhZ2UgJiBzY29yaW5nIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtb2RlOiBHYW1lTW9kZSA9ICdjYW1wYWlnbic7XG4gIHByaXZhdGUgc3RhZ2VDb25maWc6IFN0YWdlQ29uZmlnID0gZ2V0U3RhZ2VDb25maWcoMSk7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgYmxpdHpIaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIG1vdmVzTGVmdCA9IDIwO1xuICBwcml2YXRlIG1vdmVzVGFrZW4gPSAwO1xuICBwcml2YXRlIHRpbWVMZWZ0ID0gMDtcbiAgcHJpdmF0ZSBsYXN0RW1pdHRlZFNlY29uZCA9IC0xO1xuICBwcml2YXRlIHN1Z2FyUnVzaCA9IDA7XG4gIHByaXZhdGUgY29tYm8gPSAwO1xuICBwcml2YXRlIHdvbiA9IGZhbHNlO1xuICBwcml2YXRlIGZhaWxSZWFzb246IEZhaWxSZWFzb24gPSAnbm9uZSc7XG4gIHByaXZhdGUgc3RhcnNFYXJuZWQgPSAwO1xuICBwcml2YXRlIG9iamVjdGl2ZXM6IFN0YWdlT2JqZWN0aXZlW10gPSBbXTtcbiAgcHJpdmF0ZSBidXN5ID0gZmFsc2U7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc3lydXBDbGVhcmVkVGhpc1R1cm4gPSBmYWxzZTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnlcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJvYXJkRnJhbWUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYm9hcmRDZWxscyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmcm9zdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjaHV0ZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBib2FyZFJ1c2hHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNlbGVjdGlvbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoaW50R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4TGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNhbmR5TGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNwYXJrbGVFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgc2hhcmRFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgY29uZmV0dGlFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgdHJhaWxFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG5cbiAgcHJpdmF0ZSBib2FyZFggPSAwO1xuICBwcml2YXRlIGJvYXJkWSA9IDA7XG4gIHByaXZhdGUgYm9hcmRQeCA9IDQ4MDtcbiAgcHJpdmF0ZSBjZWxsU2l6ZSA9IDYwO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUgc2VsZWN0ZWRDZWxsOiBDZWxsUG9zIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0Q2VsbDogQ2VsbFBvcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjdXJzb3JDZWxsOiBDZWxsUG9zID0geyByb3c6IDMsIGNvbDogMyB9O1xuICBwcml2YXRlIHVzZUtleWJvYXJkQ3Vyc29yID0gZmFsc2U7XG5cbiAgLy8gVGltZXJzICYgaWRsZSBoaW50XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgaWRsZVNlY29uZHMgPSAwO1xuICBwcml2YXRlIGhpbnRQYWlyOiBbQ2VsbFBvcywgQ2VsbFBvc10gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUob3B0czoge1xuICAgIGF1ZGlvOiBHYW1lQXVkaW87XG4gICAgaGlnaFNjb3JlOiBudW1iZXI7XG4gICAgYmxpdHpIaWdoU2NvcmU6IG51bWJlcjtcbiAgICBvblN0YXRlQ2hhbmdlOiAoc25hcDogR2FtZVN0YXRlU25hcHNob3QsIHN0YWdlVGl0bGU6IHN0cmluZykgPT4gdm9pZDtcbiAgICBvblN0YWdlUmVzdWx0OiAoXG4gICAgICB3b246IGJvb2xlYW4sXG4gICAgICBtb2RlOiBHYW1lTW9kZSxcbiAgICAgIHN0YWdlOiBudW1iZXIsXG4gICAgICBzY29yZTogbnVtYmVyLFxuICAgICAgc3RhcnM6IG51bWJlclxuICAgICkgPT4gdm9pZDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBvcHRzLmF1ZGlvO1xuICAgIHRoaXMuaGlnaFNjb3JlID0gb3B0cy5oaWdoU2NvcmU7XG4gICAgdGhpcy5ibGl0ekhpZ2hTY29yZSA9IG9wdHMuYmxpdHpIaWdoU2NvcmU7XG4gICAgdGhpcy5vblN0YXRlQ2hhbmdlID0gb3B0cy5vblN0YXRlQ2hhbmdlO1xuICAgIHRoaXMub25TdGFnZVJlc3VsdCA9IG9wdHMub25TdGFnZVJlc3VsdDtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jSGlnaFNjb3JlcyhoaWdoU2NvcmU6IG51bWJlciwgYmxpdHpIaWdoU2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIGhpZ2hTY29yZSk7XG4gICAgdGhpcy5ibGl0ekhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuYmxpdHpIaWdoU2NvcmUsIGJsaXR6SGlnaFNjb3JlKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29uZmVjdGlvbl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvY29uZmVjdGlvbl9iZy5wbmcnKTtcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgQ0FORFlfQ0FUQUxPRykge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKGl0ZW0ua2V5LCBpdGVtLmFzc2V0UGF0aCk7XG4gICAgfVxuICAgIHRoaXMubG9hZC5pbWFnZShQUklTTV9BU1NFVC5rZXksIFBSSVNNX0FTU0VULmFzc2V0UGF0aCk7XG4gICAgdGhpcy5sb2FkLmltYWdlKElOR1JFRElFTlRfQVNTRVQua2V5LCBJTkdSRURJRU5UX0FTU0VULmFzc2V0UGF0aCk7XG4gICAgdGhpcy5sb2FkLmltYWdlKFNZUlVQX0FTU0VULmtleSwgU1lSVVBfQVNTRVQuYXNzZXRQYXRoKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBjbGVhbmx5XG4gICAgdGhpcy5idXN5ID0gZmFsc2U7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2VsbCA9IG51bGw7XG4gICAgdGhpcy5kcmFnU3RhcnRDZWxsID0gbnVsbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmhpbnRQYWlyID0gbnVsbDtcbiAgICB0aGlzLmlkbGVTZWNvbmRzID0gMDtcbiAgICB0aGlzLnZpc3VhbHMuY2xlYXIoKTtcblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NwYXJrbGVfZG90JykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgMTApO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNDIpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgMTYpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3NwYXJrbGVfZG90JywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3N0YXJfZmxha2UnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgxNiwgMCwgMjAsIDEyLCAxMiwgMTIpO1xuICAgICAgZy5maWxsVHJpYW5nbGUoMTYsIDMyLCAyMCwgMjAsIDEyLCAyMCk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgwLCAxNiwgMTIsIDEyLCAxMiwgMjApO1xuICAgICAgZy5maWxsVHJpYW5nbGUoMzIsIDE2LCAyMCwgMTIsIDIwLCAyMCk7XG4gICAgICBnLmZpbGxDaXJjbGUoMTYsIDE2LCA2KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzdGFyX2ZsYWtlJywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2dlbV9zaGFyZCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKDEyLCAxLCAyMSwgMTIsIDEyLCAyMyk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgxMiwgMSwgMywgMTIsIDEyLCAyMyk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMC45KTtcbiAgICAgIGcubGluZUJldHdlZW4oMTIsIDMsIDE4LCAxMik7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnZ2VtX3NoYXJkJywgMjQsIDI0KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2NvbmZldHRpX3JpYmJvbicpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KDIsIDUsIDIwLCAxMCwgNCk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnY29uZmV0dGlfcmliYm9uJywgMjQsIDIwKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjb25mZWN0aW9uX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIHRoaXMudHJhaWxFbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKDAsIDAsICdzcGFya2xlX2RvdCcsIHtcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIG1heFBhcnRpY2xlczogOTAsXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDIyMCwgbWF4OiAzODAgfSxcbiAgICAgIHNwZWVkOiB7IG1pbjogOCwgbWF4OiAzOCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNjIsIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuOSwgZW5kOiAwIH0sXG4gICAgICBibGVuZE1vZGU6ICdBREQnLFxuICAgIH0pO1xuICAgIHRoaXMudHJhaWxFbWl0dGVyLnNldERlcHRoKDI4KTtcblxuICAgIHRoaXMuc2hhcmRFbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKDAsIDAsICdnZW1fc2hhcmQnLCB7XG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgICBtYXhQYXJ0aWNsZXM6IDExMCxcbiAgICAgIGxpZmVzcGFuOiB7IG1pbjogMzYwLCBtYXg6IDY0MCB9LFxuICAgICAgc3BlZWQ6IHsgbWluOiA5NSwgbWF4OiAyODAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjg1LCBlbmQ6IDAuMSB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgcm90YXRlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgIGdyYXZpdHlZOiA0MjAsXG4gICAgfSk7XG4gICAgdGhpcy5zaGFyZEVtaXR0ZXIuc2V0RGVwdGgoMjkpO1xuXG4gICAgdGhpcy5zcGFya2xlRW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAnc3Rhcl9mbGFrZScsIHtcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIG1heFBhcnRpY2xlczogMTIwLFxuICAgICAgbGlmZXNwYW46IHsgbWluOiA0MjAsIG1heDogODIwIH0sXG4gICAgICBzcGVlZDogeyBtaW46IDcwLCBtYXg6IDI1MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuOCwgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMSwgZW5kOiAwIH0sXG4gICAgICByb3RhdGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgZ3Jhdml0eVk6IDIwMCxcbiAgICAgIGJsZW5kTW9kZTogJ0FERCcsXG4gICAgfSk7XG4gICAgdGhpcy5zcGFya2xlRW1pdHRlci5zZXREZXB0aCgzMCk7XG5cbiAgICB0aGlzLmNvbmZldHRpRW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAnY29uZmV0dGlfcmliYm9uJywge1xuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgICAgbWF4UGFydGljbGVzOiA5MCxcbiAgICAgIGxpZmVzcGFuOiB7IG1pbjogNjUwLCBtYXg6IDExNTAgfSxcbiAgICAgIHNwZWVkOiB7IG1pbjogMTMwLCBtYXg6IDMyMCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuOSwgZW5kOiAwLjI1IH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC45NSwgZW5kOiAwIH0sXG4gICAgICByb3RhdGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgZ3Jhdml0eVk6IDMxMCxcbiAgICB9KTtcbiAgICB0aGlzLmNvbmZldHRpRW1pdHRlci5zZXREZXB0aCgzMSk7XG5cbiAgICAvLyBCb2FyZCBncmFwaGljcyBsYXllcnNcbiAgICB0aGlzLmJvYXJkRnJhbWUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuYm9hcmRDZWxscyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5mcm9zdEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5jaHV0ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5oaW50R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnNlbGVjdGlvbkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5ib2FyZFJ1c2hHbG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmNhbmR5TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuZnhMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNSk7XG5cbiAgICAvLyBCdWlsZCBpbml0aWFsIGxpdmUgYmFja2dyb3VuZCBib2FyZCBmb3IgdGhlIFRpdGxlIHNjcmVlblxuICAgIHRoaXMubG9hZEJvYXJkKDEsICdjYW1wYWlnbicsICd0aXRsZScpO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHRoaXMuaGFuZGxlUG9pbnRlckRvd24ocG9pbnRlcikpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKHBvaW50ZXIpKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJVcCgpKTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB0aGlzLmhhbmRsZUtleURvd24oZXYpKTtcblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwVmlzdWFscyhkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW1haW5pbmcpO1xuICAgICAgdGhpcy5zdGVwVmlzdWFscyhkdCk7XG4gICAgICB0aGlzLnRpbWUudXBkYXRlKHRoaXMuZWxhcHNlZCAqIDEwMDAsIGR0ICogMTAwMCk7XG4gICAgICB0aGlzLnR3ZWVucy51cGRhdGUoKTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBWaXN1YWxzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICB0aGlzLmJnSW1hZ2UueCA9IHRoaXMuc2NhbGUud2lkdGggKiAwLjUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjI1KSAqIDEwO1xuICAgICAgdGhpcy5iZ0ltYWdlLnkgPSB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNSArIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDAuMikgKiA2O1xuICAgIH1cblxuICAgIC8vIFRpbWVkIEJsaXR6IGNvdW50ZG93biBjbG9ja1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMubW9kZSA9PT0gJ2JsaXR6JyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgIGlmICh0aGlzLnRpbWVMZWZ0ID4gMCkge1xuICAgICAgICB0aGlzLnRpbWVMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lTGVmdCAtIGR0KTtcbiAgICAgICAgY29uc3Qgd2hvbGVTZWMgPSBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCk7XG4gICAgICAgIGlmICh3aG9sZVNlYyAhPT0gdGhpcy5sYXN0RW1pdHRlZFNlY29uZCkge1xuICAgICAgICAgIHRoaXMubGFzdEVtaXR0ZWRTZWNvbmQgPSB3aG9sZVNlYztcbiAgICAgICAgICBpZiAod2hvbGVTZWMgPiAwICYmIHdob2xlU2VjIDw9IDUpIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXlCbGl0elRpY2soKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy50aW1lTGVmdCA8PSAwICYmICF0aGlzLmJ1c3kpIHtcbiAgICAgICAgICB0aGlzLmZpbmlzaEJsaXR6UnVuKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBzcGVjaWFsIGNhbmRpZXMsIGdvbGRlbiBjaGVycmllcywgYW5kIHVyZ2VudCBib21iIGJhZGdlc1xuICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMudmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHZpcy5raW5kID09PSAnaW5ncmVkaWVudCcpIHtcbiAgICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC4yKSAqIDIuNTtcbiAgICAgICAgdmlzLnNwcml0ZS55ID0gYm9iO1xuICAgICAgfSBlbHNlIGlmICh2aXMuc3BlY2lhbCA9PT0gJ3ByaXNtJykge1xuICAgICAgICB2aXMuc3ByaXRlLmFuZ2xlID0gKHRoaXMuZWxhcHNlZCAqIDM4KSAlIDM2MDtcbiAgICAgIH0gZWxzZSBpZiAodmlzLnNwZWNpYWwgPT09ICd3cmFwcGVkJykge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA2KSAqIDAuMDY7XG4gICAgICAgIHZpcy5vdmVybGF5LnNldFNjYWxlKHB1bHNlKTtcbiAgICAgIH0gZWxzZSBpZiAodmlzLnNwZWNpYWwgPT09ICdzdHJpcGVkX2gnIHx8IHZpcy5zcGVjaWFsID09PSAnc3RyaXBlZF92Jykge1xuICAgICAgICB2aXMub3ZlcmxheS5hbHBoYSA9IDAuNzIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA3KSAqIDAuMjQ7XG4gICAgICB9XG5cbiAgICAgIGlmICh2aXMuYm9tYlRpbWVyID4gMCkge1xuICAgICAgICBjb25zdCBzcGVlZCA9IHZpcy5ib21iVGltZXIgPD0gMyA/IDExIDogNC41O1xuICAgICAgICBjb25zdCBhbXAgPSB2aXMuYm9tYlRpbWVyIDw9IDMgPyAwLjE0IDogMC4wNTtcbiAgICAgICAgY29uc3QgcyA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiBzcGVlZCkgKiBhbXA7XG4gICAgICAgIHZpcy5ib21iVGV4dC5zZXRTY2FsZShzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQdWxzZSBleGl0IGNodXRlcyBnZW50bHkgd2hlbiBzdGFnZSBoYXMgZHJvcC1kb3duIGluZ3JlZGllbnRzXG4gICAgaWYgKHRoaXMuYm9hcmQuaGFzSW5ncmVkaWVudHMpIHtcbiAgICAgIHRoaXMuY2h1dGVHZnguYWxwaGEgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuNSk7XG4gICAgfVxuXG4gICAgLy8gSWRsZSBoaW50IHB1bHNlXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuYnVzeSkge1xuICAgICAgdGhpcy5pZGxlU2Vjb25kcyArPSBkdDtcbiAgICAgIGlmICh0aGlzLmlkbGVTZWNvbmRzID49IDQuNSAmJiAhdGhpcy5oaW50UGFpcikge1xuICAgICAgICB0aGlzLmhpbnRQYWlyID0gdGhpcy5ib2FyZC5maW5kSGludE1vdmUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZHJhd0hpbnQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5pZGxlU2Vjb25kcyA9IDA7XG4gICAgICBpZiAodGhpcy5oaW50UGFpcikge1xuICAgICAgICB0aGlzLmhpbnRQYWlyID0gbnVsbDtcbiAgICAgICAgdGhpcy5oaW50R2Z4LmNsZWFyKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTdGFnZShzdGFnZU51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmxvYWRCb2FyZChzdGFnZU51bSwgJ2NhbXBhaWduJywgJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0QmxpdHooKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmxvYWRCb2FyZCgwLCAnYmxpdHonLCAncGxheWluZycpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGF1c2VkKHA6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHA7XG4gICAgaWYgKHApIHtcbiAgICAgIHRoaXMudHdlZW5zLnBhdXNlQWxsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHdlZW5zLnJlc3VtZUFsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgY2VudGVyID0gdGhpcy5jZWxsVG9Xb3JsZCh0aGlzLmN1cnNvckNlbGwucm93LCB0aGlzLmN1cnNvckNlbGwuY29sKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIHN0YWdlOiB0aGlzLnN0YWdlQ29uZmlnLnN0YWdlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgYmxpdHpIaWdoU2NvcmU6IHRoaXMuYmxpdHpIaWdoU2NvcmUsXG4gICAgICBtb3Zlc0xlZnQ6IHRoaXMubW92ZXNMZWZ0LFxuICAgICAgdGltZUxlZnQ6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnRpbWVMZWZ0KSksXG4gICAgICBsaXZlczogdGhpcy5tb2RlID09PSAnYmxpdHonID8gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpKSA6IHRoaXMubW92ZXNMZWZ0LFxuICAgICAgc3VnYXJSdXNoOiB0aGlzLnN1Z2FyUnVzaCxcbiAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgd29uOiB0aGlzLndvbixcbiAgICAgIGZhaWxSZWFzb246IHRoaXMuZmFpbFJlYXNvbixcbiAgICAgIHN0YXJzRWFybmVkOiB0aGlzLnN0YXJzRWFybmVkLFxuICAgICAgYnVzeTogdGhpcy5idXN5LFxuICAgICAgb2JqZWN0aXZlczogdGhpcy5vYmplY3RpdmVzLm1hcCgobykgPT4gKHsgLi4ubyB9KSksXG4gICAgICBmcm9zdFJlbWFpbmluZzogdGhpcy5ib2FyZC5jb3VudEZyb3N0Q2VsbHMoKSxcbiAgICAgIGNhZ2VzUmVtYWluaW5nOiB0aGlzLmJvYXJkLmNvdW50Q2FnZWRDYW5kaWVzKCksXG4gICAgICBzeXJ1cENvdW50OiB0aGlzLmJvYXJkLmNvdW50U3lydXBUaWxlcygpLFxuICAgICAgbWluQm9tYlRpbWVyOiB0aGlzLmJvYXJkLmdldE1pbkJvbWJUaW1lcigpLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQoY2VudGVyLngpLCB5OiBNYXRoLnJvdW5kKGNlbnRlci55KSB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclZhbGlkTW92ZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3kpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBoaW50ID0gdGhpcy5ib2FyZC5maW5kSGludE1vdmUoKTtcbiAgICBpZiAoIWhpbnQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmF0dGVtcHRTd2FwKGhpbnRbMF0sIGhpbnRbMV0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTdWdhclJ1c2hOb3coKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5KSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5idXN5ID0gdHJ1ZTtcbiAgICB0aGlzLnN1Z2FyUnVzaCA9IDEwMDtcbiAgICB0aGlzLnRyaWdnZXJTdWdhclJ1c2goKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEJvYXJkKHN0YWdlTnVtOiBudW1iZXIsIG1vZGU6IEdhbWVNb2RlLCBuZXh0U2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnR3ZWVucy5yZXN1bWVBbGwoKTtcbiAgICB0aGlzLnR3ZWVucy5raWxsQWxsKCk7XG4gICAgdGhpcy5jbGVhckFsbFZpc3VhbHMoKTtcbiAgICB0aGlzLm1vZGUgPSBtb2RlO1xuICAgIHRoaXMuc3RhZ2VDb25maWcgPSBtb2RlID09PSAnYmxpdHonID8gQkxJVFpfU1RBR0VfQ09ORklHIDogZ2V0U3RhZ2VDb25maWcoc3RhZ2VOdW0pO1xuICAgIHRoaXMuc2NyZWVuID0gbmV4dFNjcmVlbjtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm1vdmVzTGVmdCA9IHRoaXMuc3RhZ2VDb25maWcubW92ZXM7XG4gICAgdGhpcy5tb3Zlc1Rha2VuID0gMDtcbiAgICB0aGlzLnRpbWVMZWZ0ID0gbW9kZSA9PT0gJ2JsaXR6JyA/IEJMSVRaX0RVUkFUSU9OX1NFQ09ORFMgOiAwO1xuICAgIHRoaXMubGFzdEVtaXR0ZWRTZWNvbmQgPSBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCk7XG4gICAgdGhpcy5zdWdhclJ1c2ggPSAwO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMud29uID0gZmFsc2U7XG4gICAgdGhpcy5mYWlsUmVhc29uID0gJ25vbmUnO1xuICAgIHRoaXMuc3RhcnNFYXJuZWQgPSAwO1xuICAgIHRoaXMuYnVzeSA9IGZhbHNlO1xuICAgIHRoaXMuc3lydXBDbGVhcmVkVGhpc1R1cm4gPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2VsbCA9IG51bGw7XG4gICAgdGhpcy5oaW50UGFpciA9IG51bGw7XG4gICAgdGhpcy5pZGxlU2Vjb25kcyA9IDA7XG4gICAgdGhpcy5vYmplY3RpdmVzID0gdGhpcy5zdGFnZUNvbmZpZy5vYmplY3RpdmVzLm1hcCgobykgPT4gKHtcbiAgICAgIGtpbmQ6IG8ua2luZCxcbiAgICAgIGNvbG9yOiBvLmNvbG9yLFxuICAgICAgdGFyZ2V0OiBvLnRhcmdldCxcbiAgICAgIGN1cnJlbnQ6IDAsXG4gICAgfSkpO1xuXG4gICAgdGhpcy5ib2FyZC5pbml0KHRoaXMuc3RhZ2VDb25maWcubnVtQ29sb3JzLCB0aGlzLnN0YWdlQ29uZmlnLnNldHVwKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlYnVpbGRBbGxDYW5keVZpc3VhbHMobmV4dFNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmRyYXdTZWxlY3Rpb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBbGxWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdmlzIG9mIHRoaXMudmlzdWFscy52YWx1ZXMoKSkge1xuICAgICAgdmlzLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMudmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuZnJvc3RHZng/LmNsZWFyKCk7XG4gICAgdGhpcy5jaHV0ZUdmeD8uY2xlYXIoKTtcbiAgICB0aGlzLnNlbGVjdGlvbkdmeD8uY2xlYXIoKTtcbiAgICB0aGlzLmhpbnRHZng/LmNsZWFyKCk7XG4gICAgdGhpcy5ib2FyZFJ1c2hHbG93Py5jbGVhcigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQWxsQ2FuZHlWaXN1YWxzKGFuaW1hdGVEcm9wOiBib29sZWFuKTogdm9pZCB7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5ib2FyZC5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAoIXRpbGUpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCB2aXMgPSB0aGlzLmNyZWF0ZUNhbmR5VmlzdWFsKHRpbGUpO1xuICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmNlbGxUb1dvcmxkKHIsIGMpO1xuICAgICAgICBpZiAoYW5pbWF0ZURyb3ApIHtcbiAgICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHRhcmdldC54LCB0YXJnZXQueSAtIHRoaXMuY2VsbFNpemUgKiAyLjUpO1xuICAgICAgICAgIHZpcy5jb250YWluZXIuc2V0U2NhbGUoMC41KTtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgICAgIHk6IHRhcmdldC55LFxuICAgICAgICAgICAgc2NhbGVYOiAxLFxuICAgICAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICAgICAgZHVyYXRpb246IDI4MCArIHIgKiAyNiArIGMgKiAxNCxcbiAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24odGFyZ2V0LngsIHRhcmdldC55KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0VGV4dHVyZUtleUZvclRpbGUodGlsZTogVGlsZURhdGEpOiBzdHJpbmcge1xuICAgIGlmICh0aWxlLmtpbmQgPT09ICdpbmdyZWRpZW50JykgcmV0dXJuIElOR1JFRElFTlRfQVNTRVQua2V5O1xuICAgIGlmICh0aWxlLmtpbmQgPT09ICdzeXJ1cCcpIHJldHVybiBTWVJVUF9BU1NFVC5rZXk7XG4gICAgaWYgKHRpbGUuc3BlY2lhbCA9PT0gJ3ByaXNtJykgcmV0dXJuIFBSSVNNX0FTU0VULmtleTtcbiAgICByZXR1cm4gQ0FORFlfQ0FUQUxPR1t0aWxlLmNvbG9yXS5rZXk7XG4gIH1cblxuICBwcml2YXRlIGdldFNwcml0ZVNjYWxlRm9yS2luZChraW5kOiBUaWxlS2luZCk6IG51bWJlciB7XG4gICAgaWYgKGtpbmQgPT09ICdzeXJ1cCcpIHJldHVybiAodGhpcy5jZWxsU2l6ZSAqIDAuOSkgLyAyNTY7XG4gICAgaWYgKGtpbmQgPT09ICdpbmdyZWRpZW50JykgcmV0dXJuICh0aGlzLmNlbGxTaXplICogMC44OCkgLyAyNTY7XG4gICAgcmV0dXJuICh0aGlzLmNlbGxTaXplICogMC44NCkgLyAyNTY7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNhbmR5VmlzdWFsKHRpbGU6IFRpbGVEYXRhKTogQ2FuZHlWaXN1YWwge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5lbGxpcHNlKFxuICAgICAgMCxcbiAgICAgIHRoaXMuY2VsbFNpemUgKiAwLjM0LFxuICAgICAgdGhpcy5jZWxsU2l6ZSAqIDAuNjIsXG4gICAgICB0aGlzLmNlbGxTaXplICogMC4yLFxuICAgICAgMHgxNjA2MmMsXG4gICAgICB0aWxlLmtpbmQgPT09ICdzeXJ1cCcgPyAwLjIgOiAwLjM2XG4gICAgKTtcbiAgICBjb25zdCB0ZXhLZXkgPSB0aGlzLmdldFRleHR1cmVLZXlGb3JUaWxlKHRpbGUpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRleEtleSk7XG4gICAgc3ByaXRlLnNldFNjYWxlKHRoaXMuZ2V0U3ByaXRlU2NhbGVGb3JLaW5kKHRpbGUua2luZCkpO1xuXG4gICAgY29uc3Qgb3ZlcmxheSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgY2FnZU92ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGJvbWJCYWRnZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZm9udFNpemUgPSBNYXRoLm1heCgxMywgTWF0aC5yb3VuZCh0aGlzLmNlbGxTaXplICogMC4zMSkpO1xuICAgIGNvbnN0IGJvbWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMuY2VsbFNpemUgKiAwLjI0LCB0aGlzLmNlbGxTaXplICogMC4yNCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplfXB4YCxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJjMDUxOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtzaGFkb3csIHNwcml0ZSwgb3ZlcmxheSwgY2FnZU92ZXJsYXksIGJvbWJCYWRnZUdmeCwgYm9tYlRleHRdKTtcbiAgICB0aGlzLmNhbmR5TGF5ZXIuYWRkKGNvbnRhaW5lcik7XG5cbiAgICBjb25zdCB2aXM6IENhbmR5VmlzdWFsID0ge1xuICAgICAgY29udGFpbmVyLFxuICAgICAgc2hhZG93LFxuICAgICAgc3ByaXRlLFxuICAgICAgb3ZlcmxheSxcbiAgICAgIGNhZ2VPdmVybGF5LFxuICAgICAgYm9tYkJhZGdlR2Z4LFxuICAgICAgYm9tYlRleHQsXG4gICAgICBraW5kOiB0aWxlLmtpbmQsXG4gICAgICBjb2xvcjogdGlsZS5jb2xvcixcbiAgICAgIHNwZWNpYWw6IHRpbGUuc3BlY2lhbCxcbiAgICAgIGNhZ2VkOiB0aWxlLmNhZ2VkLFxuICAgICAgYm9tYlRpbWVyOiB0aWxlLmJvbWJUaW1lcixcbiAgICB9O1xuXG4gICAgdGhpcy5yZWZyZXNoQ2FuZHlPdmVybGF5cyh2aXMpO1xuICAgIHRoaXMudmlzdWFscy5zZXQodGlsZS5pZCwgdmlzKTtcbiAgICByZXR1cm4gdmlzO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoQ2FuZHlPdmVybGF5cyh2aXM6IENhbmR5VmlzdWFsKTogdm9pZCB7XG4gICAgdGhpcy5kcmF3U3BlY2lhbE92ZXJsYXkodmlzLm92ZXJsYXksIHZpcy5zcGVjaWFsLCB2aXMuY29sb3IpO1xuICAgIHRoaXMuZHJhd0NhZ2VPdmVybGF5KHZpcy5jYWdlT3ZlcmxheSwgdmlzLmNhZ2VkKTtcbiAgICB0aGlzLmRyYXdCb21iQmFkZ2UodmlzLmJvbWJCYWRnZUdmeCwgdmlzLmJvbWJUZXh0LCB2aXMuYm9tYlRpbWVyKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NwZWNpYWxPdmVybGF5KGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgc3BlY2lhbDogU3BlY2lhbFR5cGUsIGNvbG9yOiBDYW5keUNvbG9yKTogdm9pZCB7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmIChzcGVjaWFsID09PSAnbm9uZScpIHJldHVybjtcbiAgICBjb25zdCByID0gdGhpcy5jZWxsU2l6ZSAqIDAuNDtcbiAgICBpZiAoc3BlY2lhbCA9PT0gJ3N0cmlwZWRfaCcpIHtcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDMsIHRoaXMuY2VsbFNpemUgKiAwLjA4NSksIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgIGcubGluZUJldHdlZW4oLXIgKiAwLjg1LCAtciAqIDAuMjYsIHIgKiAwLjg1LCAtciAqIDAuMjYpO1xuICAgICAgZy5saW5lQmV0d2VlbigtciAqIDAuODUsIHIgKiAwLjI2LCByICogMC44NSwgciAqIDAuMjYpO1xuICAgICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMS41LCB0aGlzLmNlbGxTaXplICogMC4wNCksIENBTkRZX0NBVEFMT0dbY29sb3JdLmhleCwgMC45KTtcbiAgICAgIGcubGluZUJldHdlZW4oLXIgKiAwLjc4LCAwLCByICogMC43OCwgMCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgtciAqIDEuMDUsIDAsIC1yICogMC43NSwgLXIgKiAwLjIyLCAtciAqIDAuNzUsIHIgKiAwLjIyKTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKHIgKiAxLjA1LCAwLCByICogMC43NSwgLXIgKiAwLjIyLCByICogMC43NSwgciAqIDAuMjIpO1xuICAgIH0gZWxzZSBpZiAoc3BlY2lhbCA9PT0gJ3N0cmlwZWRfdicpIHtcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDMsIHRoaXMuY2VsbFNpemUgKiAwLjA4NSksIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgIGcubGluZUJldHdlZW4oLXIgKiAwLjI2LCAtciAqIDAuODUsIC1yICogMC4yNiwgciAqIDAuODUpO1xuICAgICAgZy5saW5lQmV0d2VlbihyICogMC4yNiwgLXIgKiAwLjg1LCByICogMC4yNiwgciAqIDAuODUpO1xuICAgICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMS41LCB0aGlzLmNlbGxTaXplICogMC4wNCksIENBTkRZX0NBVEFMT0dbY29sb3JdLmhleCwgMC45KTtcbiAgICAgIGcubGluZUJldHdlZW4oMCwgLXIgKiAwLjc4LCAwLCByICogMC43OCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgwLCAtciAqIDEuMDUsIC1yICogMC4yMiwgLXIgKiAwLjc1LCByICogMC4yMiwgLXIgKiAwLjc1KTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKDAsIHIgKiAxLjA1LCAtciAqIDAuMjIsIHIgKiAwLjc1LCByICogMC4yMiwgciAqIDAuNzUpO1xuICAgIH0gZWxzZSBpZiAoc3BlY2lhbCA9PT0gJ3dyYXBwZWQnKSB7XG4gICAgICBnLmxpbmVTdHlsZShNYXRoLm1heCgzLCB0aGlzLmNlbGxTaXplICogMC4wNzUpLCAweGZmZjU5ZCwgMC45NSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1yICogMC45OCwgLXIgKiAwLjk4LCByICogMS45NiwgciAqIDEuOTYsIHIgKiAwLjM1KTtcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDIsIHRoaXMuY2VsbFNpemUgKiAwLjA0NSksIDB4ZmZmZmZmLCAwLjg1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHIgKiAwLjYyKTtcbiAgICB9IGVsc2UgaWYgKHNwZWNpYWwgPT09ICdwcmlzbScpIHtcbiAgICAgIGcubGluZVN0eWxlKE1hdGgubWF4KDIsIHRoaXMuY2VsbFNpemUgKiAwLjA1NSksIDB4ZmZmZmZmLCAwLjgpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgciAqIDEuMDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhZ2VPdmVybGF5KGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgY2FnZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKCFjYWdlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGhhbGYgPSB0aGlzLmNlbGxTaXplICogMC40NDtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMiwgdGhpcy5jZWxsU2l6ZSAqIDAuMDU1KTtcblxuICAgIC8vIFRyYW5zbHVjZW50IHNwdW4tc3VnYXIgZ2xhemUgZnJhbWVcbiAgICBnLmZpbGxTdHlsZSgweGZmZjVkNiwgMC4xNik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLWhhbGYsIC1oYWxmLCBoYWxmICogMiwgaGFsZiAqIDIsIDEwKTtcblxuICAgIC8vIENyaXNzLWNyb3NzIGNhcmFtZWxpemVkIHN1Z2FyIGxhdHRpY2UgYmFyc1xuICAgIGcubGluZVN0eWxlKHcgKyAxLjUsIDB4OGE0YjE0LCAwLjY1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKC1oYWxmICogMC44MiwgLWhhbGYgKiAwLjMyLCBoYWxmICogMC4zMiwgaGFsZiAqIDAuODIpO1xuICAgIGcubGluZUJldHdlZW4oLWhhbGYgKiAwLjMyLCAtaGFsZiAqIDAuODIsIGhhbGYgKiAwLjgyLCBoYWxmICogMC4zMik7XG4gICAgZy5saW5lQmV0d2VlbihoYWxmICogMC44MiwgLWhhbGYgKiAwLjMyLCAtaGFsZiAqIDAuMzIsIGhhbGYgKiAwLjgyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGhhbGYgKiAwLjMyLCAtaGFsZiAqIDAuODIsIC1oYWxmICogMC44MiwgaGFsZiAqIDAuMzIpO1xuXG4gICAgZy5saW5lU3R5bGUodywgMHhmZmYwYzIsIDAuOTIpO1xuICAgIGcubGluZUJldHdlZW4oLWhhbGYgKiAwLjgyLCAtaGFsZiAqIDAuMzIsIGhhbGYgKiAwLjMyLCBoYWxmICogMC44Mik7XG4gICAgZy5saW5lQmV0d2VlbigtaGFsZiAqIDAuMzIsIC1oYWxmICogMC44MiwgaGFsZiAqIDAuODIsIGhhbGYgKiAwLjMyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGhhbGYgKiAwLjgyLCAtaGFsZiAqIDAuMzIsIC1oYWxmICogMC4zMiwgaGFsZiAqIDAuODIpO1xuICAgIGcubGluZUJldHdlZW4oaGFsZiAqIDAuMzIsIC1oYWxmICogMC44MiwgLWhhbGYgKiAwLjgyLCBoYWxmICogMC4zMik7XG5cbiAgICAvLyBHbG9zc3kgc3B1bi1zdWdhciBib3JkZXIgcmltXG4gICAgZy5saW5lU3R5bGUoTWF0aC5tYXgoMi41LCB0aGlzLmNlbGxTaXplICogMC4wNiksIDB4ZmZlNDllLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1oYWxmLCAtaGFsZiwgaGFsZiAqIDIsIGhhbGYgKiAyLCAxMCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCb21iQmFkZ2UoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHR4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQsXG4gICAgdGltZXI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKHRpbWVyIDw9IDApIHtcbiAgICAgIHR4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgdXJnZW50ID0gdGltZXIgPD0gMztcbiAgICBjb25zdCBieCA9IHRoaXMuY2VsbFNpemUgKiAwLjIyO1xuICAgIGNvbnN0IGJ5ID0gdGhpcy5jZWxsU2l6ZSAqIDAuMjI7XG4gICAgY29uc3QgYnIgPSBNYXRoLm1heCgxMCwgdGhpcy5jZWxsU2l6ZSAqIDAuMjMpO1xuXG4gICAgLy8gR2xvd2luZyBmdXNlIHNwYXJrIGF0IHRvcC1yaWdodCBvZiBjYW5keVxuICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmQ0NDcsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4oMCwgLXRoaXMuY2VsbFNpemUgKiAwLjM0LCB0aGlzLmNlbGxTaXplICogMC4xNCwgLXRoaXMuY2VsbFNpemUgKiAwLjQ0KTtcbiAgICBnLmZpbGxTdHlsZSh1cmdlbnQgPyAweGZmM2I1YyA6IDB4ZmZmM2E4LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUodGhpcy5jZWxsU2l6ZSAqIDAuMTYsIC10aGlzLmNlbGxTaXplICogMC40NSwgTWF0aC5tYXgoMywgdGhpcy5jZWxsU2l6ZSAqIDAuMDY1KSk7XG5cbiAgICAvLyBIaWdoLWNvbnRyYXN0IGNvdW50ZG93biBiYWRnZSBwaWxsXG4gICAgZy5maWxsU3R5bGUodXJnZW50ID8gMHhkOTA0MjkgOiAweDI2MDgzYiwgMC45NSk7XG4gICAgZy5maWxsQ2lyY2xlKGJ4LCBieSwgYnIpO1xuICAgIGcubGluZVN0eWxlKDIuNSwgdXJnZW50ID8gMHhmZmVhNzAgOiAweGZmNmI4YiwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoYngsIGJ5LCBicik7XG5cbiAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDEyLCBNYXRoLnJvdW5kKHRoaXMuY2VsbFNpemUgKiAwLjMpKTtcbiAgICB0eHQuc2V0Rm9udFNpemUoZm9udFNpemUpO1xuICAgIHR4dC5zZXRQb3NpdGlvbihieCwgYnkpO1xuICAgIHR4dC5zZXRDb2xvcih1cmdlbnQgPyAnI2ZmZjU5ZCcgOiAnI2ZmZmZmZicpO1xuICAgIHR4dC5zZXRUZXh0KFN0cmluZyh0aW1lcikpO1xuICAgIHR4dC5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnJvc3RMYXllcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZnJvc3RHZngpIHJldHVybjtcbiAgICB0aGlzLmZyb3N0R2Z4LmNsZWFyKCk7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfU0laRTsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICAgIGNvbnN0IGxheWVycyA9IHRoaXMuYm9hcmQuZnJvc3RHcmlkW3JdPy5bY10gPz8gMDtcbiAgICAgICAgaWYgKGxheWVycyA8PSAwKSBjb250aW51ZTtcblxuICAgICAgICBjb25zdCB4ID0gdGhpcy5ib2FyZFggKyBjICogdGhpcy5jZWxsU2l6ZTtcbiAgICAgICAgY29uc3QgeSA9IHRoaXMuYm9hcmRZICsgciAqIHRoaXMuY2VsbFNpemU7XG4gICAgICAgIGNvbnN0IHMgPSB0aGlzLmNlbGxTaXplO1xuXG4gICAgICAgIGlmIChsYXllcnMgPj0gMikge1xuICAgICAgICAgIC8vIFRoaWNrIDItbGF5ZXIgY3J5c3RhbGxpbmUgZnJvc3QgYmxvY2tcbiAgICAgICAgICB0aGlzLmZyb3N0R2Z4LmZpbGxTdHlsZSgweGM0ZjdmZiwgMC42Mik7XG4gICAgICAgICAgdGhpcy5mcm9zdEdmeC5maWxsUm91bmRlZFJlY3QoeCArIDIsIHkgKyAyLCBzIC0gNCwgcyAtIDQsIDEwKTtcbiAgICAgICAgICAvLyBHbG9zc3kgZGlhZ29uYWwgZnJvc3QgZmFjZXRcbiAgICAgICAgICB0aGlzLmZyb3N0R2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC4zNSk7XG4gICAgICAgICAgdGhpcy5mcm9zdEdmeC5maWxsVHJpYW5nbGUoeCArIDUsIHkgKyA1LCB4ICsgcyAqIDAuNjgsIHkgKyA1LCB4ICsgNSwgeSArIHMgKiAwLjY4KTtcbiAgICAgICAgICAvLyBDcmlzcCBpY3kgcmltXG4gICAgICAgICAgdGhpcy5mcm9zdEdmeC5saW5lU3R5bGUoMywgMHhmMGZmZmYsIDAuOTUpO1xuICAgICAgICAgIHRoaXMuZnJvc3RHZnguc3Ryb2tlUm91bmRlZFJlY3QoeCArIDMsIHkgKyAzLCBzIC0gNiwgcyAtIDYsIDkpO1xuICAgICAgICAgIC8vIElubmVyIGNyeXN0YWwgYmV2ZWxcbiAgICAgICAgICB0aGlzLmZyb3N0R2Z4LmxpbmVTdHlsZSgxLjUsIDB4NWNlMWZmLCAwLjg1KTtcbiAgICAgICAgICB0aGlzLmZyb3N0R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHggKyA3LCB5ICsgNywgcyAtIDE0LCBzIC0gMTQsIDYpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIDEtbGF5ZXIgY3JhY2tlZCBmcm9zdCBnbGF6ZVxuICAgICAgICAgIHRoaXMuZnJvc3RHZnguZmlsbFN0eWxlKDB4OGJlZWZmLCAwLjM0KTtcbiAgICAgICAgICB0aGlzLmZyb3N0R2Z4LmZpbGxSb3VuZGVkUmVjdCh4ICsgMiwgeSArIDIsIHMgLSA0LCBzIC0gNCwgMTApO1xuICAgICAgICAgIHRoaXMuZnJvc3RHZngubGluZVN0eWxlKDIsIDB4ZDRmYmZmLCAwLjc4KTtcbiAgICAgICAgICB0aGlzLmZyb3N0R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHggKyAzLCB5ICsgMywgcyAtIDYsIHMgLSA2LCA5KTtcbiAgICAgICAgICAvLyBWaXNpYmxlIGZyb3N0IGNyYWNrIGxpbmVzXG4gICAgICAgICAgdGhpcy5mcm9zdEdmeC5saW5lU3R5bGUoMS44LCAweGZmZmZmZiwgMC44Mik7XG4gICAgICAgICAgdGhpcy5mcm9zdEdmeC5saW5lQmV0d2Vlbih4ICsgcyAqIDAuMiwgeSArIHMgKiAwLjIyLCB4ICsgcyAqIDAuNTIsIHkgKyBzICogMC40OCk7XG4gICAgICAgICAgdGhpcy5mcm9zdEdmeC5saW5lQmV0d2Vlbih4ICsgcyAqIDAuNTIsIHkgKyBzICogMC40OCwgeCArIHMgKiAwLjgsIHkgKyBzICogMC4zNSk7XG4gICAgICAgICAgdGhpcy5mcm9zdEdmeC5saW5lQmV0d2Vlbih4ICsgcyAqIDAuNTIsIHkgKyBzICogMC40OCwgeCArIHMgKiAwLjQyLCB5ICsgcyAqIDAuODIpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RXhpdENodXRlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2h1dGVHZngpIHJldHVybjtcbiAgICB0aGlzLmNodXRlR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmJvYXJkLmhhc0luZ3JlZGllbnRzKSByZXR1cm47XG5cbiAgICBjb25zdCBib3R0b21ZID0gdGhpcy5ib2FyZFkgKyB0aGlzLmJvYXJkUHg7XG4gICAgY29uc3QgYXJyb3dXID0gTWF0aC5tYXgoOCwgdGhpcy5jZWxsU2l6ZSAqIDAuMjIpO1xuICAgIGNvbnN0IGFycm93SCA9IE1hdGgubWF4KDcsIHRoaXMuY2VsbFNpemUgKiAwLjE1KTtcblxuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5ib2FyZFggKyAoYyArIDAuNSkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgLy8gR2xvd2luZyBnb2xkZW4gY2h1dGUgZ2xvdyBiYXIgYXQgYm90dG9tIG9mIGNlbGxcbiAgICAgIHRoaXMuY2h1dGVHZnguZmlsbFN0eWxlKDB4ZmZkNDQ3LCAwLjMyKTtcbiAgICAgIHRoaXMuY2h1dGVHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICB0aGlzLmJvYXJkWCArIGMgKiB0aGlzLmNlbGxTaXplICsgNixcbiAgICAgICAgYm90dG9tWSAtIDYsXG4gICAgICAgIHRoaXMuY2VsbFNpemUgLSAxMixcbiAgICAgICAgNixcbiAgICAgICAgM1xuICAgICAgKTtcbiAgICAgIC8vIERvd253YXJkIGNoZXZyb24gYXJyb3cgYmVsb3cgYm90dG9tIHJpbVxuICAgICAgdGhpcy5jaHV0ZUdmeC5maWxsU3R5bGUoMHhmZmVhNzAsIDAuOTUpO1xuICAgICAgdGhpcy5jaHV0ZUdmeC5maWxsVHJpYW5nbGUoY3ggLSBhcnJvd1csIGJvdHRvbVkgKyAxLCBjeCArIGFycm93VywgYm90dG9tWSArIDEsIGN4LCBib3R0b21ZICsgYXJyb3dIICsgMik7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxheW91dFNjZW5lKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UpIHJldHVybjtcblxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCgod2lkdGggKyAzMikgLyAyMDQ4LCAoaGVpZ2h0ICsgMzIpIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KTtcblxuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoZWlnaHQgPiB3aWR0aCAqIDEuMDU7XG4gICAgY29uc3QgaXNDb21wYWN0TGFuZHNjYXBlID0gIWlzUG9ydHJhaXQgJiYgaGVpZ2h0IDw9IDQ4MDtcblxuICAgIGxldCBhdmFpbFggPSAxNjtcbiAgICBsZXQgYXZhaWxZID0gMTY7XG4gICAgbGV0IGF2YWlsVyA9IHdpZHRoIC0gMzI7XG4gICAgbGV0IGF2YWlsSCA9IGhlaWdodCAtIDMyO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBhdmFpbFggPSAyMDtcbiAgICAgIGF2YWlsWSA9IDIwO1xuICAgICAgYXZhaWxXID0gd2lkdGggLSA0MDtcbiAgICAgIGF2YWlsSCA9IGhlaWdodCAtIDQwO1xuICAgIH0gZWxzZSBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgY29uc3QgdG9wUmVzZXJ2ZSA9IE1hdGgubWluKDIxMiwgTWF0aC5tYXgoMTY2LCBoZWlnaHQgKiAwLjI0KSk7XG4gICAgICBhdmFpbFggPSAxMjtcbiAgICAgIGF2YWlsWSA9IHRvcFJlc2VydmU7XG4gICAgICBhdmFpbFcgPSB3aWR0aCAtIDI0O1xuICAgICAgYXZhaWxIID0gaGVpZ2h0IC0gdG9wUmVzZXJ2ZSAtIDE2O1xuICAgIH0gZWxzZSBpZiAoaXNDb21wYWN0TGFuZHNjYXBlKSB7XG4gICAgICBjb25zdCBsZWZ0UmVzZXJ2ZSA9IE1hdGgubWluKDI1NSwgTWF0aC5tYXgoMjAwLCB3aWR0aCAqIDAuMjkpKTtcbiAgICAgIGF2YWlsWCA9IGxlZnRSZXNlcnZlICsgODtcbiAgICAgIGF2YWlsWSA9IDEwO1xuICAgICAgYXZhaWxXID0gd2lkdGggLSBsZWZ0UmVzZXJ2ZSAtIDIwO1xuICAgICAgYXZhaWxIID0gaGVpZ2h0IC0gMjA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGxlZnRSZXNlcnZlID0gTWF0aC5taW4oMzEwLCBNYXRoLm1heCgyMzAsIHdpZHRoICogMC4yNikpO1xuICAgICAgYXZhaWxYID0gbGVmdFJlc2VydmUgKyAxNDtcbiAgICAgIGF2YWlsWSA9IDIwO1xuICAgICAgYXZhaWxXID0gd2lkdGggLSBsZWZ0UmVzZXJ2ZSAtIDMyO1xuICAgICAgYXZhaWxIID0gaGVpZ2h0IC0gNDA7XG4gICAgfVxuXG4gICAgY29uc3QgbWF4Qm9hcmQgPSBNYXRoLm1heCgyMjAsIE1hdGgubWluKGF2YWlsVywgYXZhaWxILCA2NDApKTtcbiAgICB0aGlzLmNlbGxTaXplID0gTWF0aC5mbG9vcihtYXhCb2FyZCAvIEdSSURfU0laRSk7XG4gICAgdGhpcy5ib2FyZFB4ID0gdGhpcy5jZWxsU2l6ZSAqIEdSSURfU0laRTtcbiAgICB0aGlzLmJvYXJkWCA9IE1hdGgucm91bmQoYXZhaWxYICsgKGF2YWlsVyAtIHRoaXMuYm9hcmRQeCkgKiAwLjUpO1xuICAgIHRoaXMuYm9hcmRZID0gTWF0aC5yb3VuZChhdmFpbFkgKyAoYXZhaWxIIC0gdGhpcy5ib2FyZFB4KSAqIDAuNSk7XG5cbiAgICB0aGlzLmRyYXdCb2FyZEJhY2tkcm9wKCk7XG4gICAgdGhpcy5kcmF3RnJvc3RMYXllcigpO1xuICAgIHRoaXMuZHJhd0V4aXRDaHV0ZXMoKTtcbiAgICB0aGlzLnJlcG9zaXRpb25BbGxDYW5kaWVzKCk7XG4gICAgdGhpcy5kcmF3U2VsZWN0aW9uKCk7XG4gICAgdGhpcy5kcmF3SGludCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qm9hcmRCYWNrZHJvcCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWQgPSBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCh0aGlzLmNlbGxTaXplICogMC4xOCkpO1xuICAgIHRoaXMuYm9hcmRGcmFtZS5jbGVhcigpO1xuICAgIHRoaXMuYm9hcmRGcmFtZS5maWxsU3R5bGUoMHgxNjA4MjksIDAuNDQpO1xuICAgIHRoaXMuYm9hcmRGcmFtZS5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmJvYXJkWCAtIHBhZCAtIDIsXG4gICAgICB0aGlzLmJvYXJkWSAtIHBhZCArIDUsXG4gICAgICB0aGlzLmJvYXJkUHggKyBwYWQgKiAyICsgNCxcbiAgICAgIHRoaXMuYm9hcmRQeCArIHBhZCAqIDIgKyA0LFxuICAgICAgMjJcbiAgICApO1xuICAgIHRoaXMuYm9hcmRGcmFtZS5maWxsU3R5bGUoMHgyODEzNDQsIDAuODgpO1xuICAgIHRoaXMuYm9hcmRGcmFtZS5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmJvYXJkWCAtIHBhZCxcbiAgICAgIHRoaXMuYm9hcmRZIC0gcGFkLFxuICAgICAgdGhpcy5ib2FyZFB4ICsgcGFkICogMixcbiAgICAgIHRoaXMuYm9hcmRQeCArIHBhZCAqIDIsXG4gICAgICAyMFxuICAgICk7XG4gICAgdGhpcy5ib2FyZEZyYW1lLmxpbmVTdHlsZSgyLjUsIDB4ZjVkMGVhLCAwLjU1KTtcbiAgICB0aGlzLmJvYXJkRnJhbWUuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmJvYXJkWCAtIHBhZCxcbiAgICAgIHRoaXMuYm9hcmRZIC0gcGFkLFxuICAgICAgdGhpcy5ib2FyZFB4ICsgcGFkICogMixcbiAgICAgIHRoaXMuYm9hcmRQeCArIHBhZCAqIDIsXG4gICAgICAyMFxuICAgICk7XG5cbiAgICB0aGlzLmJvYXJkQ2VsbHMuY2xlYXIoKTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfU0laRTsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICAgIGNvbnN0IHggPSB0aGlzLmJvYXJkWCArIGMgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICBjb25zdCB5ID0gdGhpcy5ib2FyZFkgKyByICogdGhpcy5jZWxsU2l6ZTtcbiAgICAgICAgY29uc3QgZXZlbiA9IChyICsgYykgJSAyID09PSAwO1xuICAgICAgICB0aGlzLmJvYXJkQ2VsbHMuZmlsbFN0eWxlKGV2ZW4gPyAweDNmMWU2YiA6IDB4MzExNTU3LCBldmVuID8gMC42NSA6IDAuNzQpO1xuICAgICAgICB0aGlzLmJvYXJkQ2VsbHMuZmlsbFJvdW5kZWRSZWN0KHggKyAyLCB5ICsgMiwgdGhpcy5jZWxsU2l6ZSAtIDQsIHRoaXMuY2VsbFNpemUgLSA0LCA5KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlcG9zaXRpb25BbGxDYW5kaWVzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuYm9hcmQuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKCF0aWxlKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgdmlzID0gdGhpcy52aXN1YWxzLmdldCh0aWxlLmlkKTtcbiAgICAgICAgaWYgKCF2aXMpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb1dvcmxkKHIsIGMpO1xuICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0U2NhbGUodGhpcy5nZXRTcHJpdGVTY2FsZUZvcktpbmQodGlsZS5raW5kKSk7XG4gICAgICAgIHZpcy5zaGFkb3cuc2V0UG9zaXRpb24oMCwgdGhpcy5jZWxsU2l6ZSAqIDAuMzQpO1xuICAgICAgICB2aXMuc2hhZG93LnNldFNpemUodGhpcy5jZWxsU2l6ZSAqIDAuNjIsIHRoaXMuY2VsbFNpemUgKiAwLjIpO1xuICAgICAgICB0aGlzLnJlZnJlc2hDYW5keU92ZXJsYXlzKHZpcyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjZWxsVG9Xb3JsZChyb3c6IG51bWJlciwgY29sOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmJvYXJkWCArIChjb2wgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSxcbiAgICAgIHk6IHRoaXMuYm9hcmRZICsgKHJvdyArIDAuNSkgKiB0aGlzLmNlbGxTaXplLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHdvcmxkVG9DZWxsKHg6IG51bWJlciwgeTogbnVtYmVyKTogQ2VsbFBvcyB8IG51bGwge1xuICAgIGNvbnN0IGNvbCA9IE1hdGguZmxvb3IoKHggLSB0aGlzLmJvYXJkWCkgLyB0aGlzLmNlbGxTaXplKTtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKCh5IC0gdGhpcy5ib2FyZFkpIC8gdGhpcy5jZWxsU2l6ZSk7XG4gICAgaWYgKCF0aGlzLmJvYXJkLmluQm91bmRzKHJvdywgY29sKSkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgcm93LCBjb2wgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NlbGVjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGlvbkdmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy51c2VLZXlib2FyZEN1cnNvcikge1xuICAgICAgY29uc3QgY3ggPSB0aGlzLmJvYXJkWCArIHRoaXMuY3Vyc29yQ2VsbC5jb2wgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLmJvYXJkWSArIHRoaXMuY3Vyc29yQ2VsbC5yb3cgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgdGhpcy5zZWxlY3Rpb25HZngubGluZVN0eWxlKDMsIDB4NDhmMGZmLCAwLjg1KTtcbiAgICAgIHRoaXMuc2VsZWN0aW9uR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGN4ICsgMywgY3kgKyAzLCB0aGlzLmNlbGxTaXplIC0gNiwgdGhpcy5jZWxsU2l6ZSAtIDYsIDExKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZENlbGwpIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5ib2FyZFggKyB0aGlzLnNlbGVjdGVkQ2VsbC5jb2wgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLmJvYXJkWSArIHRoaXMuc2VsZWN0ZWRDZWxsLnJvdyAqIHRoaXMuY2VsbFNpemU7XG4gICAgICB0aGlzLnNlbGVjdGlvbkdmeC5maWxsU3R5bGUoMHhmZmQ0NDcsIDAuMik7XG4gICAgICB0aGlzLnNlbGVjdGlvbkdmeC5maWxsUm91bmRlZFJlY3Qoc3ggKyAyLCBzeSArIDIsIHRoaXMuY2VsbFNpemUgLSA0LCB0aGlzLmNlbGxTaXplIC0gNCwgMTEpO1xuICAgICAgdGhpcy5zZWxlY3Rpb25HZngubGluZVN0eWxlKDQsIDB4ZmZlYTcwLCAxKTtcbiAgICAgIHRoaXMuc2VsZWN0aW9uR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHN4ICsgMywgc3kgKyAzLCB0aGlzLmNlbGxTaXplIC0gNiwgdGhpcy5jZWxsU2l6ZSAtIDYsIDExKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdIaW50KCk6IHZvaWQge1xuICAgIHRoaXMuaGludEdmeC5jbGVhcigpO1xuICAgIGlmICghdGhpcy5oaW50UGFpciB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYnVzeSkgcmV0dXJuO1xuICAgIGNvbnN0IHB1bHNlID0gMC40NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA2LjUpO1xuICAgIHRoaXMuaGludEdmeC5saW5lU3R5bGUoMy41LCAweDdkZjlmZiwgcHVsc2UpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmhpbnRQYWlyKSB7XG4gICAgICBjb25zdCB4ID0gdGhpcy5ib2FyZFggKyBwLmNvbCAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjb25zdCB5ID0gdGhpcy5ib2FyZFkgKyBwLnJvdyAqIHRoaXMuY2VsbFNpemU7XG4gICAgICB0aGlzLmhpbnRHZnguc3Ryb2tlUm91bmRlZFJlY3QoeCArIDQsIHkgKyA0LCB0aGlzLmNlbGxTaXplIC0gOCwgdGhpcy5jZWxsU2l6ZSAtIDgsIDEyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNoYWtlTG9ja2VkQ2VsbChjZWxsOiBDZWxsUG9zKTogdm9pZCB7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuYm9hcmQuZ3JpZFtjZWxsLnJvd10/LltjZWxsLmNvbF07XG4gICAgY29uc3QgdmlzID0gdGlsZSA/IHRoaXMudmlzdWFscy5nZXQodGlsZS5pZCkgOiBudWxsO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlJbnZhbGlkKCk7XG4gICAgaWYgKHZpcykge1xuICAgICAgY29uc3Qgb3JpZ1ggPSB0aGlzLmNlbGxUb1dvcmxkKGNlbGwucm93LCBjZWxsLmNvbCkueDtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHZpcy5jb250YWluZXIsXG4gICAgICAgIHg6IG9yaWdYIC0gNSxcbiAgICAgICAgZHVyYXRpb246IDQ1LFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IDIsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBpZiAodmlzLmNvbnRhaW5lci5hY3RpdmUpIHZpcy5jb250YWluZXIueCA9IG9yaWdYO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyRG93bihwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYnVzeSB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy51c2VLZXlib2FyZEN1cnNvciA9IGZhbHNlO1xuICAgIHRoaXMuaWRsZVNlY29uZHMgPSAwO1xuXG4gICAgY29uc3QgY2VsbCA9IHRoaXMud29ybGRUb0NlbGwocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGlmICghY2VsbCkge1xuICAgICAgdGhpcy5zZWxlY3RlZENlbGwgPSBudWxsO1xuICAgICAgdGhpcy5kcmF3U2VsZWN0aW9uKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmJvYXJkLmNhblN3YXBDZWxsKGNlbGwucm93LCBjZWxsLmNvbCkpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDZWxsID0gbnVsbDtcbiAgICAgIHRoaXMuZHJhd1NlbGVjdGlvbigpO1xuICAgICAgdGhpcy5zaGFrZUxvY2tlZENlbGwoY2VsbCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5jdXJzb3JDZWxsID0gY2VsbDtcbiAgICB0aGlzLmRyYWdTdGFydENlbGwgPSBjZWxsO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WCA9IHBvaW50ZXIueDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSBwb2ludGVyLnk7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2VsbCkge1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDZWxsLnJvdyA9PT0gY2VsbC5yb3cgJiYgdGhpcy5zZWxlY3RlZENlbGwuY29sID09PSBjZWxsLmNvbCkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2VsbCA9IG51bGw7XG4gICAgICAgIHRoaXMuZHJhd1NlbGVjdGlvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5ib2FyZC5pc0FkamFjZW50KHRoaXMuc2VsZWN0ZWRDZWxsLCBjZWxsKSkge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5zZWxlY3RlZENlbGw7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDZWxsID0gbnVsbDtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZHJhd1NlbGVjdGlvbigpO1xuICAgICAgICB0aGlzLmF0dGVtcHRTd2FwKGEsIGNlbGwpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZENlbGwgPSBjZWxsO1xuICAgIHRoaXMuZHJhd1NlbGVjdGlvbigpO1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmJvYXJkLmdyaWRbY2VsbC5yb3ddW2NlbGwuY29sXTtcbiAgICBjb25zdCB2aXMgPSB0aWxlID8gdGhpcy52aXN1YWxzLmdldCh0aWxlLmlkKSA6IG51bGw7XG4gICAgaWYgKHZpcykge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgc2NhbGVYOiAxLjE0LFxuICAgICAgICBzY2FsZVk6IDAuOSxcbiAgICAgICAgZHVyYXRpb246IDgwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyB8fCAhdGhpcy5kcmFnU3RhcnRDZWxsIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5KSByZXR1cm47XG4gICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgY29uc3QgdGhyZXNob2xkID0gTWF0aC5tYXgoMTYsIHRoaXMuY2VsbFNpemUgKiAwLjMpO1xuICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPCB0aHJlc2hvbGQpIHJldHVybjtcblxuICAgIGxldCB0YXJnZXQ6IENlbGxQb3M7XG4gICAgaWYgKE1hdGguYWJzKGR4KSA+PSBNYXRoLmFicyhkeSkpIHtcbiAgICAgIHRhcmdldCA9IHsgcm93OiB0aGlzLmRyYWdTdGFydENlbGwucm93LCBjb2w6IHRoaXMuZHJhZ1N0YXJ0Q2VsbC5jb2wgKyAoZHggPiAwID8gMSA6IC0xKSB9O1xuICAgIH0gZWxzZSB7XG4gICAgICB0YXJnZXQgPSB7IHJvdzogdGhpcy5kcmFnU3RhcnRDZWxsLnJvdyArIChkeSA+IDAgPyAxIDogLTEpLCBjb2w6IHRoaXMuZHJhZ1N0YXJ0Q2VsbC5jb2wgfTtcbiAgICB9XG5cbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2VsbCA9IG51bGw7XG4gICAgdGhpcy5kcmF3U2VsZWN0aW9uKCk7XG5cbiAgICBpZiAodGhpcy5ib2FyZC5pbkJvdW5kcyh0YXJnZXQucm93LCB0YXJnZXQuY29sKSkge1xuICAgICAgdGhpcy5hdHRlbXB0U3dhcCh0aGlzLmRyYWdTdGFydENlbGwsIHRhcmdldCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAoKTogdm9pZCB7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRDZWxsID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihldjogS2V5Ym9hcmRFdmVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYnVzeSB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGtleSA9IGV2LmtleS50b0xvd2VyQ2FzZSgpO1xuICAgIGxldCBkciA9IDA7XG4gICAgbGV0IGRjID0gMDtcbiAgICBpZiAoa2V5ID09PSAnYXJyb3d1cCcgfHwga2V5ID09PSAndycpIGRyID0gLTE7XG4gICAgZWxzZSBpZiAoa2V5ID09PSAnYXJyb3dkb3duJyB8fCBrZXkgPT09ICdzJykgZHIgPSAxO1xuICAgIGVsc2UgaWYgKGtleSA9PT0gJ2Fycm93bGVmdCcgfHwga2V5ID09PSAnYScpIGRjID0gLTE7XG4gICAgZWxzZSBpZiAoa2V5ID09PSAnYXJyb3dyaWdodCcgfHwga2V5ID09PSAnZCcpIGRjID0gMTtcblxuICAgIGlmIChkciAhPT0gMCB8fCBkYyAhPT0gMCkge1xuICAgICAgdGhpcy51c2VLZXlib2FyZEN1cnNvciA9IHRydWU7XG4gICAgICB0aGlzLmlkbGVTZWNvbmRzID0gMDtcbiAgICAgIGNvbnN0IG5leHQ6IENlbGxQb3MgPSB7XG4gICAgICAgIHJvdzogUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jdXJzb3JDZWxsLnJvdyArIGRyLCAwLCBHUklEX1NJWkUgLSAxKSxcbiAgICAgICAgY29sOiBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmN1cnNvckNlbGwuY29sICsgZGMsIDAsIEdSSURfU0laRSAtIDEpLFxuICAgICAgfTtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2VsbCAmJiB0aGlzLmJvYXJkLmlzQWRqYWNlbnQodGhpcy5zZWxlY3RlZENlbGwsIG5leHQpKSB7XG4gICAgICAgIGNvbnN0IGEgPSB0aGlzLnNlbGVjdGVkQ2VsbDtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENlbGwgPSBudWxsO1xuICAgICAgICB0aGlzLmN1cnNvckNlbGwgPSBuZXh0O1xuICAgICAgICB0aGlzLmRyYXdTZWxlY3Rpb24oKTtcbiAgICAgICAgdGhpcy5hdHRlbXB0U3dhcChhLCBuZXh0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY3Vyc29yQ2VsbCA9IG5leHQ7XG4gICAgICAgIHRoaXMuZHJhd1NlbGVjdGlvbigpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChrZXkgPT09ICcgJyB8fCBrZXkgPT09ICdlbnRlcicpIHtcbiAgICAgIHRoaXMudXNlS2V5Ym9hcmRDdXJzb3IgPSB0cnVlO1xuICAgICAgdGhpcy5pZGxlU2Vjb25kcyA9IDA7XG4gICAgICBpZiAoIXRoaXMuYm9hcmQuY2FuU3dhcENlbGwodGhpcy5jdXJzb3JDZWxsLnJvdywgdGhpcy5jdXJzb3JDZWxsLmNvbCkpIHtcbiAgICAgICAgdGhpcy5zaGFrZUxvY2tlZENlbGwodGhpcy5jdXJzb3JDZWxsKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKFxuICAgICAgICB0aGlzLnNlbGVjdGVkQ2VsbCAmJlxuICAgICAgICB0aGlzLnNlbGVjdGVkQ2VsbC5yb3cgPT09IHRoaXMuY3Vyc29yQ2VsbC5yb3cgJiZcbiAgICAgICAgdGhpcy5zZWxlY3RlZENlbGwuY29sID09PSB0aGlzLmN1cnNvckNlbGwuY29sXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENlbGwgPSBudWxsO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENlbGwgPSB7IC4uLnRoaXMuY3Vyc29yQ2VsbCB9O1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3U2VsZWN0aW9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5IHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gLT0gZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYXggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF5ID0gcGFkLmF4ZXNbMV0gPz8gMDtcbiAgICBsZXQgZHIgPSAwO1xuICAgIGxldCBkYyA9IDA7XG4gICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCB8fCBheSA8IC0wLjUpIGRyID0gLTE7XG4gICAgZWxzZSBpZiAocGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkIHx8IGF5ID4gMC41KSBkciA9IDE7XG4gICAgZWxzZSBpZiAocGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkIHx8IGF4IDwgLTAuNSkgZGMgPSAtMTtcbiAgICBlbHNlIGlmIChwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQgfHwgYXggPiAwLjUpIGRjID0gMTtcblxuICAgIGlmIChkciAhPT0gMCB8fCBkYyAhPT0gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjE4O1xuICAgICAgdGhpcy51c2VLZXlib2FyZEN1cnNvciA9IHRydWU7XG4gICAgICBjb25zdCBuZXh0OiBDZWxsUG9zID0ge1xuICAgICAgICByb3c6IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY3Vyc29yQ2VsbC5yb3cgKyBkciwgMCwgR1JJRF9TSVpFIC0gMSksXG4gICAgICAgIGNvbDogUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jdXJzb3JDZWxsLmNvbCArIGRjLCAwLCBHUklEX1NJWkUgLSAxKSxcbiAgICAgIH07XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZENlbGwgJiYgdGhpcy5ib2FyZC5pc0FkamFjZW50KHRoaXMuc2VsZWN0ZWRDZWxsLCBuZXh0KSkge1xuICAgICAgICBjb25zdCBhID0gdGhpcy5zZWxlY3RlZENlbGw7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDZWxsID0gbnVsbDtcbiAgICAgICAgdGhpcy5jdXJzb3JDZWxsID0gbmV4dDtcbiAgICAgICAgdGhpcy5kcmF3U2VsZWN0aW9uKCk7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFN3YXAoYSwgbmV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmN1cnNvckNlbGwgPSBuZXh0O1xuICAgICAgICB0aGlzLmRyYXdTZWxlY3Rpb24oKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjI7XG4gICAgICB0aGlzLnVzZUtleWJvYXJkQ3Vyc29yID0gdHJ1ZTtcbiAgICAgIGlmICghdGhpcy5ib2FyZC5jYW5Td2FwQ2VsbCh0aGlzLmN1cnNvckNlbGwucm93LCB0aGlzLmN1cnNvckNlbGwuY29sKSkge1xuICAgICAgICB0aGlzLnNoYWtlTG9ja2VkQ2VsbCh0aGlzLmN1cnNvckNlbGwpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICB0aGlzLnNlbGVjdGVkQ2VsbCA9IHRoaXMuc2VsZWN0ZWRDZWxsID8gbnVsbCA6IHsgLi4udGhpcy5jdXJzb3JDZWxsIH07XG4gICAgICB0aGlzLmRyYXdTZWxlY3Rpb24oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRTd2FwKGE6IENlbGxQb3MsIGI6IENlbGxQb3MpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYm9hcmQuY2FuU3dhcENlbGwoYS5yb3csIGEuY29sKSkge1xuICAgICAgdGhpcy5zaGFrZUxvY2tlZENlbGwoYSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICghdGhpcy5ib2FyZC5jYW5Td2FwQ2VsbChiLnJvdywgYi5jb2wpKSB7XG4gICAgICB0aGlzLnNoYWtlTG9ja2VkQ2VsbChiKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB0QSA9IHRoaXMuYm9hcmQuZ3JpZFthLnJvd11bYS5jb2xdO1xuICAgIGNvbnN0IHRCID0gdGhpcy5ib2FyZC5ncmlkW2Iucm93XVtiLmNvbF07XG4gICAgaWYgKCF0QSB8fCAhdEIpIHJldHVybjtcblxuICAgIHRoaXMuYnVzeSA9IHRydWU7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5zeXJ1cENsZWFyZWRUaGlzVHVybiA9IGZhbHNlO1xuICAgIHRoaXMuaGludFBhaXIgPSBudWxsO1xuICAgIHRoaXMuaGludEdmeC5jbGVhcigpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTd2FwKCk7XG5cbiAgICBjb25zdCB2aXNBID0gdGhpcy52aXN1YWxzLmdldCh0QS5pZCk7XG4gICAgY29uc3QgdmlzQiA9IHRoaXMudmlzdWFscy5nZXQodEIuaWQpO1xuICAgIGNvbnN0IHBvc0EgPSB0aGlzLmNlbGxUb1dvcmxkKGEucm93LCBhLmNvbCk7XG4gICAgY29uc3QgcG9zQiA9IHRoaXMuY2VsbFRvV29ybGQoYi5yb3csIGIuY29sKTtcblxuICAgIHRoaXMuYm9hcmQuc3dhcFRpbGVzKGEsIGIpO1xuICAgIGNvbnN0IHJlc29sdXRpb24gPSB0aGlzLmJvYXJkLnJlc29sdmVTd2FwKGEsIGIpO1xuXG4gICAgaWYgKHZpc0EgJiYgdmlzQikge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdmlzQS5jb250YWluZXIsXG4gICAgICAgIHg6IHBvc0IueCxcbiAgICAgICAgeTogcG9zQi55LFxuICAgICAgICBkdXJhdGlvbjogMTQ1LFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHZpc0IuY29udGFpbmVyLFxuICAgICAgICB4OiBwb3NBLngsXG4gICAgICAgIHk6IHBvc0EueSxcbiAgICAgICAgZHVyYXRpb246IDE0NSxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgaWYgKCFyZXNvbHV0aW9uKSB7XG4gICAgICAgICAgICB0aGlzLmJvYXJkLnN3YXBUaWxlcyhhLCBiKTtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8/LnBsYXlJbnZhbGlkKCk7XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiB2aXNBLmNvbnRhaW5lcixcbiAgICAgICAgICAgICAgeDogcG9zQS54LFxuICAgICAgICAgICAgICB5OiBwb3NBLnksXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiB2aXNCLmNvbnRhaW5lcixcbiAgICAgICAgICAgICAgeDogcG9zQi54LFxuICAgICAgICAgICAgICB5OiBwb3NCLnksXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICAgICAgdGhpcy5idXN5ID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZiAodGhpcy5tb2RlID09PSAnY2FtcGFpZ24nKSB7XG4gICAgICAgICAgICAgIHRoaXMubW92ZXNMZWZ0ID0gTWF0aC5tYXgoMCwgdGhpcy5tb3Zlc0xlZnQgLSAxKTtcbiAgICAgICAgICAgICAgdGhpcy5tb3Zlc1Rha2VuKys7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgICAgICAgdGhpcy5leGVjdXRlUmVzb2x1dGlvbihyZXNvbHV0aW9uKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idXN5ID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBleGVjdXRlUmVzb2x1dGlvbihyZXM6IE1hdGNoUmVzb2x1dGlvbik6IHZvaWQge1xuICAgIHRoaXMuY29tYm8rKztcbiAgICB0aGlzLmF1ZGlvPy5wbGF5UG9wKHRoaXMuY29tYm8pO1xuICAgIGlmIChyZXMuY3JlYXRlZFNwZWNpYWxzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTcGVjaWFsQ3JlYXRlKCk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBmeCBvZiByZXMuZWZmZWN0cykge1xuICAgICAgdGhpcy5wbGF5U3BlY2lhbEVmZmVjdChmeCk7XG4gICAgfVxuXG4gICAgY29uc3Qgb3V0Y29tZSA9IHRoaXMuYm9hcmQuYXBwbHlDbGVhcnNBbmRTcGVjaWFscyhyZXMpO1xuICAgIGNvbnN0IHsgcmVtb3ZlZFRpbGVzLCBjbGVhcmVkU3lydXAsIGJyb2tlbkNhZ2VzLCBmcm9zdEhpdHMsIHVwZ3JhZGVkRXhpc3RpbmdTcGVjaWFscyB9ID0gb3V0Y29tZTtcblxuICAgIGNvbnN0IHRvdGFsQWN0aW9ucyA9XG4gICAgICByZW1vdmVkVGlsZXMubGVuZ3RoICsgY2xlYXJlZFN5cnVwLmxlbmd0aCArIGJyb2tlbkNhZ2VzLmxlbmd0aCArIGZyb3N0SGl0cy5sZW5ndGg7XG4gICAgY29uc3QgY29tYm9NdWx0ID0gMSArICh0aGlzLmNvbWJvIC0gMSkgKiAwLjU7XG4gICAgY29uc3QgZ2FpbmVkID0gTWF0aC5yb3VuZChcbiAgICAgIHJlbW92ZWRUaWxlcy5sZW5ndGggKiA0NSAqIGNvbWJvTXVsdCArXG4gICAgICAgIGNsZWFyZWRTeXJ1cC5sZW5ndGggKiA4MCAqIGNvbWJvTXVsdCArXG4gICAgICAgIGJyb2tlbkNhZ2VzLmxlbmd0aCAqIDkwICogY29tYm9NdWx0ICtcbiAgICAgICAgZnJvc3RIaXRzLmxlbmd0aCAqIDcwICogY29tYm9NdWx0ICtcbiAgICAgICAgcmVzLmNyZWF0ZWRTcGVjaWFscy5sZW5ndGggKiAxMjBcbiAgICApO1xuICAgIHRoaXMuYWRkU2NvcmUoZ2FpbmVkKTtcblxuICAgIC8vIFByb2Nlc3MgZnJvc3QgaGl0c1xuICAgIGlmIChmcm9zdEhpdHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5kcmF3RnJvc3RMYXllcigpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheUZyb3N0Q3JhY2soKTtcbiAgICAgIGZvciAoY29uc3QgaGl0IG9mIGZyb3N0SGl0cykge1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb1dvcmxkKGhpdC5yb3csIGhpdC5jb2wpO1xuICAgICAgICB0aGlzLnNoYXJkRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQoMHhhOGY1ZmYpO1xuICAgICAgICB0aGlzLnNoYXJkRW1pdHRlci5lbWl0UGFydGljbGVBdChwb3MueCwgcG9zLnksIGhpdC5yZW1haW5pbmcgPT09IDAgPyA3IDogNCk7XG4gICAgICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIuc2V0UGFydGljbGVUaW50KDB4ZmZmZmZmKTtcbiAgICAgICAgdGhpcy5zcGFya2xlRW1pdHRlci5lbWl0UGFydGljbGVBdChwb3MueCwgcG9zLnksIDQpO1xuICAgICAgICBpZiAoaGl0LnJlbWFpbmluZyA9PT0gMCkge1xuICAgICAgICAgIHRoaXMuaW5jcmVtZW50T2JqZWN0aXZlKCdmcm9zdCcsIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUHJvY2VzcyBicm9rZW4gc3VnYXIgY2FnZXMgKGZyZWVkIGNhbmRpZXMgc3RheSBvbiBib2FyZCEpXG4gICAgaWYgKGJyb2tlbkNhZ2VzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlDYWdlQnJlYWsoKTtcbiAgICAgIGZvciAoY29uc3QgdGlsZSBvZiBicm9rZW5DYWdlcykge1xuICAgICAgICB0aGlzLmluY3JlbWVudE9iamVjdGl2ZSgnY2FnZScsIDEpO1xuICAgICAgICBjb25zdCB2aXMgPSB0aGlzLnZpc3VhbHMuZ2V0KHRpbGUuaWQpO1xuICAgICAgICBpZiAodmlzKSB7XG4gICAgICAgICAgdmlzLmNhZ2VkID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy5yZWZyZXNoQ2FuZHlPdmVybGF5cyh2aXMpO1xuICAgICAgICAgIHRoaXMuc2hhcmRFbWl0dGVyLnNldFBhcnRpY2xlVGludCgweGZmZTQ5ZSk7XG4gICAgICAgICAgdGhpcy5zaGFyZEVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodmlzLmNvbnRhaW5lci54LCB2aXMuY29udGFpbmVyLnksIDgpO1xuICAgICAgICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIuc2V0UGFydGljbGVUaW50KDB4ZmZmZmZmKTtcbiAgICAgICAgICB0aGlzLnNwYXJrbGVFbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KHZpcy5jb250YWluZXIueCwgdmlzLmNvbnRhaW5lci55LCA1KTtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgICAgIHNjYWxlWDogMS4yNCxcbiAgICAgICAgICAgIHNjYWxlWTogMS4yNCxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQcm9jZXNzIGNsZWFyZWQgc3lydXAgYmxvY2tlcnNcbiAgICBpZiAoY2xlYXJlZFN5cnVwLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc3lydXBDbGVhcmVkVGhpc1R1cm4gPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVN5cnVwQ2xlYXIoKTtcbiAgICAgIGZvciAoY29uc3Qgc3Qgb2YgY2xlYXJlZFN5cnVwKSB7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50T2JqZWN0aXZlKCdzeXJ1cCcsIDEpO1xuICAgICAgICBjb25zdCB2aXMgPSB0aGlzLnZpc3VhbHMuZ2V0KHN0LmlkKTtcbiAgICAgICAgaWYgKHZpcykge1xuICAgICAgICAgIHRoaXMudmlzdWFscy5kZWxldGUoc3QuaWQpO1xuICAgICAgICAgIHRoaXMuc2hhcmRFbWl0dGVyLnNldFBhcnRpY2xlVGludCgweGM5NmIyYik7XG4gICAgICAgICAgdGhpcy5zaGFyZEVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodmlzLmNvbnRhaW5lci54LCB2aXMuY29udGFpbmVyLnksIDcpO1xuICAgICAgICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIuc2V0UGFydGljbGVUaW50KDB4OWIzYjhjKTtcbiAgICAgICAgICB0aGlzLnNwYXJrbGVFbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KHZpcy5jb250YWluZXIueCwgdmlzLmNvbnRhaW5lci55LCA2KTtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogdmlzLmNvbnRhaW5lcixcbiAgICAgICAgICAgIHNjYWxlWDogMS4yOCxcbiAgICAgICAgICAgIHNjYWxlWTogMC43MixcbiAgICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgICAgZHVyYXRpb246IDE5MCxcbiAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VJbicsXG4gICAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB2aXMuY29udGFpbmVyLmRlc3Ryb3koKSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgLy8gSWYgYWxsIHN5cnVwIG9uIHRoZSBib2FyZCBpcyBlcmFkaWNhdGVkLCBjb21wbGV0ZSBhbnkgc3lydXAgb2JqZWN0aXZlIHNvIGl0IGNhbiBuZXZlciBzb2Z0LWxvY2tcbiAgICAgIGlmICh0aGlzLmJvYXJkLmNvdW50U3lydXBUaWxlcygpID09PSAwKSB7XG4gICAgICAgIGZvciAoY29uc3Qgb2JqIG9mIHRoaXMub2JqZWN0aXZlcykge1xuICAgICAgICAgIGlmIChvYmoua2luZCA9PT0gJ3N5cnVwJykgb2JqLmN1cnJlbnQgPSBNYXRoLm1heChvYmouY3VycmVudCwgb2JqLnRhcmdldCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY29sbGVjdCBvYmplY3RpdmVzIGZvciBwb3BwZWQgY2FuZGllc1xuICAgIGZvciAoY29uc3Qgb2JqIG9mIHRoaXMub2JqZWN0aXZlcykge1xuICAgICAgaWYgKG9iai5raW5kID09PSAnY29sbGVjdCcpIHtcbiAgICAgICAgZm9yIChjb25zdCBydCBvZiByZW1vdmVkVGlsZXMpIHtcbiAgICAgICAgICBpZiAocnQua2luZCA9PT0gJ2NhbmR5JyAmJiBydC5jb2xvciA9PT0gb2JqLmNvbG9yICYmIHJ0LnNwZWNpYWwgIT09ICdwcmlzbScpIHtcbiAgICAgICAgICAgIG9iai5jdXJyZW50Kys7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRmlsbCBTdWdhciBSdXNoIG1ldGVyXG4gICAgY29uc3QgcnVzaEdhaW4gPSB0b3RhbEFjdGlvbnMgKiAyLjggKyAodGhpcy5jb21ibyA+IDEgPyB0aGlzLmNvbWJvICogNyA6IDApO1xuICAgIHRoaXMuc3VnYXJSdXNoID0gTWF0aC5taW4oMTAwLCB0aGlzLnN1Z2FyUnVzaCArIHJ1c2hHYWluKTtcblxuICAgIC8vIEZsb2F0aW5nIHNjb3JlICYgY29tYm8gYmFubmVyXG4gICAgY29uc3QgYXZnUG9zID0gdGhpcy5hdmVyYWdlV29ybGRQb3MocmVzLmNsZWFyZWQpO1xuICAgIGlmIChnYWluZWQgPiAwKSB7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGF2Z1Bvcy54LCBhdmdQb3MueSAtIDEwLCBgKyR7Z2FpbmVkfWAsICcjZmZmMjdhJywgMjQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5jb21ibyA+PSAyKSB7XG4gICAgICBjb25zdCBsYWJlbCA9IENPTUJPX0NBTExPVVRTW01hdGgubWluKHRoaXMuY29tYm8gLSAyLCBDT01CT19DQUxMT1VUUy5sZW5ndGggLSAxKV07XG4gICAgICBjb25zdCBiYW5uZXJDb2xvciA9IHRoaXMuY29tYm8gPj0gNCA/ICcjZmZkNDQ3JyA6IHRoaXMuY29tYm8gPT09IDMgPyAnI2ZmOWFlMCcgOiAnIzdkZjlmZic7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICB0aGlzLmJvYXJkWCArIHRoaXMuYm9hcmRQeCAqIDAuNSxcbiAgICAgICAgdGhpcy5ib2FyZFkgKyB0aGlzLmJvYXJkUHggKiAwLjM0LFxuICAgICAgICBgJHtsYWJlbH0geCR7dGhpcy5jb21ib31gLFxuICAgICAgICBiYW5uZXJDb2xvcixcbiAgICAgICAgdGhpcy5jb21ibyA+PSA0ID8gMzYgOiAzMixcbiAgICAgICAgdHJ1ZVxuICAgICAgKTtcblxuICAgICAgaWYgKHRoaXMuY29tYm8gPj0gMykge1xuICAgICAgICBjb25zdCBzaGFrZUR1ciA9IE1hdGgubWluKDE1MCwgODAgKyAodGhpcy5jb21ibyAtIDMpICogMzApO1xuICAgICAgICBjb25zdCBzaGFrZUludCA9IE1hdGgubWluKDAuMDA1LCAwLjAwMjIgKyAodGhpcy5jb21ibyAtIDMpICogMC4wMDE0KTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2Uoc2hha2VEdXIsIHNoYWtlSW50KTtcblxuICAgICAgICBjb25zdCByaW1IZXggPSB0aGlzLmNvbWJvID49IDQgPyAweGZmZDI0ZCA6IDB4ZmY2OWI4O1xuICAgICAgICB0aGlzLnB1bHNlQm9hcmRSaW0ocmltSGV4LCBNYXRoLm1pbigwLjg1LCAwLjQ1ICsgKHRoaXMuY29tYm8gLSAzKSAqIDAuMiksIDMwMCk7XG4gICAgICAgIHRoaXMuZW1pdFBlcmltZXRlckNlbGVicmF0aW9uKE1hdGgubWluKDE2LCA4ICsgKHRoaXMuY29tYm8gLSAzKSAqIDQpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/Lih0aGlzLmNvbWJvID49IDMgPyAyOCA6IHRoaXMuY29tYm8gPT09IDIgPyAxOCA6IDEwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cblxuICAgIC8vIFBvcCByZW1vdmVkIGNhbmRpZXNcbiAgICBjb25zdCBzcGFya2xlUGVyVGlsZSA9IE1hdGgubWluKDEwLCA1ICsgdGhpcy5jb21ibyk7XG4gICAgY29uc3Qgc2hhcmRQZXJUaWxlID0gTWF0aC5taW4oNiwgMiArIHRoaXMuY29tYm8pO1xuICAgIGZvciAoY29uc3QgcnQgb2YgcmVtb3ZlZFRpbGVzKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLnZpc3VhbHMuZ2V0KHJ0LmlkKTtcbiAgICAgIGlmICghdmlzKSBjb250aW51ZTtcbiAgICAgIHRoaXMudmlzdWFscy5kZWxldGUocnQuaWQpO1xuICAgICAgY29uc3QgaGV4ID0gcnQuc3BlY2lhbCA9PT0gJ3ByaXNtJyA/IDB4ZmZmZmZmIDogQ0FORFlfQ0FUQUxPR1tydC5jb2xvcl0uaGV4O1xuICAgICAgdGhpcy5zcGFya2xlRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQoaGV4KTtcbiAgICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodmlzLmNvbnRhaW5lci54LCB2aXMuY29udGFpbmVyLnksIHNwYXJrbGVQZXJUaWxlKTtcbiAgICAgIHRoaXMuc2hhcmRFbWl0dGVyLnNldFBhcnRpY2xlVGludChoZXgpO1xuICAgICAgdGhpcy5zaGFyZEVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodmlzLmNvbnRhaW5lci54LCB2aXMuY29udGFpbmVyLnksIHNoYXJkUGVyVGlsZSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHZpcy5jb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogMS4zNSxcbiAgICAgICAgc2NhbGVZOiAxLjM1LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDE5MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZUluJyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gdmlzLmNvbnRhaW5lci5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW55IGZyZWVkIGNhbmRpZXMgdGhhdCBnb3QgdXBncmFkZWQgZGlyZWN0bHkgaW50byBhIHNwZWNpYWxcbiAgICBjb25zdCB1cGdyYWRlZElkcyA9IG5ldyBTZXQodXBncmFkZWRFeGlzdGluZ1NwZWNpYWxzLm1hcCgodCkgPT4gdC5pZCkpO1xuICAgIGZvciAoY29uc3QgdXAgb2YgdXBncmFkZWRFeGlzdGluZ1NwZWNpYWxzKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLnZpc3VhbHMuZ2V0KHVwLmlkKTtcbiAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgdmlzLnNwZWNpYWwgPSB1cC5zcGVjaWFsO1xuICAgICAgICB2aXMuY29sb3IgPSB1cC5jb2xvcjtcbiAgICAgICAgdmlzLmJvbWJUaW1lciA9IDA7XG4gICAgICAgIHZpcy5zcHJpdGUuc2V0VGV4dHVyZSh0aGlzLmdldFRleHR1cmVLZXlGb3JUaWxlKHVwKSk7XG4gICAgICAgIHRoaXMucmVmcmVzaENhbmR5T3ZlcmxheXModmlzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biB2aXN1YWxzIGZvciBuZXdseSBjcmVhdGVkIHNwZWNpYWwgY2FuZGllc1xuICAgIGZvciAoY29uc3Qgc3BlYyBvZiByZXMuY3JlYXRlZFNwZWNpYWxzKSB7XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5ib2FyZC5ncmlkW3NwZWMucm93XVtzcGVjLmNvbF07XG4gICAgICBpZiAoIXRpbGUgfHwgdXBncmFkZWRJZHMuaGFzKHRpbGUuaWQpIHx8IHRoaXMudmlzdWFscy5oYXModGlsZS5pZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgdmlzID0gdGhpcy5jcmVhdGVDYW5keVZpc3VhbCh0aWxlKTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuY2VsbFRvV29ybGQoc3BlYy5yb3csIHNwZWMuY29sKTtcbiAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIHZpcy5jb250YWluZXIuc2V0U2NhbGUoMC4yKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHZpcy5jb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogMS4xOCxcbiAgICAgICAgc2NhbGVZOiAxLjE4LFxuICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgc2NhbGVYOiAxLFxuICAgICAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICAgICAgZHVyYXRpb246IDEwMCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDIwNSwgKCkgPT4gdGhpcy5jb2xsYXBzZUFuZENvbnRpbnVlKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb2xsYXBzZUFuZENvbnRpbnVlKCk6IHZvaWQge1xuICAgIGNvbnN0IGRyb3BzID0gdGhpcy5ib2FyZC5jb2xsYXBzZUFuZFJlZmlsbCgpO1xuICAgIGxldCBtYXhEdXJhdGlvbiA9IDE0MDtcblxuICAgIGZvciAoY29uc3QgZHJvcCBvZiBkcm9wcykge1xuICAgICAgbGV0IHZpcyA9IHRoaXMudmlzdWFscy5nZXQoZHJvcC50aWxlLmlkKTtcbiAgICAgIGNvbnN0IHRhcmdldFBvcyA9IHRoaXMuY2VsbFRvV29ybGQoZHJvcC50b1JvdywgZHJvcC5jb2wpO1xuICAgICAgaWYgKCF2aXMpIHtcbiAgICAgICAgdmlzID0gdGhpcy5jcmVhdGVDYW5keVZpc3VhbChkcm9wLnRpbGUpO1xuICAgICAgICBjb25zdCBzdGFydFBvcyA9IHRoaXMuY2VsbFRvV29ybGQoZHJvcC5mcm9tUm93LCBkcm9wLmNvbCk7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24oc3RhcnRQb3MueCwgc3RhcnRQb3MueSk7XG4gICAgICB9XG4gICAgICBjb25zdCByb3dzRmFsbGVuID0gTWF0aC5tYXgoMSwgZHJvcC50b1JvdyAtIGRyb3AuZnJvbVJvdyk7XG4gICAgICBjb25zdCBkdXIgPSBNYXRoLm1pbigzNjAsIDEwNSArIHJvd3NGYWxsZW4gKiA0MCk7XG4gICAgICBpZiAoZHVyID4gbWF4RHVyYXRpb24pIG1heER1cmF0aW9uID0gZHVyO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICB4OiB0YXJnZXRQb3MueCxcbiAgICAgICAgeTogdGFyZ2V0UG9zLnksXG4gICAgICAgIGR1cmF0aW9uOiBkdXIsXG4gICAgICAgIGVhc2U6ICdCb3VuY2UuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBpZiAodmlzICYmIHZpcy5jb250YWluZXIuYWN0aXZlKSB7XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgICBzY2FsZVg6IDEuMSxcbiAgICAgICAgICAgICAgc2NhbGVZOiAwLjksXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiA2MCxcbiAgICAgICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwobWF4RHVyYXRpb24gKyA3MCwgKCkgPT4ge1xuICAgICAgLy8gMS4gQ2hlY2sgaWYgYW55IERyb3AtRG93biBJbmdyZWRpZW50cyByZWFjaGVkIHRoZSBib3R0b20gZXhpdCBjaHV0ZXMhXG4gICAgICBjb25zdCBjb2xsZWN0ZWRJbmdyZWRpZW50cyA9IHRoaXMuYm9hcmQuY29sbGVjdEJvdHRvbUluZ3JlZGllbnRzKCk7XG4gICAgICBpZiAoY29sbGVjdGVkSW5ncmVkaWVudHMubGVuZ3RoID4gMCkge1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5SW5ncmVkaWVudENvbGxlY3QoKTtcbiAgICAgICAgZm9yIChjb25zdCBpbmcgb2YgY29sbGVjdGVkSW5ncmVkaWVudHMpIHtcbiAgICAgICAgICB0aGlzLmluY3JlbWVudE9iamVjdGl2ZSgnaW5ncmVkaWVudCcsIDEpO1xuICAgICAgICAgIHRoaXMuYWRkU2NvcmUoNTAwKTtcbiAgICAgICAgICBjb25zdCB2aXMgPSB0aGlzLnZpc3VhbHMuZ2V0KGluZy5pZCk7XG4gICAgICAgICAgaWYgKHZpcykge1xuICAgICAgICAgICAgdGhpcy52aXN1YWxzLmRlbGV0ZShpbmcuaWQpO1xuICAgICAgICAgICAgY29uc3Qgd3ggPSB2aXMuY29udGFpbmVyLng7XG4gICAgICAgICAgICBjb25zdCB3eSA9IHZpcy5jb250YWluZXIueTtcbiAgICAgICAgICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIuc2V0UGFydGljbGVUaW50KDB4ZmZkNDQ3KTtcbiAgICAgICAgICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQod3gsIHd5LCAxNCk7XG4gICAgICAgICAgICB0aGlzLmNvbmZldHRpRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQoMHhmZmVhNzApO1xuICAgICAgICAgICAgdGhpcy5jb25mZXR0aUVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQod3gsIHd5LCA2KTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQod3gsIHd5IC0gMTYsICcrNTAwJywgJyNmZmQyNGQnLCAyNCwgdHJ1ZSk7XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgICB5OiB3eSArIHRoaXMuY2VsbFNpemUgKiAwLjksXG4gICAgICAgICAgICAgIHNjYWxlWDogMS4yNSxcbiAgICAgICAgICAgICAgc2NhbGVZOiAwLjc1LFxuICAgICAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICAgICAgZHVyYXRpb246IDIyMCxcbiAgICAgICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHZpcy5jb250YWluZXIuZGVzdHJveSgpLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMzUsICgpID0+IHRoaXMuY29sbGFwc2VBbmRDb250aW51ZSgpKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyAyLiBDaGVjayBmb3IgY2FzY2FkaW5nIG1hdGNoZXMhXG4gICAgICBjb25zdCBuZXh0UmVzID0gdGhpcy5ib2FyZC5maW5kQW5kUmVzb2x2ZU1hdGNoZXMoKTtcbiAgICAgIGlmIChuZXh0UmVzKSB7XG4gICAgICAgIHRoaXMuZXhlY3V0ZVJlc29sdXRpb24obmV4dFJlcyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMy4gVHJpZ2dlciBjZWxlYnJhdG9yeSBTdWdhciBSdXNoIGlmIG1ldGVyIGhpdCAxMDAlIVxuICAgICAgaWYgKHRoaXMuc3VnYXJSdXNoID49IDEwMCAmJiAhdGhpcy5hcmVPYmplY3RpdmVzQ29tcGxldGUoKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJTdWdhclJ1c2goKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmZpbmlzaFR1cm4oKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclN1Z2FyUnVzaCgpOiB2b2lkIHtcbiAgICB0aGlzLnN1Z2FyUnVzaCA9IDA7XG4gICAgY29uc3QgYm9udXMgPSB0aGlzLm1vZGUgPT09ICdibGl0eicgPyAxMDAwIDogNTAwICogdGhpcy5zdGFnZUNvbmZpZy5zdGFnZTtcbiAgICB0aGlzLmFkZFNjb3JlKGJvbnVzKTtcblxuICAgIGxldCBiYW5uZXJUZXh0ID0gYFNVR0FSIFJVU0ghICske2JvbnVzfWA7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2JsaXR6Jykge1xuICAgICAgdGhpcy50aW1lTGVmdCA9IE1hdGgubWluKDkwLCB0aGlzLnRpbWVMZWZ0ICsgNSk7XG4gICAgICB0aGlzLmxhc3RFbWl0dGVkU2Vjb25kID0gTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpO1xuICAgICAgYmFubmVyVGV4dCA9IGBTVUdBUiBSVVNIISArNXNgO1xuICAgIH1cblxuICAgIGNvbnN0IGNlbnRlclggPSB0aGlzLmJvYXJkWCArIHRoaXMuYm9hcmRQeCAqIDAuNTtcbiAgICBjb25zdCBjZW50ZXJZID0gdGhpcy5ib2FyZFkgKyB0aGlzLmJvYXJkUHggKiAwLjU7XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5U3VnYXJSdXNoKCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjQwLCAwLjAwODUpO1xuICAgIHRyeSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsyNSwgMzUsIDQ1XSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG5cbiAgICB0aGlzLnB1bHNlQm9hcmRSaW0oMHhmZmQ0NDcsIDEuMCwgNjQwKTtcbiAgICBjb25zdCB3YXZlID0gdGhpcy5hZGQuY2lyY2xlKGNlbnRlclgsIGNlbnRlclksIHRoaXMuY2VsbFNpemUgKiAwLjU1LCAweGZmZDQ0NywgMC4wOCk7XG4gICAgd2F2ZS5zZXRTdHJva2VTdHlsZSg1LCAweGZmZjNhOCwgMC45KTtcbiAgICB3YXZlLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgIHRoaXMuZnhMYXllci5hZGQod2F2ZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHdhdmUsXG4gICAgICBzY2FsZVg6ICh0aGlzLmJvYXJkUHggKiAwLjYyKSAvICh0aGlzLmNlbGxTaXplICogMC41NSksXG4gICAgICBzY2FsZVk6ICh0aGlzLmJvYXJkUHggKiAwLjYyKSAvICh0aGlzLmNlbGxTaXplICogMC41NSksXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB3YXZlLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIHRoaXMuZW1pdFBlcmltZXRlckNlbGVicmF0aW9uKDI0KTtcbiAgICB0aGlzLnNwYXJrbGVFbWl0dGVyLnNldFBhcnRpY2xlVGludCgweGZmZjNhOCk7XG4gICAgdGhpcy5zcGFya2xlRW1pdHRlci5lbWl0UGFydGljbGVBdChjZW50ZXJYLCBjZW50ZXJZLCAxNik7XG5cbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgY2VudGVyWCxcbiAgICAgIHRoaXMuYm9hcmRZICsgdGhpcy5ib2FyZFB4ICogMC40MixcbiAgICAgIGJhbm5lclRleHQsXG4gICAgICAnI2ZmZDQ0NycsXG4gICAgICAzOCxcbiAgICAgIHRydWVcbiAgICApO1xuXG4gICAgLy8gVXBncmFkZSAyIHJhbmRvbSBmcmVlIG5vcm1hbCBjYW5kaWVzIGludG8gU3RyaXBlZCAvIFdyYXBwZWQgc3BlY2lhbHMhXG4gICAgY29uc3QgY2FuZGlkYXRlczogVGlsZURhdGFbXSA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuYm9hcmQuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHQgJiYgdC5raW5kID09PSAnY2FuZHknICYmIHQuc3BlY2lhbCA9PT0gJ25vbmUnICYmICF0LmNhZ2VkICYmIHQuYm9tYlRpbWVyID09PSAwKSB7XG4gICAgICAgICAgY2FuZGlkYXRlcy5wdXNoKHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIFBoYXNlci5VdGlscy5BcnJheS5TaHVmZmxlKGNhbmRpZGF0ZXMpO1xuICAgIGNvbnN0IHVwZ3JhZGVkID0gY2FuZGlkYXRlcy5zbGljZSgwLCAyKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHVwZ3JhZGVkLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0aWxlID0gdXBncmFkZWRbaV07XG4gICAgICBjb25zdCBuZXh0U3BlY2lhbDogU3BlY2lhbFR5cGUgPVxuICAgICAgICBpID09PSAwID8gKE1hdGgucmFuZG9tKCkgPCAwLjUgPyAnc3RyaXBlZF9oJyA6ICdzdHJpcGVkX3YnKSA6ICd3cmFwcGVkJztcbiAgICAgIHRpbGUuc3BlY2lhbCA9IG5leHRTcGVjaWFsO1xuICAgICAgY29uc3QgdmlzID0gdGhpcy52aXN1YWxzLmdldCh0aWxlLmlkKTtcbiAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0WCA9IHZpcy5jb250YWluZXIueDtcbiAgICAgICAgY29uc3QgdGFyZ2V0WSA9IHZpcy5jb250YWluZXIueTtcbiAgICAgICAgY29uc3QgY29tZXRDb2xvciA9IGkgPT09IDAgPyAweDQ4ZjBmZiA6IDB4ZmY2OWI4O1xuICAgICAgICB0aGlzLmxhdW5jaEdsb3dpbmdUcmFpbChjZW50ZXJYLCBjZW50ZXJZLCB0YXJnZXRYLCB0YXJnZXRZLCBjb21ldENvbG9yLCAyNDAgKyBpICogNzUsICgpID0+IHtcbiAgICAgICAgICBpZiAoIXZpcy5jb250YWluZXIuYWN0aXZlKSByZXR1cm47XG4gICAgICAgICAgdmlzLnNwZWNpYWwgPSB0aWxlLnNwZWNpYWw7XG4gICAgICAgICAgdGhpcy5yZWZyZXNoQ2FuZHlPdmVybGF5cyh2aXMpO1xuICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDg1LCAwLjAwMyk7XG5cbiAgICAgICAgICBjb25zdCB0aWxlSGV4ID0gQ0FORFlfQ0FUQUxPR1t0aWxlLmNvbG9yXS5oZXg7XG4gICAgICAgICAgdGhpcy5zcGFya2xlRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQoMHhmZmVhNzApO1xuICAgICAgICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodGFyZ2V0WCwgdGFyZ2V0WSwgMTQpO1xuICAgICAgICAgIHRoaXMuc2hhcmRFbWl0dGVyLnNldFBhcnRpY2xlVGludCh0aWxlSGV4KTtcbiAgICAgICAgICB0aGlzLnNoYXJkRW1pdHRlci5lbWl0UGFydGljbGVBdCh0YXJnZXRYLCB0YXJnZXRZLCA4KTtcblxuICAgICAgICAgIGNvbnN0IG1pbmlSaW5nID0gdGhpcy5hZGQuY2lyY2xlKHRhcmdldFgsIHRhcmdldFksIHRoaXMuY2VsbFNpemUgKiAwLjI1LCBjb21ldENvbG9yLCAwLjE1KTtcbiAgICAgICAgICBtaW5pUmluZy5zZXRTdHJva2VTdHlsZSgzLCAweGZmZmZmZiwgMC45NSk7XG4gICAgICAgICAgbWluaVJpbmcuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgICAgICAgdGhpcy5meExheWVyLmFkZChtaW5pUmluZyk7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IG1pbmlSaW5nLFxuICAgICAgICAgICAgc2NhbGVYOiAyLjMsXG4gICAgICAgICAgICBzY2FsZVk6IDIuMyxcbiAgICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IG1pbmlSaW5nLmRlc3Ryb3koKSxcbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgc2NhbGVYOiAxLjMyLFxuICAgICAgICAgICAgc2NhbGVZOiAxLjMyLFxuICAgICAgICAgICAgZHVyYXRpb246IDE3MCxcbiAgICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNTQwLCAoKSA9PiB0aGlzLmZpbmlzaFR1cm4oKSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaEJsaXR6UnVuKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5ibGl0ekhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5ibGl0ekhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICAgIHRoaXMud29uID0gdHJ1ZTtcbiAgICB0aGlzLmZhaWxSZWFzb24gPSAndGltZSc7XG4gICAgdGhpcy5zdGFyc0Vhcm5lZCA9IHRoaXMuY29tcHV0ZVN0YXJzKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmJ1c3kgPSBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U3RhZ2VDbGVhcigpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgdGhpcy5vblN0YWdlUmVzdWx0Py4odHJ1ZSwgJ2JsaXR6JywgMCwgdGhpcy5zY29yZSwgdGhpcy5zdGFyc0Vhcm5lZCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFR1cm4oKTogdm9pZCB7XG4gICAgLy8gVGltZWQgQmxpdHogbW9kZTogY2hlY2sgY2xvY2sgaW5zdGVhZCBvZiBtb3ZlIGxpbWl0cyAvIHN0YWdlIG9iamVjdGl2ZXNcbiAgICBpZiAodGhpcy5tb2RlID09PSAnYmxpdHonKSB7XG4gICAgICBpZiAodGhpcy50aW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoQmxpdHpSdW4oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5lbnN1cmVQbGF5YWJsZUJvYXJkKCk7XG4gICAgICB0aGlzLmJ1c3kgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMS4gQ2hlY2sgQ2FtcGFpZ24gVmljdG9yeSBmaXJzdFxuICAgIGlmICh0aGlzLmFyZU9iamVjdGl2ZXNDb21wbGV0ZSgpKSB7XG4gICAgICBjb25zdCBtb3ZlQm9udXMgPSB0aGlzLm1vdmVzTGVmdCAqIDE1MDtcbiAgICAgIHRoaXMuYWRkU2NvcmUobW92ZUJvbnVzKTtcbiAgICAgIHRoaXMud29uID0gdHJ1ZTtcbiAgICAgIHRoaXMuZmFpbFJlYXNvbiA9ICdub25lJztcbiAgICAgIHRoaXMuc3RhcnNFYXJuZWQgPSB0aGlzLmNvbXB1dGVTdGFycyh0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuYnVzeSA9IGZhbHNlO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVN0YWdlQ2xlYXIoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB0aGlzLm9uU3RhZ2VSZXN1bHQ/Lih0cnVlLCAnY2FtcGFpZ24nLCB0aGlzLnN0YWdlQ29uZmlnLnN0YWdlLCB0aGlzLnNjb3JlLCB0aGlzLnN0YXJzRWFybmVkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBUaWNrIENvdW50ZG93biBCb21ic1xuICAgIGNvbnN0IGJvbWJUaWNrID0gdGhpcy5ib2FyZC50aWNrQm9tYnMoKTtcbiAgICBmb3IgKGNvbnN0IGJ0IG9mIGJvbWJUaWNrLnRpY2tlZCkge1xuICAgICAgY29uc3QgdmlzID0gdGhpcy52aXN1YWxzLmdldChidC5pZCk7XG4gICAgICBpZiAodmlzKSB7XG4gICAgICAgIHZpcy5ib21iVGltZXIgPSBidC5ib21iVGltZXI7XG4gICAgICAgIHRoaXMucmVmcmVzaENhbmR5T3ZlcmxheXModmlzKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJvbWJUaWNrLmV4cGxvZGVkLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGJvb21UaWxlID0gYm9tYlRpY2suZXhwbG9kZWRbMF07XG4gICAgICBjb25zdCBib29tUG9zID0gdGhpcy5jZWxsVG9Xb3JsZChib29tVGlsZS5yb3csIGJvb21UaWxlLmNvbCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5Qm9tYkV4cGxvZGUoKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDMyMCwgMC4wMTQpO1xuICAgICAgdGhpcy5wdWxzZUJvYXJkUmltKDB4ZmYyZTU1LCAxLjAsIDYwMCk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGJvb21Qb3MueCwgYm9vbVBvcy55IC0gMTIsICdCT09NIScsICcjZmY0ZDZkJywgMzYsIHRydWUpO1xuICAgICAgdGhpcy5zcGFya2xlRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQoMHhmZjJlNTUpO1xuICAgICAgdGhpcy5zcGFya2xlRW1pdHRlci5lbWl0UGFydGljbGVBdChib29tUG9zLngsIGJvb21Qb3MueSwgMjQpO1xuXG4gICAgICB0aGlzLndvbiA9IGZhbHNlO1xuICAgICAgdGhpcy5mYWlsUmVhc29uID0gJ2JvbWInO1xuICAgICAgdGhpcy5zdGFyc0Vhcm5lZCA9IDA7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmJ1c3kgPSBmYWxzZTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTdGFnZUZhaWwoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB0aGlzLm9uU3RhZ2VSZXN1bHQ/LihmYWxzZSwgJ2NhbXBhaWduJywgdGhpcy5zdGFnZUNvbmZpZy5zdGFnZSwgdGhpcy5zY29yZSwgMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChib21iVGljay5taW5UaW1lciAhPT0gbnVsbCAmJiBib21iVGljay5taW5UaW1lciA8PSAzKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5Qm9tYlRpY2soKTtcbiAgICB9XG5cbiAgICAvLyAzLiBTcHJlYWRpbmcgU3lydXAgQmxvY2tlcnMgKHNwcmVhZHMgdG8gMSBhZGphY2VudCBjZWxsIGlmIG5vIHN5cnVwIHdhcyBjbGVhcmVkIHRoaXMgdHVybilcbiAgICBpZiAoIXRoaXMuc3lydXBDbGVhcmVkVGhpc1R1cm4gJiYgdGhpcy5ib2FyZC5jb3VudFN5cnVwVGlsZXMoKSA+IDApIHtcbiAgICAgIGNvbnN0IHNwcmVhZCA9IHRoaXMuYm9hcmQuc3ByZWFkU3lydXAoKTtcbiAgICAgIGlmIChzcHJlYWQpIHtcbiAgICAgICAgY29uc3Qgb2xkVmlzID0gdGhpcy52aXN1YWxzLmdldChzcHJlYWQucmVwbGFjZWRUaWxlLmlkKTtcbiAgICAgICAgaWYgKG9sZFZpcykge1xuICAgICAgICAgIHRoaXMudmlzdWFscy5kZWxldGUoc3ByZWFkLnJlcGxhY2VkVGlsZS5pZCk7XG4gICAgICAgICAgb2xkVmlzLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgbmV3VmlzID0gdGhpcy5jcmVhdGVDYW5keVZpc3VhbChzcHJlYWQubmV3U3lydXApO1xuICAgICAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb1dvcmxkKHNwcmVhZC5uZXdTeXJ1cC5yb3csIHNwcmVhZC5uZXdTeXJ1cC5jb2wpO1xuICAgICAgICBuZXdWaXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICAgIG5ld1Zpcy5jb250YWluZXIuc2V0U2NhbGUoMC4yKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBuZXdWaXMuY29udGFpbmVyLFxuICAgICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuYXVkaW8/LnBsYXlTeXJ1cFNwcmVhZCgpO1xuICAgICAgICB0aGlzLnNoYXJkRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQoMHhjOTZiMmIpO1xuICAgICAgICB0aGlzLnNoYXJkRW1pdHRlci5lbWl0UGFydGljbGVBdChwb3MueCwgcG9zLnksIDUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIE9wdGlvbmFsIHBlcmlvZGljIGJvbWIgc3Bhd24gb24gQ291bnRkb3duIEJvbWIgc3RhZ2VzXG4gICAgY29uc3QgYm9tYkNmZyA9IHRoaXMuc3RhZ2VDb25maWcuc2V0dXA/LmJvbWJzO1xuICAgIGlmIChcbiAgICAgIGJvbWJDZmc/LnNwYXduSW50ZXJ2YWxNb3ZlcyAmJlxuICAgICAgdGhpcy5tb3Zlc1Rha2VuID4gMCAmJlxuICAgICAgdGhpcy5tb3Zlc1Rha2VuICUgYm9tYkNmZy5zcGF3bkludGVydmFsTW92ZXMgPT09IDBcbiAgICApIHtcbiAgICAgIGNvbnN0IHNwYXduZWQgPSB0aGlzLmJvYXJkLnNwYXduQm9tYihib21iQ2ZnLnNwYXduVGltZXIgPz8gMTAsIGJvbWJDZmcubWF4T25Cb2FyZCA/PyAyKTtcbiAgICAgIGlmIChzcGF3bmVkKSB7XG4gICAgICAgIGNvbnN0IHZpcyA9IHRoaXMudmlzdWFscy5nZXQoc3Bhd25lZC5pZCk7XG4gICAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgICB2aXMuYm9tYlRpbWVyID0gc3Bhd25lZC5ib21iVGltZXI7XG4gICAgICAgICAgdGhpcy5yZWZyZXNoQ2FuZHlPdmVybGF5cyh2aXMpO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgc2NhbGVYOiAxLjI1LFxuICAgICAgICAgICAgc2NhbGVZOiAxLjI1LFxuICAgICAgICAgICAgZHVyYXRpb246IDE1MCxcbiAgICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBDaGVjayBPdXQgb2YgTW92ZXNcbiAgICBpZiAodGhpcy5tb3Zlc0xlZnQgPD0gMCkge1xuICAgICAgdGhpcy53b24gPSBmYWxzZTtcbiAgICAgIHRoaXMuZmFpbFJlYXNvbiA9ICdtb3Zlcyc7XG4gICAgICB0aGlzLnN0YXJzRWFybmVkID0gMDtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuYnVzeSA9IGZhbHNlO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVN0YWdlRmFpbCgpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHRoaXMub25TdGFnZVJlc3VsdD8uKGZhbHNlLCAnY2FtcGFpZ24nLCB0aGlzLnN0YWdlQ29uZmlnLnN0YWdlLCB0aGlzLnNjb3JlLCAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyA2LiBFbnN1cmUgYm9hcmQgaGFzIGEgdmFsaWQgbW92ZVxuICAgIHRoaXMuZW5zdXJlUGxheWFibGVCb2FyZCgpO1xuXG4gICAgdGhpcy5idXN5ID0gZmFsc2U7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlUGxheWFibGVCb2FyZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYm9hcmQuZmluZEhpbnRNb3ZlKCkpIHtcbiAgICAgIHRoaXMuYm9hcmQuc2h1ZmZsZVVudGlsUGxheWFibGUoKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHRoaXMuYm9hcmRYICsgdGhpcy5ib2FyZFB4ICogMC41LFxuICAgICAgICB0aGlzLmJvYXJkWSArIHRoaXMuYm9hcmRQeCAqIDAuNSxcbiAgICAgICAgJ1NIVUZGTEUnLFxuICAgICAgICAnI2ZmOWFlMCcsXG4gICAgICAgIDI4XG4gICAgICApO1xuICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IEdSSURfU0laRTsgYysrKSB7XG4gICAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuYm9hcmQuZ3JpZFtyXVtjXTtcbiAgICAgICAgICBpZiAoIXRpbGUgfHwgdGlsZS5raW5kICE9PSAnY2FuZHknKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCB2aXMgPSB0aGlzLnZpc3VhbHMuZ2V0KHRpbGUuaWQpO1xuICAgICAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgICAgIHZpcy5jb2xvciA9IHRpbGUuY29sb3I7XG4gICAgICAgICAgICBpZiAodGlsZS5zcGVjaWFsICE9PSAncHJpc20nKSB7XG4gICAgICAgICAgICAgIHZpcy5zcHJpdGUuc2V0VGV4dHVyZShDQU5EWV9DQVRBTE9HW3RpbGUuY29sb3JdLmtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgICAgICBzY2FsZVg6IDAuNyxcbiAgICAgICAgICAgICAgc2NhbGVZOiAwLjcsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZFNjb3JlKHBvaW50czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSArPSBwb2ludHM7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2JsaXR6Jykge1xuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJsaXR6SGlnaFNjb3JlKSB0aGlzLmJsaXR6SGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkgdGhpcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IG9iaiBvZiB0aGlzLm9iamVjdGl2ZXMpIHtcbiAgICAgIGlmIChvYmoua2luZCA9PT0gJ3Njb3JlJykgb2JqLmN1cnJlbnQgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5jcmVtZW50T2JqZWN0aXZlKGtpbmQ6IFN0YWdlT2JqZWN0aXZlWydraW5kJ10sIGFtb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBvYmogb2YgdGhpcy5vYmplY3RpdmVzKSB7XG4gICAgICBpZiAob2JqLmtpbmQgPT09IGtpbmQpIHtcbiAgICAgICAgb2JqLmN1cnJlbnQgKz0gYW1vdW50O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXJlT2JqZWN0aXZlc0NvbXBsZXRlKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdibGl0eicgfHwgdGhpcy5vYmplY3RpdmVzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLm9iamVjdGl2ZXMuZXZlcnkoKG8pID0+IG8uY3VycmVudCA+PSBvLnRhcmdldCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVTdGFycyhzY29yZTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICBjb25zdCBbczEsIHMyLCBzM10gPSB0aGlzLnN0YWdlQ29uZmlnLnN0YXJUaHJlc2hvbGRzO1xuICAgIGlmIChzY29yZSA+PSBzMykgcmV0dXJuIDM7XG4gICAgaWYgKHNjb3JlID49IHMyKSByZXR1cm4gMjtcbiAgICBpZiAoc2NvcmUgPj0gczEpIHJldHVybiAxO1xuICAgIHJldHVybiAxO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5U3BlY2lhbEVmZmVjdChmeDogU3BlY2lhbFRyaWdnZXJFZmZlY3QpOiB2b2lkIHtcbiAgICBjb25zdCBwb3MgPSB0aGlzLmNlbGxUb1dvcmxkKGZ4LnJvdywgZnguY29sKTtcbiAgICBjb25zdCBoZXggPSBDQU5EWV9DQVRBTE9HW2Z4LmNvbG9yXT8uaGV4ID8/IDB4ZmZmZmZmO1xuXG4gICAgaWYgKGZ4LmtpbmQgPT09ICdzdHJpcGVkX2gnIHx8IGZ4LmtpbmQgPT09ICdzdHJpcGVkX3YnIHx8IGZ4LmtpbmQgPT09ICdtZWdhX2Nyb3NzJykge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVN0cmlwZUJsYXN0KCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMjAsIDAuMDA0KTtcbiAgICAgIGNvbnN0IGRyYXdCZWFtID0gKGhvcml6b250YWw6IGJvb2xlYW4sIG9mZnNldENlbGxzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3QgYmVhbSA9IHRoaXMuYWRkLnJlY3RhbmdsZShcbiAgICAgICAgICBob3Jpem9udGFsID8gdGhpcy5ib2FyZFggKyB0aGlzLmJvYXJkUHggKiAwLjUgOiBwb3MueCArIG9mZnNldENlbGxzICogdGhpcy5jZWxsU2l6ZSxcbiAgICAgICAgICBob3Jpem9udGFsID8gcG9zLnkgKyBvZmZzZXRDZWxscyAqIHRoaXMuY2VsbFNpemUgOiB0aGlzLmJvYXJkWSArIHRoaXMuYm9hcmRQeCAqIDAuNSxcbiAgICAgICAgICBob3Jpem9udGFsID8gdGhpcy5ib2FyZFB4IDogdGhpcy5jZWxsU2l6ZSAqIDAuNTUsXG4gICAgICAgICAgaG9yaXpvbnRhbCA/IHRoaXMuY2VsbFNpemUgKiAwLjU1IDogdGhpcy5ib2FyZFB4LFxuICAgICAgICAgIDB4ZmZmZmZmLFxuICAgICAgICAgIDAuOVxuICAgICAgICApO1xuICAgICAgICBiZWFtLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgICAgICB0aGlzLmZ4TGF5ZXIuYWRkKGJlYW0pO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGJlYW0sXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgc2NhbGVYOiBob3Jpem9udGFsID8gMSA6IDIuMSxcbiAgICAgICAgICBzY2FsZVk6IGhvcml6b250YWwgPyAyLjEgOiAxLFxuICAgICAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJlYW0uZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH07XG5cbiAgICAgIGlmIChmeC5raW5kID09PSAnc3RyaXBlZF9oJykgZHJhd0JlYW0odHJ1ZSwgMCk7XG4gICAgICBlbHNlIGlmIChmeC5raW5kID09PSAnc3RyaXBlZF92JykgZHJhd0JlYW0oZmFsc2UsIDApO1xuICAgICAgZWxzZSB7XG4gICAgICAgIGZvciAoY29uc3QgbyBvZiBbLTEsIDAsIDFdKSB7XG4gICAgICAgICAgZHJhd0JlYW0odHJ1ZSwgbyk7XG4gICAgICAgICAgZHJhd0JlYW0oZmFsc2UsIG8pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChmeC5raW5kID09PSAnd3JhcHBlZCcgfHwgZngua2luZCA9PT0gJ21lZ2FfYm9tYicpIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlCb21iQmxhc3QoKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgZngua2luZCA9PT0gJ21lZ2FfYm9tYicgPyAwLjAxMSA6IDAuMDA3KTtcbiAgICAgIGNvbnN0IG1heFIgPSB0aGlzLmNlbGxTaXplICogKGZ4LmtpbmQgPT09ICdtZWdhX2JvbWInID8gMi44IDogMS44KTtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUocG9zLngsIHBvcy55LCB0aGlzLmNlbGxTaXplICogMC4zNSwgaGV4LCAwLjQ1KTtcbiAgICAgIHJpbmcuc2V0U3Ryb2tlU3R5bGUoNSwgMHhmZmY1OWQsIDEpO1xuICAgICAgcmluZy5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICAgIHRoaXMuZnhMYXllci5hZGQocmluZyk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgICBzY2FsZVg6IG1heFIgLyAodGhpcy5jZWxsU2l6ZSAqIDAuMzUpLFxuICAgICAgICBzY2FsZVk6IG1heFIgLyAodGhpcy5jZWxsU2l6ZSAqIDAuMzUpLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoZngua2luZCA9PT0gJ3ByaXNtJyB8fCBmeC5raW5kID09PSAncHJpc21fcHJpc20nKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5UHJpc21CbGFzdCgpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjQwLCAwLjAwOSk7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgICB0aGlzLmZ4TGF5ZXIuYWRkKGcpO1xuICAgICAgY29uc3QgdGFyZ2V0cyA9IGZ4LnRhcmdldHMgPz8gW107XG4gICAgICBnLmxpbmVTdHlsZSg0LCBmeC5raW5kID09PSAncHJpc21fcHJpc20nID8gMHhmZmZmZmYgOiBoZXgsIDAuOTUpO1xuICAgICAgZm9yIChjb25zdCB0IG9mIHRhcmdldHMpIHtcbiAgICAgICAgY29uc3QgdHAgPSB0aGlzLmNlbGxUb1dvcmxkKHQucm93LCB0LmNvbCk7XG4gICAgICAgIGcubGluZUJldHdlZW4ocG9zLngsIHBvcy55LCB0cC54LCB0cC55KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGcsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMzYwLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBnLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcHVsc2VCb2FyZFJpbShjb2xvcjogbnVtYmVyLCBpbnRlbnNpdHk6IG51bWJlciwgZHVyYXRpb25NczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFkID0gTWF0aC5tYXgoMTAsIE1hdGgucm91bmQodGhpcy5jZWxsU2l6ZSAqIDAuMTgpKTtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5ib2FyZFJ1c2hHbG93KTtcbiAgICB0aGlzLmJvYXJkUnVzaEdsb3cuY2xlYXIoKTtcbiAgICB0aGlzLmJvYXJkUnVzaEdsb3cubGluZVN0eWxlKDEyLCBjb2xvciwgMC4zMiAqIGludGVuc2l0eSk7XG4gICAgdGhpcy5ib2FyZFJ1c2hHbG93LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5ib2FyZFggLSBwYWQgLSAzLFxuICAgICAgdGhpcy5ib2FyZFkgLSBwYWQgLSAzLFxuICAgICAgdGhpcy5ib2FyZFB4ICsgcGFkICogMiArIDYsXG4gICAgICB0aGlzLmJvYXJkUHggKyBwYWQgKiAyICsgNixcbiAgICAgIDI1XG4gICAgKTtcbiAgICB0aGlzLmJvYXJkUnVzaEdsb3cubGluZVN0eWxlKDQsIDB4ZmZmZmZmLCAwLjg1ICogaW50ZW5zaXR5KTtcbiAgICB0aGlzLmJvYXJkUnVzaEdsb3cuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmJvYXJkWCAtIHBhZCxcbiAgICAgIHRoaXMuYm9hcmRZIC0gcGFkLFxuICAgICAgdGhpcy5ib2FyZFB4ICsgcGFkICogMixcbiAgICAgIHRoaXMuYm9hcmRQeCArIHBhZCAqIDIsXG4gICAgICAyMlxuICAgICk7XG4gICAgdGhpcy5ib2FyZFJ1c2hHbG93LnNldEFscGhhKDEpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmJvYXJkUnVzaEdsb3csXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiBkdXJhdGlvbk1zLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5ib2FyZFJ1c2hHbG93KSB0aGlzLmJvYXJkUnVzaEdsb3cuY2xlYXIoKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRQZXJpbWV0ZXJDZWxlYnJhdGlvbihjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFsweGZmNGZhMywgMHhmZmQ0NDcsIDB4NDhmMGZmLCAweDUyZjI5YiwgMHhjNzdkZmYsIDB4ZmY5YTFmXTtcbiAgICBjb25zdCBwYWQgPSBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCh0aGlzLmNlbGxTaXplICogMC4xOCkpO1xuICAgIGNvbnN0IGxlZnRYID0gdGhpcy5ib2FyZFggLSBwYWQ7XG4gICAgY29uc3QgcmlnaHRYID0gdGhpcy5ib2FyZFggKyB0aGlzLmJvYXJkUHggKyBwYWQ7XG4gICAgY29uc3QgdG9wWSA9IHRoaXMuYm9hcmRZIC0gcGFkO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB0aW50ID0gcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdO1xuICAgICAgbGV0IHB4OiBudW1iZXI7XG4gICAgICBsZXQgcHk6IG51bWJlcjtcbiAgICAgIGlmIChpICUgMyA9PT0gMCkge1xuICAgICAgICBweCA9IHRoaXMuYm9hcmRYICsgUGhhc2VyLk1hdGguQmV0d2VlbigxMiwgTWF0aC5tYXgoMjQsIHRoaXMuYm9hcmRQeCAtIDEyKSk7XG4gICAgICAgIHB5ID0gdG9wWTtcbiAgICAgIH0gZWxzZSBpZiAoaSAlIDMgPT09IDEpIHtcbiAgICAgICAgcHggPSBsZWZ0WDtcbiAgICAgICAgcHkgPSB0aGlzLmJvYXJkWSArIFBoYXNlci5NYXRoLkJldHdlZW4oMTYsIE1hdGgubWF4KDMyLCBNYXRoLnJvdW5kKHRoaXMuYm9hcmRQeCAqIDAuNzIpKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBweCA9IHJpZ2h0WDtcbiAgICAgICAgcHkgPSB0aGlzLmJvYXJkWSArIFBoYXNlci5NYXRoLkJldHdlZW4oMTYsIE1hdGgubWF4KDMyLCBNYXRoLnJvdW5kKHRoaXMuYm9hcmRQeCAqIDAuNzIpKSk7XG4gICAgICB9XG4gICAgICB0aGlzLmNvbmZldHRpRW1pdHRlci5zZXRQYXJ0aWNsZVRpbnQodGludCk7XG4gICAgICB0aGlzLmNvbmZldHRpRW1pdHRlci5lbWl0UGFydGljbGVBdChweCwgcHksIDEpO1xuICAgICAgaWYgKGkgJSAyID09PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIuc2V0UGFydGljbGVUaW50KHRpbnQpO1xuICAgICAgICB0aGlzLnNwYXJrbGVFbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KHB4LCBweSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXVuY2hHbG93aW5nVHJhaWwoXG4gICAgZnJvbVg6IG51bWJlcixcbiAgICBmcm9tWTogbnVtYmVyLFxuICAgIHRvWDogbnVtYmVyLFxuICAgIHRvWTogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgZHVyYXRpb25NczogbnVtYmVyLFxuICAgIG9uQXJyaXZlPzogKCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBtaWRYID0gKGZyb21YICsgdG9YKSAqIDAuNSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTU2LCA1Nik7XG4gICAgY29uc3QgbWlkWSA9IE1hdGgubWluKGZyb21ZLCB0b1kpIC0gUGhhc2VyLk1hdGguQmV0d2VlbigzNiwgODYpO1xuXG4gICAgY29uc3Qgb3JiID0gdGhpcy5hZGQuaW1hZ2UoZnJvbVgsIGZyb21ZLCAnc3BhcmtsZV9kb3QnKS5zZXRUaW50KGNvbG9yKS5zZXRTY2FsZSgwLjY1KTtcbiAgICBvcmIuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgdGhpcy5meExheWVyLmFkZChvcmIpO1xuXG4gICAgY29uc3Qgc3RhdGUgPSB7IHQ6IDAgfTtcbiAgICBsZXQgbGFzdEVtaXRUID0gLTAuMTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBzdGF0ZSxcbiAgICAgIHQ6IDEsXG4gICAgICBkdXJhdGlvbjogZHVyYXRpb25NcyxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW5PdXQnLFxuICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgdSA9IDEgLSBzdGF0ZS50O1xuICAgICAgICBjb25zdCB4ID0gdSAqIHUgKiBmcm9tWCArIDIgKiB1ICogc3RhdGUudCAqIG1pZFggKyBzdGF0ZS50ICogc3RhdGUudCAqIHRvWDtcbiAgICAgICAgY29uc3QgeSA9IHUgKiB1ICogZnJvbVkgKyAyICogdSAqIHN0YXRlLnQgKiBtaWRZICsgc3RhdGUudCAqIHN0YXRlLnQgKiB0b1k7XG4gICAgICAgIG9yYi5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICAgICAgaWYgKHN0YXRlLnQgLSBsYXN0RW1pdFQgPj0gMC4wOCkge1xuICAgICAgICAgIGxhc3RFbWl0VCA9IHN0YXRlLnQ7XG4gICAgICAgICAgdGhpcy50cmFpbEVtaXR0ZXIuc2V0UGFydGljbGVUaW50KGNvbG9yKTtcbiAgICAgICAgICB0aGlzLnRyYWlsRW1pdHRlci5lbWl0UGFydGljbGVBdCh4LCB5LCAxKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy50cmFpbEVtaXR0ZXIuc2V0UGFydGljbGVUaW50KDB4ZmZmZmZmKTtcbiAgICAgICAgdGhpcy50cmFpbEVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodG9YLCB0b1ksIDIpO1xuICAgICAgICBvcmIuZGVzdHJveSgpO1xuICAgICAgICBvbkFycml2ZT8uKCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dChcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBzaXplUHg6IG51bWJlcixcbiAgICBjZWxlYnJhdG9yeSA9IGZhbHNlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7c2l6ZVB4fXB4YCxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMyYzBhNGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IGNlbGVicmF0b3J5ID8gOCA6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzUpO1xuXG4gICAgaWYgKGNlbGVicmF0b3J5KSB7XG4gICAgICB0eHQuc2V0U2NhbGUoMC40NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICAgIHNjYWxlWDogMS4xOCxcbiAgICAgICAgc2NhbGVZOiAxLjE4LFxuICAgICAgICBkdXJhdGlvbjogMTUwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICAgICAgICB5OiB5IC0gNTQsXG4gICAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICAgIHNjYWxlWDogMS4wLFxuICAgICAgICAgICAgc2NhbGVZOiAxLjAsXG4gICAgICAgICAgICBkdXJhdGlvbjogNjQwLFxuICAgICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICAgIHk6IHkgLSA0OCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlWDogMS4xNSxcbiAgICAgICAgc2NhbGVZOiAxLjE1LFxuICAgICAgICBkdXJhdGlvbjogNzgwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGF2ZXJhZ2VXb3JsZFBvcyhjZWxsczogQ2VsbFBvc1tdKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBpZiAoY2VsbHMubGVuZ3RoID09PSAwKSB7XG4gICAgICByZXR1cm4geyB4OiB0aGlzLmJvYXJkWCArIHRoaXMuYm9hcmRQeCAqIDAuNSwgeTogdGhpcy5ib2FyZFkgKyB0aGlzLmJvYXJkUHggKiAwLjUgfTtcbiAgICB9XG4gICAgbGV0IHN4ID0gMDtcbiAgICBsZXQgc3kgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiBjZWxscykge1xuICAgICAgY29uc3QgdyA9IHRoaXMuY2VsbFRvV29ybGQocC5yb3csIHAuY29sKTtcbiAgICAgIHN4ICs9IHcueDtcbiAgICAgIHN5ICs9IHcueTtcbiAgICB9XG4gICAgcmV0dXJuIHsgeDogc3ggLyBjZWxscy5sZW5ndGgsIHk6IHN5IC8gY2VsbHMubGVuZ3RoIH07XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm9uU3RhdGVDaGFuZ2U/Lih0aGlzLmdldFNuYXBzaG90KCksIHRoaXMuc3RhZ2VDb25maWcudGl0bGUpO1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgQ2FuZHlDb2xvciA9IDAgfCAxIHwgMiB8IDMgfCA0IHwgNTtcblxuZXhwb3J0IHR5cGUgU3BlY2lhbFR5cGUgPSAnbm9uZScgfCAnc3RyaXBlZF9oJyB8ICdzdHJpcGVkX3YnIHwgJ3dyYXBwZWQnIHwgJ3ByaXNtJztcblxuZXhwb3J0IHR5cGUgVGlsZUtpbmQgPSAnY2FuZHknIHwgJ2luZ3JlZGllbnQnIHwgJ3N5cnVwJztcblxuZXhwb3J0IHR5cGUgR2FtZU1vZGUgPSAnY2FtcGFpZ24nIHwgJ2JsaXR6JztcblxuZXhwb3J0IHR5cGUgRmFpbFJlYXNvbiA9ICdub25lJyB8ICdtb3ZlcycgfCAnYm9tYicgfCAndGltZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2FuZHlNZXRhIHtcbiAgY29sb3I6IENhbmR5Q29sb3I7XG4gIGtleTogc3RyaW5nO1xuICBuYW1lOiBzdHJpbmc7XG4gIGFzc2V0UGF0aDogc3RyaW5nO1xuICBoZXg6IG51bWJlcjtcbiAgY3NzSGV4OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBDQU5EWV9DQVRBTE9HOiByZWFkb25seSBDYW5keU1ldGFbXSA9IFtcbiAgeyBjb2xvcjogMCwga2V5OiAnY2FuZHlfcnVieScsIG5hbWU6ICdSdWJ5IEhlYXJ0JywgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvY2FuZHlfcnVieS5wbmcnLCBoZXg6IDB4ZmYyZTU1LCBjc3NIZXg6ICcjZmYyZTU1JyB9LFxuICB7IGNvbG9yOiAxLCBrZXk6ICdjYW5keV9hbWJlcicsIG5hbWU6ICdBbWJlciBTdGFyJywgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvY2FuZHlfYW1iZXIucG5nJywgaGV4OiAweGZmOWExZiwgY3NzSGV4OiAnI2ZmOWExZicgfSxcbiAgeyBjb2xvcjogMiwga2V5OiAnY2FuZHlfZW1lcmFsZCcsIG5hbWU6ICdFbWVyYWxkIERyb3AnLCBhc3NldFBhdGg6ICdhc3NldHMvc3ByaXRlcy9jYW5keV9lbWVyYWxkLnBuZycsIGhleDogMHgyZGU4NTUsIGNzc0hleDogJyMyZGU4NTUnIH0sXG4gIHsgY29sb3I6IDMsIGtleTogJ2NhbmR5X3NhcHBoaXJlJywgbmFtZTogJ1NhcHBoaXJlIEdlbScsIGFzc2V0UGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2NhbmR5X3NhcHBoaXJlLnBuZycsIGhleDogMHgyMGE4ZmYsIGNzc0hleDogJyMyMGE4ZmYnIH0sXG4gIHsgY29sb3I6IDQsIGtleTogJ2NhbmR5X2FtZXRoeXN0JywgbmFtZTogJ0FtZXRoeXN0IEhleCcsIGFzc2V0UGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2NhbmR5X2FtZXRoeXN0LnBuZycsIGhleDogMHhiMDQyZmYsIGNzc0hleDogJyNiMDQyZmYnIH0sXG4gIHsgY29sb3I6IDUsIGtleTogJ2NhbmR5X2NpdHJpbmUnLCBuYW1lOiAnQ2l0cmluZSBCZWFuJywgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvY2FuZHlfY2l0cmluZS5wbmcnLCBoZXg6IDB4ZmZlNDJlLCBjc3NIZXg6ICcjZmZlNDJlJyB9LFxuXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFBSSVNNX0FTU0VUID0ge1xuICBrZXk6ICdjYW5keV9wcmlzbScsXG4gIGFzc2V0UGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2NhbmR5X3ByaXNtLnBuZycsXG59O1xuXG5leHBvcnQgY29uc3QgSU5HUkVESUVOVF9BU1NFVCA9IHtcbiAga2V5OiAnaW5ncmVkaWVudF9jaGVycnknLFxuICBhc3NldFBhdGg6ICdhc3NldHMvc3ByaXRlcy9pbmdyZWRpZW50X2NoZXJyeS5wbmcnLFxufTtcblxuZXhwb3J0IGNvbnN0IFNZUlVQX0FTU0VUID0ge1xuICBrZXk6ICdibG9ja2VyX3N5cnVwJyxcbiAgYXNzZXRQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvYmxvY2tlcl9zeXJ1cC5wbmcnLFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBUaWxlRGF0YSB7XG4gIGlkOiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICBjb2w6IG51bWJlcjtcbiAga2luZDogVGlsZUtpbmQ7XG4gIGNvbG9yOiBDYW5keUNvbG9yOyAvLyBGb3IgcHJpc20vaW5ncmVkaWVudC9zeXJ1cCwgaG9sZHMgMCBhcyBwbGFjZWhvbGRlclxuICBzcGVjaWFsOiBTcGVjaWFsVHlwZTtcbiAgY2FnZWQ6IGJvb2xlYW47XG4gIGJvbWJUaW1lcjogbnVtYmVyOyAvLyAwID0gbm90IGEgYm9tYiwgPjAgPSBtb3ZlcyByZW1haW5pbmcgYmVmb3JlIGRldG9uYXRpb25cbn1cblxuZXhwb3J0IHR5cGUgT2JqZWN0aXZlS2luZCA9ICdzY29yZScgfCAnY29sbGVjdCcgfCAnZnJvc3QnIHwgJ2NhZ2UnIHwgJ2luZ3JlZGllbnQnIHwgJ3N5cnVwJztcblxuZXhwb3J0IGludGVyZmFjZSBTdGFnZU9iamVjdGl2ZSB7XG4gIGtpbmQ6IE9iamVjdGl2ZUtpbmQ7XG4gIGNvbG9yPzogQ2FuZHlDb2xvcjtcbiAgdGFyZ2V0OiBudW1iZXI7XG4gIGN1cnJlbnQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTdGFnZUJvYXJkU2V0dXAge1xuICBmcm9zdD86IEFycmF5PHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyOyBsYXllcnM6IDEgfCAyIH0+O1xuICBjYWdlcz86IEFycmF5PHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0+O1xuICBzeXJ1cD86IEFycmF5PHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0+O1xuICBpbmdyZWRpZW50cz86IHtcbiAgICBpbml0aWFsOiBBcnJheTx7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlciB9PjtcbiAgICB0b3RhbFRvU3Bhd246IG51bWJlcjtcbiAgICBtYXhPbkJvYXJkOiBudW1iZXI7XG4gIH07XG4gIGJvbWJzPzoge1xuICAgIGluaXRpYWw6IEFycmF5PHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyOyB0aW1lcjogbnVtYmVyIH0+O1xuICAgIHNwYXduSW50ZXJ2YWxNb3Zlcz86IG51bWJlcjtcbiAgICBzcGF3blRpbWVyPzogbnVtYmVyO1xuICAgIG1heE9uQm9hcmQ/OiBudW1iZXI7XG4gIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3RhZ2VDb25maWcge1xuICBzdGFnZTogbnVtYmVyO1xuICB0aXRsZTogc3RyaW5nO1xuICBjaGFsbGVuZ2VUYWc6IHN0cmluZztcbiAgbW92ZXM6IG51bWJlcjtcbiAgbnVtQ29sb3JzOiBudW1iZXI7IC8vIDUgb3IgNlxuICBzdGFyVGhyZXNob2xkczogW251bWJlciwgbnVtYmVyLCBudW1iZXJdO1xuICBvYmplY3RpdmVzOiBBcnJheTx7IGtpbmQ6IE9iamVjdGl2ZUtpbmQ7IGNvbG9yPzogQ2FuZHlDb2xvcjsgdGFyZ2V0OiBudW1iZXIgfT47XG4gIHNldHVwPzogU3RhZ2VCb2FyZFNldHVwO1xufVxuXG5leHBvcnQgdHlwZSBHYW1lU2NyZWVuID0gJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZURhdGEge1xuICBzY2hlbWFWZXJzaW9uOiBudW1iZXI7XG4gIHVubG9ja2VkU3RhZ2U6IG51bWJlcjtcbiAgaGlnaFNjb3JlOiBudW1iZXI7XG4gIGJsaXR6SGlnaFNjb3JlOiBudW1iZXI7XG4gIHN0YWdlU3RhcnM6IFJlY29yZDxzdHJpbmcsIG51bWJlcj47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46IEdhbWVTY3JlZW47XG4gIG1vZGU6IEdhbWVNb2RlO1xuICBzdGFnZTogbnVtYmVyO1xuICBzY29yZTogbnVtYmVyO1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmxpdHpIaWdoU2NvcmU6IG51bWJlcjtcbiAgbW92ZXNMZWZ0OiBudW1iZXI7XG4gIHRpbWVMZWZ0OiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIHN1Z2FyUnVzaDogbnVtYmVyO1xuICBjb21ibzogbnVtYmVyO1xuICB3b246IGJvb2xlYW47XG4gIGZhaWxSZWFzb246IEZhaWxSZWFzb247XG4gIHN0YXJzRWFybmVkOiBudW1iZXI7XG4gIGJ1c3k6IGJvb2xlYW47XG4gIG9iamVjdGl2ZXM6IFN0YWdlT2JqZWN0aXZlW107XG4gIGZyb3N0UmVtYWluaW5nOiBudW1iZXI7XG4gIGNhZ2VzUmVtYWluaW5nOiBudW1iZXI7XG4gIHN5cnVwQ291bnQ6IG51bWJlcjtcbiAgbWluQm9tYlRpbWVyOiBudW1iZXIgfCBudWxsO1xuICBwbGF5ZXI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIHN0YXJ0U3RhZ2Uoc3RhZ2U/OiBudW1iZXIpOiB2b2lkO1xuICBzdGFydEJsaXR6KCk6IHZvaWQ7XG4gIHRyaWdnZXJWYWxpZE1vdmUoKTogYm9vbGVhbjtcbiAgdHJpZ2dlclN1Z2FyUnVzaCgpOiBib29sZWFuO1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ2FuZHlDb2xvciwgU3BlY2lhbFR5cGUsIFN0YWdlQm9hcmRTZXR1cCwgVGlsZURhdGEsIFRpbGVLaW5kIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHUklEX1NJWkUgPSA4O1xuXG5leHBvcnQgaW50ZXJmYWNlIENlbGxQb3Mge1xuICByb3c6IG51bWJlcjtcbiAgY29sOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3BlY2lhbENyZWF0aW9uIHtcbiAgcm93OiBudW1iZXI7XG4gIGNvbDogbnVtYmVyO1xuICBjb2xvcjogQ2FuZHlDb2xvcjtcbiAgc3BlY2lhbDogU3BlY2lhbFR5cGU7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3BlY2lhbFRyaWdnZXJFZmZlY3Qge1xuICBraW5kOiAnc3RyaXBlZF9oJyB8ICdzdHJpcGVkX3YnIHwgJ3dyYXBwZWQnIHwgJ3ByaXNtJyB8ICdtZWdhX2Nyb3NzJyB8ICdtZWdhX2JvbWInIHwgJ3ByaXNtX3ByaXNtJztcbiAgcm93OiBudW1iZXI7XG4gIGNvbDogbnVtYmVyO1xuICBjb2xvcjogQ2FuZHlDb2xvcjtcbiAgdGFyZ2V0cz86IENlbGxQb3NbXTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNYXRjaFJlc29sdXRpb24ge1xuICBjbGVhcmVkOiBDZWxsUG9zW107XG4gIG1hdGNoZWRDZWxsczogQ2VsbFBvc1tdOyAvLyBDZWxscyB0aGF0IGZvcm1lZCBkaXJlY3QgY29sb3IgbWF0Y2hlcyAoZm9yIGFkamFjZW50IHN5cnVwIGNsZWFyaW5nKVxuICBjcmVhdGVkU3BlY2lhbHM6IFNwZWNpYWxDcmVhdGlvbltdO1xuICBlZmZlY3RzOiBTcGVjaWFsVHJpZ2dlckVmZmVjdFtdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIENsZWFyT3V0Y29tZSB7XG4gIHJlbW92ZWRUaWxlczogVGlsZURhdGFbXTtcbiAgY2xlYXJlZFN5cnVwOiBUaWxlRGF0YVtdO1xuICBicm9rZW5DYWdlczogVGlsZURhdGFbXTtcbiAgZnJvc3RIaXRzOiBBcnJheTx7IHJvdzogbnVtYmVyOyBjb2w6IG51bWJlcjsgcmVtYWluaW5nOiBudW1iZXIgfT47XG4gIHVwZ3JhZGVkRXhpc3RpbmdTcGVjaWFsczogVGlsZURhdGFbXTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBEcm9wTW92ZSB7XG4gIHRpbGU6IFRpbGVEYXRhO1xuICBmcm9tUm93OiBudW1iZXI7XG4gIHRvUm93OiBudW1iZXI7XG4gIGNvbDogbnVtYmVyO1xuICBpc05ldzogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBCb21iVGlja1Jlc3VsdCB7XG4gIHRpY2tlZDogVGlsZURhdGFbXTtcbiAgZXhwbG9kZWQ6IFRpbGVEYXRhW107XG4gIG1pblRpbWVyOiBudW1iZXIgfCBudWxsO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFN5cnVwU3ByZWFkUmVzdWx0IHtcbiAgcmVwbGFjZWRUaWxlOiBUaWxlRGF0YTtcbiAgbmV3U3lydXA6IFRpbGVEYXRhO1xufVxuXG5jb25zdCBPUlRIT19ESVJTOiBSZWFkb25seUFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW1xuICBbLTEsIDBdLFxuICBbMSwgMF0sXG4gIFswLCAtMV0sXG4gIFswLCAxXSxcbl07XG5cbmV4cG9ydCBjbGFzcyBNYXRjaEJvYXJkIHtcbiAgcHVibGljIHJlYWRvbmx5IHJvd3MgPSBHUklEX1NJWkU7XG4gIHB1YmxpYyByZWFkb25seSBjb2xzID0gR1JJRF9TSVpFO1xuICBwdWJsaWMgZ3JpZDogKFRpbGVEYXRhIHwgbnVsbClbXVtdID0gW107XG4gIHB1YmxpYyBmcm9zdEdyaWQ6IG51bWJlcltdW10gPSBbXTtcbiAgcHVibGljIG51bUNvbG9ycyA9IDU7XG4gIHB1YmxpYyBpbmdyZWRpZW50c1RvU3Bhd24gPSAwO1xuICBwdWJsaWMgbWF4SW5ncmVkaWVudHNPbkJvYXJkID0gMjtcbiAgcHVibGljIGhhc0luZ3JlZGllbnRzID0gZmFsc2U7XG4gIHByaXZhdGUgbmV4dElkID0gMTtcblxuICBwdWJsaWMgaW5pdChudW1Db2xvcnM6IG51bWJlciwgc2V0dXA/OiBTdGFnZUJvYXJkU2V0dXApOiB2b2lkIHtcbiAgICB0aGlzLm51bUNvbG9ycyA9IE1hdGgubWF4KDQsIE1hdGgubWluKDYsIG51bUNvbG9ycykpO1xuICAgIHRoaXMuZ3JpZCA9IEFycmF5LmZyb20oeyBsZW5ndGg6IHRoaXMucm93cyB9LCAoKSA9PiBBcnJheTxUaWxlRGF0YSB8IG51bGw+KHRoaXMuY29scykuZmlsbChudWxsKSk7XG4gICAgdGhpcy5mcm9zdEdyaWQgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiB0aGlzLnJvd3MgfSwgKCkgPT4gQXJyYXk8bnVtYmVyPih0aGlzLmNvbHMpLmZpbGwoMCkpO1xuICAgIHRoaXMuaW5ncmVkaWVudHNUb1NwYXduID0gMDtcbiAgICB0aGlzLm1heEluZ3JlZGllbnRzT25Cb2FyZCA9IDI7XG4gICAgdGhpcy5oYXNJbmdyZWRpZW50cyA9IGZhbHNlO1xuXG4gICAgLy8gMS4gQXBwbHkgZnJvc3QgbGF5ZXIgbGF5b3V0XG4gICAgaWYgKHNldHVwPy5mcm9zdCkge1xuICAgICAgZm9yIChjb25zdCBmIG9mIHNldHVwLmZyb3N0KSB7XG4gICAgICAgIGlmICh0aGlzLmluQm91bmRzKGYucm93LCBmLmNvbCkpIHtcbiAgICAgICAgICB0aGlzLmZyb3N0R3JpZFtmLnJvd11bZi5jb2xdID0gZi5sYXllcnM7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBGaWxsIGJvYXJkIHdpdGggbm9uLW1hdGNoaW5nIGNhbmRpZXMgYW5kIGFwcGx5IGNoYWxsZW5nZSB0aWxlc1xuICAgIGxldCBhdHRlbXB0cyA9IDA7XG4gICAgZG8ge1xuICAgICAgdGhpcy5maWxsV2l0aG91dEluaXRpYWxNYXRjaGVzKCk7XG4gICAgICB0aGlzLmFwcGx5U2V0dXBUaWxlcyhzZXR1cCk7XG4gICAgICBhdHRlbXB0cysrO1xuICAgIH0gd2hpbGUgKCF0aGlzLmZpbmRIaW50TW92ZSgpICYmIGF0dGVtcHRzIDwgMjUpO1xuXG4gICAgaWYgKCF0aGlzLmZpbmRIaW50TW92ZSgpKSB7XG4gICAgICB0aGlzLnNodWZmbGVVbnRpbFBsYXlhYmxlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVNldHVwVGlsZXMoc2V0dXA/OiBTdGFnZUJvYXJkU2V0dXApOiB2b2lkIHtcbiAgICBpZiAoIXNldHVwKSByZXR1cm47XG5cbiAgICAvLyBTeXJ1cCBibG9ja2Vyc1xuICAgIGlmIChzZXR1cC5zeXJ1cCkge1xuICAgICAgZm9yIChjb25zdCBzIG9mIHNldHVwLnN5cnVwKSB7XG4gICAgICAgIGlmICh0aGlzLmluQm91bmRzKHMucm93LCBzLmNvbCkpIHtcbiAgICAgICAgICB0aGlzLmdyaWRbcy5yb3ddW3MuY29sXSA9IHRoaXMuY3JlYXRlVGlsZShzLnJvdywgcy5jb2wsIDAsICdub25lJywgJ3N5cnVwJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcm9wLWRvd24gaW5ncmVkaWVudHNcbiAgICBpZiAoc2V0dXAuaW5ncmVkaWVudHMpIHtcbiAgICAgIHRoaXMuaGFzSW5ncmVkaWVudHMgPSB0cnVlO1xuICAgICAgdGhpcy5tYXhJbmdyZWRpZW50c09uQm9hcmQgPSBNYXRoLm1heCgxLCBzZXR1cC5pbmdyZWRpZW50cy5tYXhPbkJvYXJkKTtcbiAgICAgIGxldCBwbGFjZWQgPSAwO1xuICAgICAgZm9yIChjb25zdCBpbmcgb2Ygc2V0dXAuaW5ncmVkaWVudHMuaW5pdGlhbCkge1xuICAgICAgICBpZiAodGhpcy5pbkJvdW5kcyhpbmcucm93LCBpbmcuY29sKSAmJiBpbmcucm93IDwgdGhpcy5yb3dzIC0gMSkge1xuICAgICAgICAgIHRoaXMuZ3JpZFtpbmcucm93XVtpbmcuY29sXSA9IHRoaXMuY3JlYXRlVGlsZShpbmcucm93LCBpbmcuY29sLCAwLCAnbm9uZScsICdpbmdyZWRpZW50Jyk7XG4gICAgICAgICAgcGxhY2VkKys7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuaW5ncmVkaWVudHNUb1NwYXduID0gTWF0aC5tYXgoMCwgc2V0dXAuaW5ncmVkaWVudHMudG90YWxUb1NwYXduIC0gcGxhY2VkKTtcbiAgICB9XG5cbiAgICAvLyBTdWdhci1jYWdlZCBjYW5kaWVzXG4gICAgaWYgKHNldHVwLmNhZ2VzKSB7XG4gICAgICBmb3IgKGNvbnN0IGNnIG9mIHNldHVwLmNhZ2VzKSB7XG4gICAgICAgIGlmICh0aGlzLmluQm91bmRzKGNnLnJvdywgY2cuY29sKSkge1xuICAgICAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbY2cucm93XVtjZy5jb2xdO1xuICAgICAgICAgIGlmICh0aWxlICYmIHRpbGUua2luZCA9PT0gJ2NhbmR5Jykge1xuICAgICAgICAgICAgdGlsZS5jYWdlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ291bnRkb3duIGJvbWJzXG4gICAgaWYgKHNldHVwLmJvbWJzKSB7XG4gICAgICBmb3IgKGNvbnN0IGIgb2Ygc2V0dXAuYm9tYnMuaW5pdGlhbCkge1xuICAgICAgICBpZiAodGhpcy5pbkJvdW5kcyhiLnJvdywgYi5jb2wpKSB7XG4gICAgICAgICAgY29uc3QgdGlsZSA9IHRoaXMuZ3JpZFtiLnJvd11bYi5jb2xdO1xuICAgICAgICAgIGlmICh0aWxlICYmIHRpbGUua2luZCA9PT0gJ2NhbmR5JyAmJiAhdGlsZS5jYWdlZCkge1xuICAgICAgICAgICAgdGlsZS5ib21iVGltZXIgPSBNYXRoLm1heCgzLCBNYXRoLmZsb29yKGIudGltZXIpKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJhbmRvbUNvbG9yKCk6IENhbmR5Q29sb3Ige1xuICAgIHJldHVybiBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB0aGlzLm51bUNvbG9ycykgYXMgQ2FuZHlDb2xvcjtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGlsZShcbiAgICByb3c6IG51bWJlcixcbiAgICBjb2w6IG51bWJlcixcbiAgICBjb2xvcj86IENhbmR5Q29sb3IsXG4gICAgc3BlY2lhbDogU3BlY2lhbFR5cGUgPSAnbm9uZScsXG4gICAga2luZDogVGlsZUtpbmQgPSAnY2FuZHknLFxuICAgIGNhZ2VkID0gZmFsc2UsXG4gICAgYm9tYlRpbWVyID0gMFxuICApOiBUaWxlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiB0aGlzLm5leHRJZCsrLFxuICAgICAgcm93LFxuICAgICAgY29sLFxuICAgICAga2luZCxcbiAgICAgIGNvbG9yOiBjb2xvciA/PyB0aGlzLnJhbmRvbUNvbG9yKCksXG4gICAgICBzcGVjaWFsLFxuICAgICAgY2FnZWQsXG4gICAgICBib21iVGltZXIsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZmlsbFdpdGhvdXRJbml0aWFsTWF0Y2hlcygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuY29sczsgYysrKSB7XG4gICAgICAgIGxldCBjb2xvciA9IHRoaXMucmFuZG9tQ29sb3IoKTtcbiAgICAgICAgbGV0IGd1YXJkID0gMDtcbiAgICAgICAgd2hpbGUgKGd1YXJkIDwgMjApIHtcbiAgICAgICAgICBjb25zdCBtYXRjaExlZnQgPVxuICAgICAgICAgICAgYyA+PSAyICYmXG4gICAgICAgICAgICB0aGlzLmdyaWRbcl1bYyAtIDFdPy5raW5kID09PSAnY2FuZHknICYmXG4gICAgICAgICAgICB0aGlzLmdyaWRbcl1bYyAtIDJdPy5raW5kID09PSAnY2FuZHknICYmXG4gICAgICAgICAgICB0aGlzLmdyaWRbcl1bYyAtIDFdPy5jb2xvciA9PT0gY29sb3IgJiZcbiAgICAgICAgICAgIHRoaXMuZ3JpZFtyXVtjIC0gMl0/LmNvbG9yID09PSBjb2xvcjtcbiAgICAgICAgICBjb25zdCBtYXRjaFVwID1cbiAgICAgICAgICAgIHIgPj0gMiAmJlxuICAgICAgICAgICAgdGhpcy5ncmlkW3IgLSAxXVtjXT8ua2luZCA9PT0gJ2NhbmR5JyAmJlxuICAgICAgICAgICAgdGhpcy5ncmlkW3IgLSAyXVtjXT8ua2luZCA9PT0gJ2NhbmR5JyAmJlxuICAgICAgICAgICAgdGhpcy5ncmlkW3IgLSAxXVtjXT8uY29sb3IgPT09IGNvbG9yICYmXG4gICAgICAgICAgICB0aGlzLmdyaWRbciAtIDJdW2NdPy5jb2xvciA9PT0gY29sb3I7XG4gICAgICAgICAgaWYgKCFtYXRjaExlZnQgJiYgIW1hdGNoVXApIGJyZWFrO1xuICAgICAgICAgIGNvbG9yID0gdGhpcy5yYW5kb21Db2xvcigpO1xuICAgICAgICAgIGd1YXJkKys7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5ncmlkW3JdW2NdID0gdGhpcy5jcmVhdGVUaWxlKHIsIGMsIGNvbG9yLCAnbm9uZScsICdjYW5keScpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpbkJvdW5kcyhyOiBudW1iZXIsIGM6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIHJldHVybiByID49IDAgJiYgciA8IHRoaXMucm93cyAmJiBjID49IDAgJiYgYyA8IHRoaXMuY29scztcbiAgfVxuXG4gIHB1YmxpYyBpc0FkamFjZW50KGE6IENlbGxQb3MsIGI6IENlbGxQb3MpOiBib29sZWFuIHtcbiAgICByZXR1cm4gTWF0aC5hYnMoYS5yb3cgLSBiLnJvdykgKyBNYXRoLmFicyhhLmNvbCAtIGIuY29sKSA9PT0gMTtcbiAgfVxuXG4gIHB1YmxpYyBjYW5Td2FwQ2VsbChyOiBudW1iZXIsIGM6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5pbkJvdW5kcyhyLCBjKSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgaWYgKCF0aWxlKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRpbGUua2luZCA9PT0gJ3N5cnVwJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aWxlLmNhZ2VkKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgaXNTdGF0aW9uYXJ5VGlsZSh0aWxlOiBUaWxlRGF0YSB8IG51bGwpOiBib29sZWFuIHtcbiAgICBpZiAoIXRpbGUpIHJldHVybiBmYWxzZTtcbiAgICByZXR1cm4gdGlsZS5raW5kID09PSAnc3lydXAnIHx8IHRpbGUuY2FnZWQ7XG4gIH1cblxuICBwdWJsaWMgc3dhcFRpbGVzKGE6IENlbGxQb3MsIGI6IENlbGxQb3MpOiB2b2lkIHtcbiAgICBjb25zdCB0YSA9IHRoaXMuZ3JpZFthLnJvd11bYS5jb2xdO1xuICAgIGNvbnN0IHRiID0gdGhpcy5ncmlkW2Iucm93XVtiLmNvbF07XG4gICAgdGhpcy5ncmlkW2Eucm93XVthLmNvbF0gPSB0YjtcbiAgICB0aGlzLmdyaWRbYi5yb3ddW2IuY29sXSA9IHRhO1xuICAgIGlmICh0YSkge1xuICAgICAgdGEucm93ID0gYi5yb3c7XG4gICAgICB0YS5jb2wgPSBiLmNvbDtcbiAgICB9XG4gICAgaWYgKHRiKSB7XG4gICAgICB0Yi5yb3cgPSBhLnJvdztcbiAgICAgIHRiLmNvbCA9IGEuY29sO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBSZXNvbHZlcyBhIHBsYXllciBzd2FwIEFGVEVSIHN3YXBUaWxlcyhhLCBiKSBoYXMgYWxyZWFkeSBzd2FwcGVkIHRoZW0gaW4gdGhlIGdyaWQuXG4gICAqIEhhbmRsZXMgc3BlY2lhbCtzcGVjaWFsIGNvbWJvcywgcHJpc20rY29sb3Igc3dhcHMsIGFuZCBub3JtYWwgbWF0Y2gtMysgcnVucy5cbiAgICovXG4gIHB1YmxpYyByZXNvbHZlU3dhcChhOiBDZWxsUG9zLCBiOiBDZWxsUG9zKTogTWF0Y2hSZXNvbHV0aW9uIHwgbnVsbCB7XG4gICAgY29uc3QgdEEgPSB0aGlzLmdyaWRbYS5yb3ddW2EuY29sXTtcbiAgICBjb25zdCB0QiA9IHRoaXMuZ3JpZFtiLnJvd11bYi5jb2xdO1xuICAgIGlmICghdEEgfHwgIXRCKSByZXR1cm4gbnVsbDtcblxuICAgIC8vIFN5cnVwIG9yIGNhZ2VkIHRpbGVzIGNhbm5vdCBiZSBzd2FwcGVkIChleHRyYSBzYWZldHkgZ3VhcmQpXG4gICAgaWYgKHRBLmtpbmQgPT09ICdzeXJ1cCcgfHwgdEIua2luZCA9PT0gJ3N5cnVwJyB8fCB0QS5jYWdlZCB8fCB0Qi5jYWdlZCkge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuXG4gICAgY29uc3QgYm90aENhbmRpZXMgPSB0QS5raW5kID09PSAnY2FuZHknICYmIHRCLmtpbmQgPT09ICdjYW5keSc7XG5cbiAgICAvLyAxLiBTcGVjaWFsICsgU3BlY2lhbCBvciBQcmlzbSBzd2FwcyBhbHdheXMgYWN0aXZhdGUgKG9ubHkgYmV0d2VlbiB0d28gY2FuZGllcywgbm90IGluZ3JlZGllbnRzKVxuICAgIGlmIChib3RoQ2FuZGllcykge1xuICAgICAgY29uc3QgaXNQcmlzbUEgPSB0QS5zcGVjaWFsID09PSAncHJpc20nO1xuICAgICAgY29uc3QgaXNQcmlzbUIgPSB0Qi5zcGVjaWFsID09PSAncHJpc20nO1xuICAgICAgY29uc3QgaXNTcGVjQSA9IHRBLnNwZWNpYWwgIT09ICdub25lJztcbiAgICAgIGNvbnN0IGlzU3BlY0IgPSB0Qi5zcGVjaWFsICE9PSAnbm9uZSc7XG5cbiAgICAgIGlmIChpc1ByaXNtQSAmJiBpc1ByaXNtQikge1xuICAgICAgICBjb25zdCBjbGVhcmVkOiBDZWxsUG9zW10gPSBbXTtcbiAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5jb2xzOyBjKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgICAgICBpZiAoY2VsbCAmJiBjZWxsLmtpbmQgIT09ICdpbmdyZWRpZW50Jykge1xuICAgICAgICAgICAgICBjbGVhcmVkLnB1c2goeyByb3c6IHIsIGNvbDogYyB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAodGhpcy5mcm9zdEdyaWRbcl1bY10gPiAwKSB7XG4gICAgICAgICAgICAgIGNsZWFyZWQucHVzaCh7IHJvdzogciwgY29sOiBjIH0pO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIGNsZWFyZWQsXG4gICAgICAgICAgbWF0Y2hlZENlbGxzOiBbXSxcbiAgICAgICAgICBjcmVhdGVkU3BlY2lhbHM6IFtdLFxuICAgICAgICAgIGVmZmVjdHM6IFt7IGtpbmQ6ICdwcmlzbV9wcmlzbScsIHJvdzogYi5yb3csIGNvbDogYi5jb2wsIGNvbG9yOiAwLCB0YXJnZXRzOiBjbGVhcmVkIH1dLFxuICAgICAgICB9O1xuICAgICAgfVxuXG4gICAgICBpZiAoaXNQcmlzbUEgfHwgaXNQcmlzbUIpIHtcbiAgICAgICAgY29uc3QgcHJpc21Qb3MgPSBpc1ByaXNtQSA/IGEgOiBiO1xuICAgICAgICBjb25zdCBvdGhlclRpbGUgPSBpc1ByaXNtQSA/IHRCIDogdEE7XG4gICAgICAgIGNvbnN0IHRhcmdldENvbG9yID0gb3RoZXJUaWxlLmNvbG9yO1xuICAgICAgICBjb25zdCBjbGVhcmVkU2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgICAgIGNvbnN0IGVmZmVjdHM6IFNwZWNpYWxUcmlnZ2VyRWZmZWN0W10gPSBbXTtcbiAgICAgICAgY29uc3QgdGFyZ2V0czogQ2VsbFBvc1tdID0gW107XG5cbiAgICAgICAgY29uc3QgYWRkQ2VsbCA9IChyOiBudW1iZXIsIGM6IG51bWJlcikgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLmluQm91bmRzKHIsIGMpICYmIHRoaXMuZ3JpZFtyXVtjXSAmJiB0aGlzLmdyaWRbcl1bY10hLmtpbmQgIT09ICdpbmdyZWRpZW50Jykge1xuICAgICAgICAgICAgY2xlYXJlZFNldC5hZGQoYCR7cn0sJHtjfWApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBhZGRDZWxsKHByaXNtUG9zLnJvdywgcHJpc21Qb3MuY29sKTtcbiAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5jb2xzOyBjKyspIHtcbiAgICAgICAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgICAgICBpZiAodGlsZSAmJiB0aWxlLmtpbmQgPT09ICdjYW5keScgJiYgdGlsZS5jb2xvciA9PT0gdGFyZ2V0Q29sb3IgJiYgdGlsZS5zcGVjaWFsICE9PSAncHJpc20nKSB7XG4gICAgICAgICAgICAgIHRhcmdldHMucHVzaCh7IHJvdzogciwgY29sOiBjIH0pO1xuICAgICAgICAgICAgICBhZGRDZWxsKHIsIGMpO1xuICAgICAgICAgICAgICBpZiAoIXRpbGUuY2FnZWQpIHtcbiAgICAgICAgICAgICAgICBpZiAob3RoZXJUaWxlLnNwZWNpYWwgPT09ICdzdHJpcGVkX2gnIHx8IG90aGVyVGlsZS5zcGVjaWFsID09PSAnc3RyaXBlZF92Jykge1xuICAgICAgICAgICAgICAgICAgdGlsZS5zcGVjaWFsID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/ICdzdHJpcGVkX2gnIDogJ3N0cmlwZWRfdic7XG4gICAgICAgICAgICAgICAgfSBlbHNlIGlmIChvdGhlclRpbGUuc3BlY2lhbCA9PT0gJ3dyYXBwZWQnKSB7XG4gICAgICAgICAgICAgICAgICB0aWxlLnNwZWNpYWwgPSAnd3JhcHBlZCc7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGVmZmVjdHMucHVzaCh7IGtpbmQ6ICdwcmlzbScsIHJvdzogcHJpc21Qb3Mucm93LCBjb2w6IHByaXNtUG9zLmNvbCwgY29sb3I6IHRhcmdldENvbG9yLCB0YXJnZXRzIH0pO1xuICAgICAgICB0aGlzLmV4cGFuZFNwZWNpYWxDaGFpbihjbGVhcmVkU2V0LCBlZmZlY3RzKTtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBjbGVhcmVkOiBBcnJheS5mcm9tKGNsZWFyZWRTZXQpLm1hcChwYXJzZUtleSksXG4gICAgICAgICAgbWF0Y2hlZENlbGxzOiBbXSxcbiAgICAgICAgICBjcmVhdGVkU3BlY2lhbHM6IFtdLFxuICAgICAgICAgIGVmZmVjdHMsXG4gICAgICAgIH07XG4gICAgICB9XG5cbiAgICAgIGlmIChpc1NwZWNBICYmIGlzU3BlY0IpIHtcbiAgICAgICAgY29uc3QgY2xlYXJlZFNldCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgICAgICBjb25zdCBlZmZlY3RzOiBTcGVjaWFsVHJpZ2dlckVmZmVjdFtdID0gW107XG4gICAgICAgIGNvbnN0IGFkZENlbGwgPSAocjogbnVtYmVyLCBjOiBudW1iZXIpID0+IHtcbiAgICAgICAgICBpZiAoIXRoaXMuaW5Cb3VuZHMociwgYykpIHJldHVybjtcbiAgICAgICAgICBjb25zdCB0ID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICAgIGlmICgodCAmJiB0LmtpbmQgIT09ICdpbmdyZWRpZW50JykgfHwgdGhpcy5mcm9zdEdyaWRbcl1bY10gPiAwKSB7XG4gICAgICAgICAgICBjbGVhcmVkU2V0LmFkZChgJHtyfSwke2N9YCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGNvbnN0IGFJc1N0cmlwZWQgPSB0QS5zcGVjaWFsID09PSAnc3RyaXBlZF9oJyB8fCB0QS5zcGVjaWFsID09PSAnc3RyaXBlZF92JztcbiAgICAgICAgY29uc3QgYklzU3RyaXBlZCA9IHRCLnNwZWNpYWwgPT09ICdzdHJpcGVkX2gnIHx8IHRCLnNwZWNpYWwgPT09ICdzdHJpcGVkX3YnO1xuXG4gICAgICAgIGlmIChhSXNTdHJpcGVkICYmIGJJc1N0cmlwZWQpIHtcbiAgICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuY29sczsgYysrKSBhZGRDZWxsKGIucm93LCBjKTtcbiAgICAgICAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMucm93czsgcisrKSBhZGRDZWxsKHIsIGIuY29sKTtcbiAgICAgICAgICBlZmZlY3RzLnB1c2goeyBraW5kOiAnc3RyaXBlZF9oJywgcm93OiBiLnJvdywgY29sOiBiLmNvbCwgY29sb3I6IHRCLmNvbG9yIH0pO1xuICAgICAgICAgIGVmZmVjdHMucHVzaCh7IGtpbmQ6ICdzdHJpcGVkX3YnLCByb3c6IGIucm93LCBjb2w6IGIuY29sLCBjb2xvcjogdEEuY29sb3IgfSk7XG4gICAgICAgIH0gZWxzZSBpZiAoKGFJc1N0cmlwZWQgJiYgdEIuc3BlY2lhbCA9PT0gJ3dyYXBwZWQnKSB8fCAoYklzU3RyaXBlZCAmJiB0QS5zcGVjaWFsID09PSAnd3JhcHBlZCcpKSB7XG4gICAgICAgICAgZm9yIChsZXQgZHIgPSAtMTsgZHIgPD0gMTsgZHIrKykge1xuICAgICAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmNvbHM7IGMrKykgYWRkQ2VsbChiLnJvdyArIGRyLCBjKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgZm9yIChsZXQgZGMgPSAtMTsgZGMgPD0gMTsgZGMrKykge1xuICAgICAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykgYWRkQ2VsbChyLCBiLmNvbCArIGRjKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgZWZmZWN0cy5wdXNoKHsga2luZDogJ21lZ2FfY3Jvc3MnLCByb3c6IGIucm93LCBjb2w6IGIuY29sLCBjb2xvcjogdEIuY29sb3IgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZm9yIChsZXQgZHIgPSAtMjsgZHIgPD0gMjsgZHIrKykge1xuICAgICAgICAgICAgZm9yIChsZXQgZGMgPSAtMjsgZGMgPD0gMjsgZGMrKykgYWRkQ2VsbChiLnJvdyArIGRyLCBiLmNvbCArIGRjKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgZWZmZWN0cy5wdXNoKHsga2luZDogJ21lZ2FfYm9tYicsIHJvdzogYi5yb3csIGNvbDogYi5jb2wsIGNvbG9yOiB0Qi5jb2xvciB9KTtcbiAgICAgICAgfVxuICAgICAgICBhZGRDZWxsKGEucm93LCBhLmNvbCk7XG4gICAgICAgIGFkZENlbGwoYi5yb3csIGIuY29sKTtcbiAgICAgICAgdGhpcy5leHBhbmRTcGVjaWFsQ2hhaW4oY2xlYXJlZFNldCwgZWZmZWN0cyk7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgY2xlYXJlZDogQXJyYXkuZnJvbShjbGVhcmVkU2V0KS5tYXAocGFyc2VLZXkpLFxuICAgICAgICAgIG1hdGNoZWRDZWxsczogW10sXG4gICAgICAgICAgY3JlYXRlZFNwZWNpYWxzOiBbXSxcbiAgICAgICAgICBlZmZlY3RzLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIE5vcm1hbCBtYXRjaCBkZXRlY3Rpb24gKHdvcmtzIGZvciBjYW5keStjYW5keSBhbmQgY2FuZHkraW5ncmVkaWVudCBzd2FwcylcbiAgICByZXR1cm4gdGhpcy5maW5kQW5kUmVzb2x2ZU1hdGNoZXMoW2IsIGFdLCBhLnJvdyA9PT0gYi5yb3cpO1xuICB9XG5cbiAgLyoqXG4gICAqIFNjYW5zIHRoZSBlbnRpcmUgYm9hcmQgZm9yIGFsbCBob3Jpem9udGFsL3ZlcnRpY2FsIG1hdGNoZXMgb2YgMyssXG4gICAqIGNyZWF0ZXMgU3RyaXBlZCAoNCksIFdyYXBwZWQgKEwvVCksIGFuZCBQcmlzbSAoNSspIHNwZWNpYWxzLFxuICAgKiBhbmQgZXhwYW5kcyBhbnkgaGl0IHNwZWNpYWxzIGluIGEgY2hhaW4gcmVhY3Rpb24uXG4gICAqL1xuICBwdWJsaWMgZmluZEFuZFJlc29sdmVNYXRjaGVzKHByZWZlcnJlZENlbGxzOiBDZWxsUG9zW10gPSBbXSwgaG9yaXpvbnRhbFN3YXAgPSB0cnVlKTogTWF0Y2hSZXNvbHV0aW9uIHwgbnVsbCB7XG4gICAgaW50ZXJmYWNlIFJ1biB7XG4gICAgICBjZWxsczogQ2VsbFBvc1tdO1xuICAgICAgY29sb3I6IENhbmR5Q29sb3I7XG4gICAgICBkaXI6ICdoJyB8ICd2JztcbiAgICB9XG5cbiAgICBjb25zdCBydW5zOiBSdW5bXSA9IFtdO1xuICAgIGNvbnN0IGlzTWF0Y2hhYmxlID0gKHQ6IFRpbGVEYXRhIHwgbnVsbCk6IHQgaXMgVGlsZURhdGEgPT5cbiAgICAgIEJvb2xlYW4odCAmJiB0LmtpbmQgPT09ICdjYW5keScgJiYgdC5zcGVjaWFsICE9PSAncHJpc20nKTtcblxuICAgIC8vIEhvcml6b250YWwgcnVuc1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5yb3dzOyByKyspIHtcbiAgICAgIGxldCBjID0gMDtcbiAgICAgIHdoaWxlIChjIDwgdGhpcy5jb2xzKSB7XG4gICAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICghaXNNYXRjaGFibGUodGlsZSkpIHtcbiAgICAgICAgICBjKys7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgbGV0IGVuZCA9IGMgKyAxO1xuICAgICAgICB3aGlsZSAoZW5kIDwgdGhpcy5jb2xzKSB7XG4gICAgICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZ3JpZFtyXVtlbmRdO1xuICAgICAgICAgIGlmICghaXNNYXRjaGFibGUobmV4dCkgfHwgbmV4dC5jb2xvciAhPT0gdGlsZS5jb2xvcikgYnJlYWs7XG4gICAgICAgICAgZW5kKys7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgbGVuID0gZW5kIC0gYztcbiAgICAgICAgaWYgKGxlbiA+PSAzKSB7XG4gICAgICAgICAgY29uc3QgY2VsbHM6IENlbGxQb3NbXSA9IFtdO1xuICAgICAgICAgIGZvciAobGV0IGsgPSBjOyBrIDwgZW5kOyBrKyspIGNlbGxzLnB1c2goeyByb3c6IHIsIGNvbDogayB9KTtcbiAgICAgICAgICBydW5zLnB1c2goeyBjZWxscywgY29sb3I6IHRpbGUuY29sb3IsIGRpcjogJ2gnIH0pO1xuICAgICAgICB9XG4gICAgICAgIGMgPSBlbmQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVmVydGljYWwgcnVuc1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5jb2xzOyBjKyspIHtcbiAgICAgIGxldCByID0gMDtcbiAgICAgIHdoaWxlIChyIDwgdGhpcy5yb3dzKSB7XG4gICAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICghaXNNYXRjaGFibGUodGlsZSkpIHtcbiAgICAgICAgICByKys7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgbGV0IGVuZCA9IHIgKyAxO1xuICAgICAgICB3aGlsZSAoZW5kIDwgdGhpcy5yb3dzKSB7XG4gICAgICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZ3JpZFtlbmRdW2NdO1xuICAgICAgICAgIGlmICghaXNNYXRjaGFibGUobmV4dCkgfHwgbmV4dC5jb2xvciAhPT0gdGlsZS5jb2xvcikgYnJlYWs7XG4gICAgICAgICAgZW5kKys7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgbGVuID0gZW5kIC0gcjtcbiAgICAgICAgaWYgKGxlbiA+PSAzKSB7XG4gICAgICAgICAgY29uc3QgY2VsbHM6IENlbGxQb3NbXSA9IFtdO1xuICAgICAgICAgIGZvciAobGV0IGsgPSByOyBrIDwgZW5kOyBrKyspIGNlbGxzLnB1c2goeyByb3c6IGssIGNvbDogYyB9KTtcbiAgICAgICAgICBydW5zLnB1c2goeyBjZWxscywgY29sb3I6IHRpbGUuY29sb3IsIGRpcjogJ3YnIH0pO1xuICAgICAgICB9XG4gICAgICAgIHIgPSBlbmQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHJ1bnMubGVuZ3RoID09PSAwKSByZXR1cm4gbnVsbDtcblxuICAgIGNvbnN0IHZpc2l0ZWQgPSBuZXcgQXJyYXk8Ym9vbGVhbj4ocnVucy5sZW5ndGgpLmZpbGwoZmFsc2UpO1xuICAgIGNvbnN0IGNsZWFyZWRTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBjb25zdCBtYXRjaGVkU2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgY29uc3QgY3JlYXRlZFNwZWNpYWxzOiBTcGVjaWFsQ3JlYXRpb25bXSA9IFtdO1xuICAgIGNvbnN0IGVmZmVjdHM6IFNwZWNpYWxUcmlnZ2VyRWZmZWN0W10gPSBbXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcnVucy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHZpc2l0ZWRbaV0pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY2x1c3RlcjogUnVuW10gPSBbcnVuc1tpXV07XG4gICAgICB2aXNpdGVkW2ldID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGNsdXN0ZXJLZXlzID0gbmV3IFNldDxzdHJpbmc+KHJ1bnNbaV0uY2VsbHMubWFwKHRvS2V5KSk7XG5cbiAgICAgIGxldCBleHBhbmRlZCA9IHRydWU7XG4gICAgICB3aGlsZSAoZXhwYW5kZWQpIHtcbiAgICAgICAgZXhwYW5kZWQgPSBmYWxzZTtcbiAgICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCBydW5zLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgaWYgKHZpc2l0ZWRbal0gfHwgcnVuc1tqXS5jb2xvciAhPT0gcnVuc1tpXS5jb2xvcikgY29udGludWU7XG4gICAgICAgICAgaWYgKHJ1bnNbal0uY2VsbHMuc29tZSgocCkgPT4gY2x1c3RlcktleXMuaGFzKHRvS2V5KHApKSkpIHtcbiAgICAgICAgICAgIHZpc2l0ZWRbal0gPSB0cnVlO1xuICAgICAgICAgICAgY2x1c3Rlci5wdXNoKHJ1bnNbal0pO1xuICAgICAgICAgICAgZm9yIChjb25zdCBwIG9mIHJ1bnNbal0uY2VsbHMpIGNsdXN0ZXJLZXlzLmFkZCh0b0tleShwKSk7XG4gICAgICAgICAgICBleHBhbmRlZCA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHVuaXF1ZUNlbGxzID0gQXJyYXkuZnJvbShjbHVzdGVyS2V5cykubWFwKHBhcnNlS2V5KTtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIGNsdXN0ZXJLZXlzKSB7XG4gICAgICAgIGNsZWFyZWRTZXQuYWRkKGtleSk7XG4gICAgICAgIG1hdGNoZWRTZXQuYWRkKGtleSk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG1heFJ1bkxlbiA9IE1hdGgubWF4KC4uLmNsdXN0ZXIubWFwKChyKSA9PiByLmNlbGxzLmxlbmd0aCkpO1xuICAgICAgY29uc3QgaGFzSCA9IGNsdXN0ZXIuc29tZSgocikgPT4gci5kaXIgPT09ICdoJyk7XG4gICAgICBjb25zdCBoYXNWID0gY2x1c3Rlci5zb21lKChyKSA9PiByLmRpciA9PT0gJ3YnKTtcblxuICAgICAgLy8gUHJlZmVyIGEgbm9uLWNhZ2VkIHByZWZlcnJlZCBjZWxsLCBlbHNlIGludGVyc2VjdGlvbiwgZWxzZSBjZW50ZXIgbm9uLWNhZ2VkIGNlbGxcbiAgICAgIGNvbnN0IHVuY2FnZWRDZWxscyA9IHVuaXF1ZUNlbGxzLmZpbHRlcigocCkgPT4gIXRoaXMuZ3JpZFtwLnJvd11bcC5jb2xdPy5jYWdlZCk7XG4gICAgICBjb25zdCBwb29sID0gdW5jYWdlZENlbGxzLmxlbmd0aCA+IDAgPyB1bmNhZ2VkQ2VsbHMgOiB1bmlxdWVDZWxscztcbiAgICAgIGNvbnN0IHBvb2xLZXlzID0gbmV3IFNldChwb29sLm1hcCh0b0tleSkpO1xuXG4gICAgICBsZXQgc3Bhd25DZWxsID1cbiAgICAgICAgcHJlZmVycmVkQ2VsbHMuZmluZCgocCkgPT4gcG9vbEtleXMuaGFzKHRvS2V5KHApKSkgPz9cbiAgICAgICAgcG9vbFtNYXRoLmZsb29yKHBvb2wubGVuZ3RoIC8gMildO1xuXG4gICAgICBpZiAoaGFzSCAmJiBoYXNWKSB7XG4gICAgICAgIGNvbnN0IGhTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICAgICAgZm9yIChjb25zdCByIG9mIGNsdXN0ZXIpIHtcbiAgICAgICAgICBpZiAoci5kaXIgPT09ICdoJykgci5jZWxscy5mb3JFYWNoKChwKSA9PiBoU2V0LmFkZCh0b0tleShwKSkpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGludGVyc2VjdCA9IGNsdXN0ZXJcbiAgICAgICAgICAuZmlsdGVyKChyKSA9PiByLmRpciA9PT0gJ3YnKVxuICAgICAgICAgIC5mbGF0TWFwKChyKSA9PiByLmNlbGxzKVxuICAgICAgICAgIC5maW5kKChwKSA9PiBoU2V0Lmhhcyh0b0tleShwKSkgJiYgcG9vbEtleXMuaGFzKHRvS2V5KHApKSk7XG4gICAgICAgIGlmIChpbnRlcnNlY3QgJiYgIXByZWZlcnJlZENlbGxzLnNvbWUoKHApID0+IHBvb2xLZXlzLmhhcyh0b0tleShwKSkpKSB7XG4gICAgICAgICAgc3Bhd25DZWxsID0gaW50ZXJzZWN0O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChtYXhSdW5MZW4gPj0gNSkge1xuICAgICAgICBjcmVhdGVkU3BlY2lhbHMucHVzaCh7XG4gICAgICAgICAgcm93OiBzcGF3bkNlbGwucm93LFxuICAgICAgICAgIGNvbDogc3Bhd25DZWxsLmNvbCxcbiAgICAgICAgICBjb2xvcjogcnVuc1tpXS5jb2xvcixcbiAgICAgICAgICBzcGVjaWFsOiAncHJpc20nLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSBpZiAoaGFzSCAmJiBoYXNWKSB7XG4gICAgICAgIGNyZWF0ZWRTcGVjaWFscy5wdXNoKHtcbiAgICAgICAgICByb3c6IHNwYXduQ2VsbC5yb3csXG4gICAgICAgICAgY29sOiBzcGF3bkNlbGwuY29sLFxuICAgICAgICAgIGNvbG9yOiBydW5zW2ldLmNvbG9yLFxuICAgICAgICAgIHNwZWNpYWw6ICd3cmFwcGVkJyxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2UgaWYgKG1heFJ1bkxlbiA9PT0gNCkge1xuICAgICAgICBjb25zdCBzdHJpcGVUeXBlOiBTcGVjaWFsVHlwZSA9XG4gICAgICAgICAgcHJlZmVycmVkQ2VsbHMubGVuZ3RoID4gMFxuICAgICAgICAgICAgPyBob3Jpem9udGFsU3dhcFxuICAgICAgICAgICAgICA/ICdzdHJpcGVkX2gnXG4gICAgICAgICAgICAgIDogJ3N0cmlwZWRfdidcbiAgICAgICAgICAgIDogY2x1c3RlclswXS5kaXIgPT09ICdoJ1xuICAgICAgICAgICAgICA/ICdzdHJpcGVkX2gnXG4gICAgICAgICAgICAgIDogJ3N0cmlwZWRfdic7XG4gICAgICAgIGNyZWF0ZWRTcGVjaWFscy5wdXNoKHtcbiAgICAgICAgICByb3c6IHNwYXduQ2VsbC5yb3csXG4gICAgICAgICAgY29sOiBzcGF3bkNlbGwuY29sLFxuICAgICAgICAgIGNvbG9yOiBydW5zW2ldLmNvbG9yLFxuICAgICAgICAgIHNwZWNpYWw6IHN0cmlwZVR5cGUsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZXhwYW5kU3BlY2lhbENoYWluKGNsZWFyZWRTZXQsIGVmZmVjdHMpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGNsZWFyZWQ6IEFycmF5LmZyb20oY2xlYXJlZFNldCkubWFwKHBhcnNlS2V5KSxcbiAgICAgIG1hdGNoZWRDZWxsczogQXJyYXkuZnJvbShtYXRjaGVkU2V0KS5tYXAocGFyc2VLZXkpLFxuICAgICAgY3JlYXRlZFNwZWNpYWxzLFxuICAgICAgZWZmZWN0cyxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBleHBhbmRTcGVjaWFsQ2hhaW4oY2xlYXJlZFNldDogU2V0PHN0cmluZz4sIGVmZmVjdHM6IFNwZWNpYWxUcmlnZ2VyRWZmZWN0W10pOiB2b2lkIHtcbiAgICBjb25zdCB0cmlnZ2VyZWQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgICBjb25zdCBxdWV1ZSA9IEFycmF5LmZyb20oY2xlYXJlZFNldCk7XG5cbiAgICB3aGlsZSAocXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3Qga2V5ID0gcXVldWUuc2hpZnQoKSE7XG4gICAgICBpZiAodHJpZ2dlcmVkLmhhcyhrZXkpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHsgcm93LCBjb2wgfSA9IHBhcnNlS2V5KGtleSk7XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5ncmlkW3Jvd10/Lltjb2xdO1xuICAgICAgaWYgKCF0aWxlIHx8IHRpbGUua2luZCAhPT0gJ2NhbmR5JyB8fCB0aWxlLnNwZWNpYWwgPT09ICdub25lJyB8fCB0aWxlLmNhZ2VkKSBjb250aW51ZTtcbiAgICAgIHRyaWdnZXJlZC5hZGQoa2V5KTtcblxuICAgICAgY29uc3QgZW5xdWV1ZSA9IChyOiBudW1iZXIsIGM6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuaW5Cb3VuZHMociwgYykpIHJldHVybjtcbiAgICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICAvLyBTcGVjaWFsIGJsYXN0cyBjYW4gaGl0IGNhbmRpZXMsIGNhZ2VzLCBzeXJ1cCwgYW5kIGZyb3N0IHVuZGVyIGluZ3JlZGllbnRzLFxuICAgICAgICAvLyBidXQgbmV2ZXIgZGVzdHJveSBpbmdyZWRpZW50cyB0aGVtc2VsdmVzXG4gICAgICAgIGlmICghdGFyZ2V0ICYmIHRoaXMuZnJvc3RHcmlkW3JdW2NdIDw9IDApIHJldHVybjtcbiAgICAgICAgY29uc3QgayA9IGAke3J9LCR7Y31gO1xuICAgICAgICBpZiAoIWNsZWFyZWRTZXQuaGFzKGspKSB7XG4gICAgICAgICAgY2xlYXJlZFNldC5hZGQoayk7XG4gICAgICAgICAgaWYgKHRhcmdldCAmJiB0YXJnZXQua2luZCA9PT0gJ2NhbmR5JyAmJiB0YXJnZXQuc3BlY2lhbCAhPT0gJ25vbmUnICYmICF0YXJnZXQuY2FnZWQpIHtcbiAgICAgICAgICAgIHF1ZXVlLnB1c2goayk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9O1xuXG4gICAgICBpZiAodGlsZS5zcGVjaWFsID09PSAnc3RyaXBlZF9oJykge1xuICAgICAgICBlZmZlY3RzLnB1c2goeyBraW5kOiAnc3RyaXBlZF9oJywgcm93LCBjb2wsIGNvbG9yOiB0aWxlLmNvbG9yIH0pO1xuICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuY29sczsgYysrKSBlbnF1ZXVlKHJvdywgYyk7XG4gICAgICB9IGVsc2UgaWYgKHRpbGUuc3BlY2lhbCA9PT0gJ3N0cmlwZWRfdicpIHtcbiAgICAgICAgZWZmZWN0cy5wdXNoKHsga2luZDogJ3N0cmlwZWRfdicsIHJvdywgY29sLCBjb2xvcjogdGlsZS5jb2xvciB9KTtcbiAgICAgICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykgZW5xdWV1ZShyLCBjb2wpO1xuICAgICAgfSBlbHNlIGlmICh0aWxlLnNwZWNpYWwgPT09ICd3cmFwcGVkJykge1xuICAgICAgICBlZmZlY3RzLnB1c2goeyBraW5kOiAnd3JhcHBlZCcsIHJvdywgY29sLCBjb2xvcjogdGlsZS5jb2xvciB9KTtcbiAgICAgICAgZm9yIChsZXQgZHIgPSAtMTsgZHIgPD0gMTsgZHIrKykge1xuICAgICAgICAgIGZvciAobGV0IGRjID0gLTE7IGRjIDw9IDE7IGRjKyspIGVucXVldWUocm93ICsgZHIsIGNvbCArIGRjKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aWxlLnNwZWNpYWwgPT09ICdwcmlzbScpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0Q29sb3IgPSB0aGlzLnJhbmRvbUNvbG9yKCk7XG4gICAgICAgIGNvbnN0IHRhcmdldHM6IENlbGxQb3NbXSA9IFtdO1xuICAgICAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMucm93czsgcisrKSB7XG4gICAgICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmNvbHM7IGMrKykge1xuICAgICAgICAgICAgY29uc3QgY2FuZGlkYXRlID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICAgICAgaWYgKGNhbmRpZGF0ZSAmJiBjYW5kaWRhdGUua2luZCA9PT0gJ2NhbmR5JyAmJiBjYW5kaWRhdGUuY29sb3IgPT09IHRhcmdldENvbG9yKSB7XG4gICAgICAgICAgICAgIHRhcmdldHMucHVzaCh7IHJvdzogciwgY29sOiBjIH0pO1xuICAgICAgICAgICAgICBlbnF1ZXVlKHIsIGMpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBlZmZlY3RzLnB1c2goeyBraW5kOiAncHJpc20nLCByb3csIGNvbCwgY29sb3I6IHRhcmdldENvbG9yLCB0YXJnZXRzIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhcHBseUNsZWFyc0FuZFNwZWNpYWxzKHJlczogTWF0Y2hSZXNvbHV0aW9uKTogQ2xlYXJPdXRjb21lIHtcbiAgICBjb25zdCByZW1vdmVkVGlsZXM6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBjb25zdCBjbGVhcmVkU3lydXA6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBjb25zdCBicm9rZW5DYWdlczogVGlsZURhdGFbXSA9IFtdO1xuICAgIGNvbnN0IGZyb3N0SGl0czogQXJyYXk8eyByb3c6IG51bWJlcjsgY29sOiBudW1iZXI7IHJlbWFpbmluZzogbnVtYmVyIH0+ID0gW107XG4gICAgY29uc3QgdXBncmFkZWRFeGlzdGluZ1NwZWNpYWxzOiBUaWxlRGF0YVtdID0gW107XG4gICAgY29uc3QgZnJvc3REYW1hZ2VkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICAgIGNvbnN0IHN5cnVwUmVtb3ZlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAgIGNvbnN0IGhpdEZyb3N0ID0gKHI6IG51bWJlciwgYzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBrID0gYCR7cn0sJHtjfWA7XG4gICAgICBpZiAoZnJvc3REYW1hZ2VkS2V5cy5oYXMoaykpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmZyb3N0R3JpZFtyXVtjXSA+IDApIHtcbiAgICAgICAgZnJvc3REYW1hZ2VkS2V5cy5hZGQoayk7XG4gICAgICAgIHRoaXMuZnJvc3RHcmlkW3JdW2NdLS07XG4gICAgICAgIGZyb3N0SGl0cy5wdXNoKHsgcm93OiByLCBjb2w6IGMsIHJlbWFpbmluZzogdGhpcy5mcm9zdEdyaWRbcl1bY10gfSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgcG9zIG9mIHJlcy5jbGVhcmVkKSB7XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5ncmlkW3Bvcy5yb3ddW3Bvcy5jb2xdO1xuICAgICAgLy8gRXZlbiBpZiBhbiBpbmdyZWRpZW50IHNpdHMgb24gZnJvc3QgYW5kIGEgc3BlY2lhbCBibGFzdCBwYXNzZXMgb3ZlciBpdCwgY3JhY2sgdGhlIGZyb3N0IVxuICAgICAgaGl0RnJvc3QocG9zLnJvdywgcG9zLmNvbCk7XG5cbiAgICAgIGlmICghdGlsZSkgY29udGludWU7XG4gICAgICBpZiAodGlsZS5raW5kID09PSAnaW5ncmVkaWVudCcpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAodGlsZS5raW5kID09PSAnc3lydXAnKSB7XG4gICAgICAgIGNvbnN0IGsgPSBgJHtwb3Mucm93fSwke3Bvcy5jb2x9YDtcbiAgICAgICAgaWYgKCFzeXJ1cFJlbW92ZWRLZXlzLmhhcyhrKSkge1xuICAgICAgICAgIHN5cnVwUmVtb3ZlZEtleXMuYWRkKGspO1xuICAgICAgICAgIGNsZWFyZWRTeXJ1cC5wdXNoKHRpbGUpO1xuICAgICAgICAgIHRoaXMuZ3JpZFtwb3Mucm93XVtwb3MuY29sXSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIFN1Z2FyLWNhZ2VkIGNhbmR5OiBtYXRjaGluZy9oaXR0aW5nIGJyZWFrcyB0aGUgY2FnZSBhbmQgZnJlZXMgdGhlIGNhbmR5IVxuICAgICAgaWYgKHRpbGUuY2FnZWQpIHtcbiAgICAgICAgdGlsZS5jYWdlZCA9IGZhbHNlO1xuICAgICAgICBicm9rZW5DYWdlcy5wdXNoKHRpbGUpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgcmVtb3ZlZFRpbGVzLnB1c2godGlsZSk7XG4gICAgICB0aGlzLmdyaWRbcG9zLnJvd11bcG9zLmNvbF0gPSBudWxsO1xuICAgIH1cblxuICAgIC8vIE5vcm1hbCBtYXRjaGVzIGFsc28gY2xlYXIgb3J0aG9nb25hbGx5IGFkamFjZW50IFNwcmVhZGluZyBTeXJ1cCBibG9ja2Vyc1xuICAgIGZvciAoY29uc3QgcG9zIG9mIHJlcy5tYXRjaGVkQ2VsbHMpIHtcbiAgICAgIGZvciAoY29uc3QgW2RyLCBkY10gb2YgT1JUSE9fRElSUykge1xuICAgICAgICBjb25zdCBuciA9IHBvcy5yb3cgKyBkcjtcbiAgICAgICAgY29uc3QgbmMgPSBwb3MuY29sICsgZGM7XG4gICAgICAgIGlmICghdGhpcy5pbkJvdW5kcyhuciwgbmMpKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgayA9IGAke25yfSwke25jfWA7XG4gICAgICAgIGlmIChzeXJ1cFJlbW92ZWRLZXlzLmhhcyhrKSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IG5laWdoYm9yID0gdGhpcy5ncmlkW25yXVtuY107XG4gICAgICAgIGlmIChuZWlnaGJvciAmJiBuZWlnaGJvci5raW5kID09PSAnc3lydXAnKSB7XG4gICAgICAgICAgc3lydXBSZW1vdmVkS2V5cy5hZGQoayk7XG4gICAgICAgICAgY2xlYXJlZFN5cnVwLnB1c2gobmVpZ2hib3IpO1xuICAgICAgICAgIHRoaXMuZ3JpZFtucl1bbmNdID0gbnVsbDtcbiAgICAgICAgICBoaXRGcm9zdChuciwgbmMpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUGxhY2Ugb3IgdXBncmFkZSBuZXdseSBjcmVhdGVkIHNwZWNpYWwgY2FuZGllc1xuICAgIGZvciAoY29uc3Qgc3BlYyBvZiByZXMuY3JlYXRlZFNwZWNpYWxzKSB7XG4gICAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuZ3JpZFtzcGVjLnJvd11bc3BlYy5jb2xdO1xuICAgICAgaWYgKCFleGlzdGluZykge1xuICAgICAgICB0aGlzLmdyaWRbc3BlYy5yb3ddW3NwZWMuY29sXSA9IHRoaXMuY3JlYXRlVGlsZShzcGVjLnJvdywgc3BlYy5jb2wsIHNwZWMuY29sb3IsIHNwZWMuc3BlY2lhbCwgJ2NhbmR5Jyk7XG4gICAgICB9IGVsc2UgaWYgKGV4aXN0aW5nLmtpbmQgPT09ICdjYW5keScpIHtcbiAgICAgICAgLy8gRS5nLiBhIGNhbmR5IHdob3NlIGNhZ2UganVzdCBicm9rZSBhdCB0aGUgc3Bhd24gcG9zaXRpb25cbiAgICAgICAgZXhpc3Rpbmcuc3BlY2lhbCA9IHNwZWMuc3BlY2lhbDtcbiAgICAgICAgZXhpc3RpbmcuY29sb3IgPSBzcGVjLmNvbG9yO1xuICAgICAgICBleGlzdGluZy5ib21iVGltZXIgPSAwO1xuICAgICAgICB1cGdyYWRlZEV4aXN0aW5nU3BlY2lhbHMucHVzaChleGlzdGluZyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIHJlbW92ZWRUaWxlcyxcbiAgICAgIGNsZWFyZWRTeXJ1cCxcbiAgICAgIGJyb2tlbkNhZ2VzLFxuICAgICAgZnJvc3RIaXRzLFxuICAgICAgdXBncmFkZWRFeGlzdGluZ1NwZWNpYWxzLFxuICAgIH07XG4gIH1cblxuICAvKipcbiAgICogR3Jhdml0eSBjb2xsYXBzZSAmIHJlZmlsbCB0aGF0IGtlZXBzIHN0YXRpb25hcnkgdGlsZXMgKHN5cnVwIGJsb2NrZXJzICYgY2FnZWQgY2FuZGllcylcbiAgICogc3RyaWN0bHkgYW5jaG9yZWQgaW4gcGxhY2Ugd2hpbGUgYWxsb3dpbmcgbW92YWJsZSBjYW5kaWVzIGFuZCBpbmdyZWRpZW50cyB0byBmbG93IGFyb3VuZCB0aGVtXG4gICAqIHNvIG5vIGVtcHR5IGhvbGVzIGFyZSBldmVyIGxlZnQgb24gdGhlIGJvYXJkLlxuICAgKi9cbiAgcHVibGljIGNvbGxhcHNlQW5kUmVmaWxsKCk6IERyb3BNb3ZlW10ge1xuICAgIGNvbnN0IG1vdmVzOiBEcm9wTW92ZVtdID0gW107XG4gICAgY29uc3QgYWN0aXZlSW5ncmVkaWVudHMgPSB0aGlzLmNvdW50SW5ncmVkaWVudHNPbkJvYXJkKCk7XG4gICAgbGV0IGNhblNwYXduSW5ncmVkaWVudHMgPSBNYXRoLm1pbihcbiAgICAgIHRoaXMuaW5ncmVkaWVudHNUb1NwYXduLFxuICAgICAgTWF0aC5tYXgoMCwgdGhpcy5tYXhJbmdyZWRpZW50c09uQm9hcmQgLSBhY3RpdmVJbmdyZWRpZW50cylcbiAgICApO1xuXG4gICAgLy8gQ2hvb3NlIHByZWZlcnJlZCBjb2x1bW5zIGZvciBzcGF3bmluZyBhIG5ldyBpbmdyZWRpZW50IGlmIG5lZWRlZFxuICAgIGNvbnN0IGluZ3JlZGllbnRDb2xzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgaWYgKGNhblNwYXduSW5ncmVkaWVudHMgPiAwKSB7XG4gICAgICBjb25zdCBjYW5kaWRhdGVDb2xzOiBudW1iZXJbXSA9IFtdO1xuICAgICAgZm9yIChsZXQgYyA9IDE7IGMgPCB0aGlzLmNvbHMgLSAxOyBjKyspIHtcbiAgICAgICAgLy8gQ2hlY2sgaWYgY29sdW1uIG5lZWRzIGF0IGxlYXN0IG9uZSBuZXcgdGlsZSBhbmQgZG9lc24ndCBhbHJlYWR5IGhhdmUgYW4gaW5ncmVkaWVudCBhdCByb3cgMFxuICAgICAgICBjb25zdCBoYXNFbXB0eSA9IHRoaXMuY29sdW1uSGFzRW1wdHlTbG90KGMpO1xuICAgICAgICBjb25zdCB0b3BJc0luZ3JlZGllbnQgPSB0aGlzLmdyaWRbMF1bY10/LmtpbmQgPT09ICdpbmdyZWRpZW50JztcbiAgICAgICAgaWYgKGhhc0VtcHR5ICYmICF0b3BJc0luZ3JlZGllbnQpIGNhbmRpZGF0ZUNvbHMucHVzaChjKTtcbiAgICAgIH1cbiAgICAgIGlmIChjYW5kaWRhdGVDb2xzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuY29sczsgYysrKSB7XG4gICAgICAgICAgaWYgKHRoaXMuY29sdW1uSGFzRW1wdHlTbG90KGMpKSBjYW5kaWRhdGVDb2xzLnB1c2goYyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIC8vIFNodWZmbGUgY2FuZGlkYXRlIGNvbHVtbnNcbiAgICAgIGZvciAobGV0IGkgPSBjYW5kaWRhdGVDb2xzLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgICAgICBbY2FuZGlkYXRlQ29sc1tpXSwgY2FuZGlkYXRlQ29sc1tqXV0gPSBbY2FuZGlkYXRlQ29sc1tqXSwgY2FuZGlkYXRlQ29sc1tpXV07XG4gICAgICB9XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1hdGgubWluKGNhblNwYXduSW5ncmVkaWVudHMsIGNhbmRpZGF0ZUNvbHMubGVuZ3RoKTsgaSsrKSB7XG4gICAgICAgIGluZ3JlZGllbnRDb2xzLmFkZChjYW5kaWRhdGVDb2xzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuY29sczsgYysrKSB7XG4gICAgICAvLyBDb2xsZWN0IGFsbCBub24tc3RhdGlvbmFyeSByb3cgaW5kaWNlcyBmcm9tIGJvdHRvbSB0byB0b3BcbiAgICAgIGNvbnN0IG1vdmFibGVSb3dzOiBudW1iZXJbXSA9IFtdO1xuICAgICAgY29uc3QgbW92YWJsZVRpbGVzOiBBcnJheTx7IHRpbGU6IFRpbGVEYXRhOyBmcm9tUm93OiBudW1iZXIgfT4gPSBbXTtcblxuICAgICAgZm9yIChsZXQgciA9IHRoaXMucm93cyAtIDE7IHIgPj0gMDsgci0tKSB7XG4gICAgICAgIGNvbnN0IHRpbGUgPSB0aGlzLmdyaWRbcl1bY107XG4gICAgICAgIGlmICh0aGlzLmlzU3RhdGlvbmFyeVRpbGUodGlsZSkpIHtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBtb3ZhYmxlUm93cy5wdXNoKHIpO1xuICAgICAgICBpZiAodGlsZSkge1xuICAgICAgICAgIG1vdmFibGVUaWxlcy5wdXNoKHsgdGlsZSwgZnJvbVJvdzogciB9KTtcbiAgICAgICAgICB0aGlzLmdyaWRbcl1bY10gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBsYWNlIGV4aXN0aW5nIG1vdmFibGUgdGlsZXMgaW50byB0aGUgbG93ZXN0IGF2YWlsYWJsZSBtb3ZhYmxlIHNsb3RzXG4gICAgICBsZXQgc2xvdElkeCA9IDA7XG4gICAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIG1vdmFibGVUaWxlcykge1xuICAgICAgICBjb25zdCB0b1JvdyA9IG1vdmFibGVSb3dzW3Nsb3RJZHgrK107XG4gICAgICAgIHRoaXMuZ3JpZFt0b1Jvd11bY10gPSBlbnRyeS50aWxlO1xuICAgICAgICBlbnRyeS50aWxlLnJvdyA9IHRvUm93O1xuICAgICAgICBlbnRyeS50aWxlLmNvbCA9IGM7XG4gICAgICAgIGlmIChlbnRyeS5mcm9tUm93ICE9PSB0b1Jvdykge1xuICAgICAgICAgIG1vdmVzLnB1c2goe1xuICAgICAgICAgICAgdGlsZTogZW50cnkudGlsZSxcbiAgICAgICAgICAgIGZyb21Sb3c6IGVudHJ5LmZyb21Sb3csXG4gICAgICAgICAgICB0b1JvdyxcbiAgICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICAgIGlzTmV3OiBmYWxzZSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBGaWxsIHJlbWFpbmluZyBtb3ZhYmxlIHNsb3RzIG5lYXIgdGhlIHRvcCB3aXRoIG5ld2x5IHNwYXduZWQgdGlsZXNcbiAgICAgIGxldCBzcGF3bk9mZnNldCA9IDE7XG4gICAgICBjb25zdCBzaG91bGRTcGF3bkluZ3JlZGllbnQgPSBpbmdyZWRpZW50Q29scy5oYXMoYykgJiYgdGhpcy5pbmdyZWRpZW50c1RvU3Bhd24gPiAwO1xuICAgICAgbGV0IHNwYXduZWRJbmdyZWRpZW50SW5Db2wgPSBmYWxzZTtcblxuICAgICAgZm9yIChsZXQgaSA9IHNsb3RJZHg7IGkgPCBtb3ZhYmxlUm93cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCB0b1JvdyA9IG1vdmFibGVSb3dzW2ldO1xuICAgICAgICBsZXQgdGlsZTogVGlsZURhdGE7XG4gICAgICAgIC8vIFNwYXduIGluZ3JlZGllbnQgbmVhciB0aGUgdG9wIG9mIHRoZSByZWZpbGwgYmF0Y2ggKGxhc3Qgc2xvdCA9IHNtYWxsZXN0IHJvdyBpbmRleClcbiAgICAgICAgaWYgKHNob3VsZFNwYXduSW5ncmVkaWVudCAmJiAhc3Bhd25lZEluZ3JlZGllbnRJbkNvbCAmJiBpID09PSBtb3ZhYmxlUm93cy5sZW5ndGggLSAxKSB7XG4gICAgICAgICAgdGlsZSA9IHRoaXMuY3JlYXRlVGlsZSh0b1JvdywgYywgMCwgJ25vbmUnLCAnaW5ncmVkaWVudCcpO1xuICAgICAgICAgIHRoaXMuaW5ncmVkaWVudHNUb1NwYXduLS07XG4gICAgICAgICAgc3Bhd25lZEluZ3JlZGllbnRJbkNvbCA9IHRydWU7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGlsZSA9IHRoaXMuY3JlYXRlVGlsZSh0b1JvdywgYywgdGhpcy5yYW5kb21Db2xvcigpLCAnbm9uZScsICdjYW5keScpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuZ3JpZFt0b1Jvd11bY10gPSB0aWxlO1xuICAgICAgICBtb3Zlcy5wdXNoKHtcbiAgICAgICAgICB0aWxlLFxuICAgICAgICAgIGZyb21Sb3c6IC1zcGF3bk9mZnNldCxcbiAgICAgICAgICB0b1JvdyxcbiAgICAgICAgICBjb2w6IGMsXG4gICAgICAgICAgaXNOZXc6IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgICBzcGF3bk9mZnNldCsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBtb3ZlcztcbiAgfVxuXG4gIHByaXZhdGUgY29sdW1uSGFzRW1wdHlTbG90KGNvbDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgaWYgKCF0aGlzLmdyaWRbcl1bY29sXSkgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBjb2xsZWN0Qm90dG9tSW5ncmVkaWVudHMoKTogVGlsZURhdGFbXSB7XG4gICAgY29uc3QgY29sbGVjdGVkOiBUaWxlRGF0YVtdID0gW107XG4gICAgY29uc3QgYm90dG9tUm93ID0gdGhpcy5yb3dzIC0gMTtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuY29sczsgYysrKSB7XG4gICAgICBjb25zdCB0aWxlID0gdGhpcy5ncmlkW2JvdHRvbVJvd11bY107XG4gICAgICBpZiAodGlsZSAmJiB0aWxlLmtpbmQgPT09ICdpbmdyZWRpZW50Jykge1xuICAgICAgICBjb2xsZWN0ZWQucHVzaCh0aWxlKTtcbiAgICAgICAgdGhpcy5ncmlkW2JvdHRvbVJvd11bY10gPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY29sbGVjdGVkO1xuICB9XG5cbiAgcHVibGljIHRpY2tCb21icygpOiBCb21iVGlja1Jlc3VsdCB7XG4gICAgY29uc3QgdGlja2VkOiBUaWxlRGF0YVtdID0gW107XG4gICAgY29uc3QgZXhwbG9kZWQ6IFRpbGVEYXRhW10gPSBbXTtcbiAgICBsZXQgbWluVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAodCAmJiB0LmtpbmQgPT09ICdjYW5keScgJiYgdC5ib21iVGltZXIgPiAwKSB7XG4gICAgICAgICAgdC5ib21iVGltZXIgPSBNYXRoLm1heCgwLCB0LmJvbWJUaW1lciAtIDEpO1xuICAgICAgICAgIHRpY2tlZC5wdXNoKHQpO1xuICAgICAgICAgIGlmICh0LmJvbWJUaW1lciA9PT0gMCkge1xuICAgICAgICAgICAgZXhwbG9kZWQucHVzaCh0KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgaWYgKG1pblRpbWVyID09PSBudWxsIHx8IHQuYm9tYlRpbWVyIDwgbWluVGltZXIpIHtcbiAgICAgICAgICAgIG1pblRpbWVyID0gdC5ib21iVGltZXI7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHsgdGlja2VkLCBleHBsb2RlZCwgbWluVGltZXIgfTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3bkJvbWIodGltZXI6IG51bWJlciwgbWF4T25Cb2FyZDogbnVtYmVyKTogVGlsZURhdGEgfCBudWxsIHtcbiAgICBsZXQgYWN0aXZlQm9tYnMgPSAwO1xuICAgIGNvbnN0IGNhbmRpZGF0ZXM6IFRpbGVEYXRhW10gPSBbXTtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5jb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKCF0KSBjb250aW51ZTtcbiAgICAgICAgaWYgKHQuYm9tYlRpbWVyID4gMCkge1xuICAgICAgICAgIGFjdGl2ZUJvbWJzKys7XG4gICAgICAgIH0gZWxzZSBpZiAociA8PSAzICYmIHQua2luZCA9PT0gJ2NhbmR5JyAmJiB0LnNwZWNpYWwgPT09ICdub25lJyAmJiAhdC5jYWdlZCkge1xuICAgICAgICAgIGNhbmRpZGF0ZXMucHVzaCh0KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChhY3RpdmVCb21icyA+PSBtYXhPbkJvYXJkIHx8IGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBwaWNrID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgIHBpY2suYm9tYlRpbWVyID0gTWF0aC5tYXgoNCwgTWF0aC5mbG9vcih0aW1lcikpO1xuICAgIHJldHVybiBwaWNrO1xuICB9XG5cbiAgcHVibGljIHNwcmVhZFN5cnVwKCk6IFN5cnVwU3ByZWFkUmVzdWx0IHwgbnVsbCB7XG4gICAgY29uc3QgcHJpbWFyeVRhcmdldHM6IENlbGxQb3NbXSA9IFtdO1xuICAgIGNvbnN0IGZhbGxiYWNrVGFyZ2V0czogQ2VsbFBvc1tdID0gW107XG4gICAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCB0aWxlID0gdGhpcy5ncmlkW3JdW2NdO1xuICAgICAgICBpZiAoIXRpbGUgfHwgdGlsZS5raW5kICE9PSAnc3lydXAnKSBjb250aW51ZTtcblxuICAgICAgICBmb3IgKGNvbnN0IFtkciwgZGNdIG9mIE9SVEhPX0RJUlMpIHtcbiAgICAgICAgICBjb25zdCBuciA9IHIgKyBkcjtcbiAgICAgICAgICBjb25zdCBuYyA9IGMgKyBkYztcbiAgICAgICAgICBpZiAoIXRoaXMuaW5Cb3VuZHMobnIsIG5jKSkgY29udGludWU7XG4gICAgICAgICAgY29uc3Qga2V5ID0gYCR7bnJ9LCR7bmN9YDtcbiAgICAgICAgICBpZiAoc2Vlbi5oYXMoa2V5KSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgbmVpZ2hib3IgPSB0aGlzLmdyaWRbbnJdW25jXTtcbiAgICAgICAgICBpZiAoIW5laWdoYm9yIHx8IG5laWdoYm9yLmtpbmQgIT09ICdjYW5keScgfHwgbmVpZ2hib3IuY2FnZWQgfHwgbmVpZ2hib3IuYm9tYlRpbWVyID4gMCkgY29udGludWU7XG4gICAgICAgICAgc2Vlbi5hZGQoa2V5KTtcbiAgICAgICAgICBpZiAobmVpZ2hib3Iuc3BlY2lhbCA9PT0gJ25vbmUnKSB7XG4gICAgICAgICAgICBwcmltYXJ5VGFyZ2V0cy5wdXNoKHsgcm93OiBuciwgY29sOiBuYyB9KTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZmFsbGJhY2tUYXJnZXRzLnB1c2goeyByb3c6IG5yLCBjb2w6IG5jIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHBvb2wgPSBwcmltYXJ5VGFyZ2V0cy5sZW5ndGggPiAwID8gcHJpbWFyeVRhcmdldHMgOiBmYWxsYmFja1RhcmdldHM7XG4gICAgaWYgKHBvb2wubGVuZ3RoID09PSAwKSByZXR1cm4gbnVsbDtcblxuICAgIGNvbnN0IHRhcmdldCA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcbiAgICBjb25zdCByZXBsYWNlZFRpbGUgPSB0aGlzLmdyaWRbdGFyZ2V0LnJvd11bdGFyZ2V0LmNvbF0hO1xuICAgIGNvbnN0IG5ld1N5cnVwID0gdGhpcy5jcmVhdGVUaWxlKHRhcmdldC5yb3csIHRhcmdldC5jb2wsIDAsICdub25lJywgJ3N5cnVwJyk7XG4gICAgdGhpcy5ncmlkW3RhcmdldC5yb3ddW3RhcmdldC5jb2xdID0gbmV3U3lydXA7XG5cbiAgICByZXR1cm4geyByZXBsYWNlZFRpbGUsIG5ld1N5cnVwIH07XG4gIH1cblxuICBwdWJsaWMgY291bnRGcm9zdENlbGxzKCk6IG51bWJlciB7XG4gICAgbGV0IGNvdW50ID0gMDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IHRoaXMucm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuY29sczsgYysrKSB7XG4gICAgICAgIGlmICh0aGlzLmZyb3N0R3JpZFtyXVtjXSA+IDApIGNvdW50Kys7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBjb3VudDtcbiAgfVxuXG4gIHB1YmxpYyBjb3VudENhZ2VkQ2FuZGllcygpOiBudW1iZXIge1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmNvbHM7IGMrKykge1xuICAgICAgICBpZiAodGhpcy5ncmlkW3JdW2NdPy5jYWdlZCkgY291bnQrKztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGNvdW50O1xuICB9XG5cbiAgcHVibGljIGNvdW50U3lydXBUaWxlcygpOiBudW1iZXIge1xuICAgIGxldCBjb3VudCA9IDA7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmNvbHM7IGMrKykge1xuICAgICAgICBpZiAodGhpcy5ncmlkW3JdW2NdPy5raW5kID09PSAnc3lydXAnKSBjb3VudCsrO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwdWJsaWMgY291bnRJbmdyZWRpZW50c09uQm9hcmQoKTogbnVtYmVyIHtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5jb2xzOyBjKyspIHtcbiAgICAgICAgaWYgKHRoaXMuZ3JpZFtyXVtjXT8ua2luZCA9PT0gJ2luZ3JlZGllbnQnKSBjb3VudCsrO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0TWluQm9tYlRpbWVyKCk6IG51bWJlciB8IG51bGwge1xuICAgIGxldCBtaW46IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5jb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHQgJiYgdC5ib21iVGltZXIgPiAwKSB7XG4gICAgICAgICAgaWYgKG1pbiA9PT0gbnVsbCB8fCB0LmJvbWJUaW1lciA8IG1pbikgbWluID0gdC5ib21iVGltZXI7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG1pbjtcbiAgfVxuXG4gIHB1YmxpYyBmaW5kSGludE1vdmUoKTogW0NlbGxQb3MsIENlbGxQb3NdIHwgbnVsbCB7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCB0aGlzLnJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB0aGlzLmNvbHM7IGMrKykge1xuICAgICAgICBpZiAoIXRoaXMuY2FuU3dhcENlbGwociwgYykpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCB0ID0gdGhpcy5ncmlkW3JdW2NdITtcbiAgICAgICAgY29uc3QgbmVpZ2hib3JzOiBDZWxsUG9zW10gPSBbXG4gICAgICAgICAgeyByb3c6IHIsIGNvbDogYyArIDEgfSxcbiAgICAgICAgICB7IHJvdzogciArIDEsIGNvbDogYyB9LFxuICAgICAgICBdO1xuICAgICAgICBmb3IgKGNvbnN0IG4gb2YgbmVpZ2hib3JzKSB7XG4gICAgICAgICAgaWYgKCF0aGlzLmNhblN3YXBDZWxsKG4ucm93LCBuLmNvbCkpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IG50ID0gdGhpcy5ncmlkW24ucm93XVtuLmNvbF0hO1xuXG4gICAgICAgICAgaWYgKHQua2luZCA9PT0gJ2NhbmR5JyAmJiBudC5raW5kID09PSAnY2FuZHknKSB7XG4gICAgICAgICAgICBpZiAoXG4gICAgICAgICAgICAgIHQuc3BlY2lhbCA9PT0gJ3ByaXNtJyB8fFxuICAgICAgICAgICAgICBudC5zcGVjaWFsID09PSAncHJpc20nIHx8XG4gICAgICAgICAgICAgICh0LnNwZWNpYWwgIT09ICdub25lJyAmJiBudC5zcGVjaWFsICE9PSAnbm9uZScpXG4gICAgICAgICAgICApIHtcbiAgICAgICAgICAgICAgcmV0dXJuIFt7IHJvdzogciwgY29sOiBjIH0sIG5dO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKHQuY29sb3IgPT09IG50LmNvbG9yKSBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnN3YXBUaWxlcyh7IHJvdzogciwgY29sOiBjIH0sIG4pO1xuICAgICAgICAgIGNvbnN0IGhhc01hdGNoID0gdGhpcy5oYXNRdWlja01hdGNoQXQociwgYykgfHwgdGhpcy5oYXNRdWlja01hdGNoQXQobi5yb3csIG4uY29sKTtcbiAgICAgICAgICB0aGlzLnN3YXBUaWxlcyh7IHJvdzogciwgY29sOiBjIH0sIG4pO1xuICAgICAgICAgIGlmIChoYXNNYXRjaCkge1xuICAgICAgICAgICAgcmV0dXJuIFt7IHJvdzogciwgY29sOiBjIH0sIG5dO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgaGFzUXVpY2tNYXRjaEF0KHI6IG51bWJlciwgYzogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdGlsZSA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICBpZiAoIXRpbGUgfHwgdGlsZS5raW5kICE9PSAnY2FuZHknIHx8IHRpbGUuc3BlY2lhbCA9PT0gJ3ByaXNtJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvbG9yID0gdGlsZS5jb2xvcjtcblxuICAgIGNvbnN0IG1hdGNoZXMgPSAocnI6IG51bWJlciwgY2M6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtycl0/LltjY107XG4gICAgICByZXR1cm4gQm9vbGVhbih0ICYmIHQua2luZCA9PT0gJ2NhbmR5JyAmJiB0LnNwZWNpYWwgIT09ICdwcmlzbScgJiYgdC5jb2xvciA9PT0gY29sb3IpO1xuICAgIH07XG5cbiAgICBsZXQgaENvdW50ID0gMTtcbiAgICBmb3IgKGxldCBjYyA9IGMgLSAxOyBjYyA+PSAwICYmIG1hdGNoZXMociwgY2MpOyBjYy0tKSBoQ291bnQrKztcbiAgICBmb3IgKGxldCBjYyA9IGMgKyAxOyBjYyA8IHRoaXMuY29scyAmJiBtYXRjaGVzKHIsIGNjKTsgY2MrKykgaENvdW50Kys7XG4gICAgaWYgKGhDb3VudCA+PSAzKSByZXR1cm4gdHJ1ZTtcblxuICAgIGxldCB2Q291bnQgPSAxO1xuICAgIGZvciAobGV0IHJyID0gciAtIDE7IHJyID49IDAgJiYgbWF0Y2hlcyhyciwgYyk7IHJyLS0pIHZDb3VudCsrO1xuICAgIGZvciAobGV0IHJyID0gciArIDE7IHJyIDwgdGhpcy5yb3dzICYmIG1hdGNoZXMocnIsIGMpOyBycisrKSB2Q291bnQrKztcbiAgICByZXR1cm4gdkNvdW50ID49IDM7XG4gIH1cblxuICBwdWJsaWMgc2h1ZmZsZVVudGlsUGxheWFibGUoKTogdm9pZCB7XG4gICAgY29uc3Qgbm9ybWFsczogVGlsZURhdGFbXSA9IFtdO1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5yb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5jb2xzOyBjKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuZ3JpZFtyXVtjXTtcbiAgICAgICAgaWYgKHQgJiYgdC5raW5kID09PSAnY2FuZHknICYmIHQuc3BlY2lhbCA9PT0gJ25vbmUnICYmICF0LmNhZ2VkICYmIHQuYm9tYlRpbWVyID09PSAwKSB7XG4gICAgICAgICAgbm9ybWFscy5wdXNoKHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgMzU7IGF0dGVtcHQrKykge1xuICAgICAgZm9yIChsZXQgaSA9IG5vcm1hbHMubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICAgIGNvbnN0IHRtcENvbG9yID0gbm9ybWFsc1tpXS5jb2xvcjtcbiAgICAgICAgbm9ybWFsc1tpXS5jb2xvciA9IG5vcm1hbHNbal0uY29sb3I7XG4gICAgICAgIG5vcm1hbHNbal0uY29sb3IgPSB0bXBDb2xvcjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5maW5kQW5kUmVzb2x2ZU1hdGNoZXMoKSAmJiB0aGlzLmZpbmRIaW50TW92ZSgpKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gRmFsbGJhY2s6IHJlLXJvbGwgY29sb3JzIG9uIGZyZWUgbm9ybWFsIGNhbmRpZXMgd2l0aG91dCB0b3VjaGluZyBibG9ja2Vycy9jYWdlcy9pbmdyZWRpZW50c1xuICAgIGZvciAoY29uc3QgdCBvZiBub3JtYWxzKSB7XG4gICAgICB0LmNvbG9yID0gdGhpcy5yYW5kb21Db2xvcigpO1xuICAgIH1cbiAgfVxufVxuXG5mdW5jdGlvbiB0b0tleShwOiBDZWxsUG9zKTogc3RyaW5nIHtcbiAgcmV0dXJuIGAke3Aucm93fSwke3AuY29sfWA7XG59XG5cbmZ1bmN0aW9uIHBhcnNlS2V5KGs6IHN0cmluZyk6IENlbGxQb3Mge1xuICBjb25zdCBbciwgY10gPSBrLnNwbGl0KCcsJykubWFwKE51bWJlcik7XG4gIHJldHVybiB7IHJvdzogciwgY29sOiBjIH07XG59XG4iLCAiaW1wb3J0IHsgQ2FuZHlDb2xvciwgU3RhZ2VCb2FyZFNldHVwLCBTdGFnZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkxJVFpfRFVSQVRJT05fU0VDT05EUyA9IDYwO1xuXG5leHBvcnQgY29uc3QgQkxJVFpfU1RBR0VfQ09ORklHOiBTdGFnZUNvbmZpZyA9IHtcbiAgc3RhZ2U6IDAsXG4gIHRpdGxlOiAnVGltZWQgQmxpdHonLFxuICBjaGFsbGVuZ2VUYWc6ICc2MHMgUnVzaCcsXG4gIG1vdmVzOiA5OTksXG4gIG51bUNvbG9yczogNSxcbiAgc3RhclRocmVzaG9sZHM6IFs0MDAwLCA4MDAwLCAxNDAwMF0sXG4gIG9iamVjdGl2ZXM6IFtdLFxufTtcblxuY29uc3QgQkFTRV9TVEFHRVM6IFN0YWdlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBzdGFnZTogMSxcbiAgICB0aXRsZTogJ0Zyb3N0ZWQgVHJheScsXG4gICAgY2hhbGxlbmdlVGFnOiAnSWNlJyxcbiAgICBtb3ZlczogMjIsXG4gICAgbnVtQ29sb3JzOiA1LFxuICAgIHN0YXJUaHJlc2hvbGRzOiBbMTQwMCwgMjYwMCwgNDIwMF0sXG4gICAgb2JqZWN0aXZlczogW1xuICAgICAgeyBraW5kOiAnZnJvc3QnLCB0YXJnZXQ6IDggfSxcbiAgICAgIHsga2luZDogJ3Njb3JlJywgdGFyZ2V0OiAxMjAwIH0sXG4gICAgXSxcbiAgICBzZXR1cDoge1xuICAgICAgZnJvc3Q6IFtcbiAgICAgICAgeyByb3c6IDMsIGNvbDogMiwgbGF5ZXJzOiAxIH0sXG4gICAgICAgIHsgcm93OiAzLCBjb2w6IDMsIGxheWVyczogMSB9LFxuICAgICAgICB7IHJvdzogMywgY29sOiA0LCBsYXllcnM6IDEgfSxcbiAgICAgICAgeyByb3c6IDMsIGNvbDogNSwgbGF5ZXJzOiAxIH0sXG4gICAgICAgIHsgcm93OiA0LCBjb2w6IDIsIGxheWVyczogMSB9LFxuICAgICAgICB7IHJvdzogNCwgY29sOiAzLCBsYXllcnM6IDEgfSxcbiAgICAgICAgeyByb3c6IDQsIGNvbDogNCwgbGF5ZXJzOiAxIH0sXG4gICAgICAgIHsgcm93OiA0LCBjb2w6IDUsIGxheWVyczogMSB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgc3RhZ2U6IDIsXG4gICAgdGl0bGU6ICdEb3VibGUgR2xhemUnLFxuICAgIGNoYWxsZW5nZVRhZzogJ0RvdWJsZSBJY2UnLFxuICAgIG1vdmVzOiAyNCxcbiAgICBudW1Db2xvcnM6IDUsXG4gICAgc3RhclRocmVzaG9sZHM6IFsyMjAwLCAzODAwLCA1NjAwXSxcbiAgICBvYmplY3RpdmVzOiBbXG4gICAgICB7IGtpbmQ6ICdmcm9zdCcsIHRhcmdldDogMTIgfSxcbiAgICAgIHsga2luZDogJ2NvbGxlY3QnLCBjb2xvcjogMiwgdGFyZ2V0OiAxNCB9LFxuICAgIF0sXG4gICAgc2V0dXA6IHtcbiAgICAgIGZyb3N0OiBbXG4gICAgICAgIHsgcm93OiAyLCBjb2w6IDMsIGxheWVyczogMSB9LFxuICAgICAgICB7IHJvdzogMiwgY29sOiA0LCBsYXllcnM6IDEgfSxcbiAgICAgICAgeyByb3c6IDMsIGNvbDogMiwgbGF5ZXJzOiAxIH0sXG4gICAgICAgIHsgcm93OiAzLCBjb2w6IDMsIGxheWVyczogMiB9LFxuICAgICAgICB7IHJvdzogMywgY29sOiA0LCBsYXllcnM6IDIgfSxcbiAgICAgICAgeyByb3c6IDMsIGNvbDogNSwgbGF5ZXJzOiAxIH0sXG4gICAgICAgIHsgcm93OiA0LCBjb2w6IDIsIGxheWVyczogMSB9LFxuICAgICAgICB7IHJvdzogNCwgY29sOiAzLCBsYXllcnM6IDIgfSxcbiAgICAgICAgeyByb3c6IDQsIGNvbDogNCwgbGF5ZXJzOiAyIH0sXG4gICAgICAgIHsgcm93OiA0LCBjb2w6IDUsIGxheWVyczogMSB9LFxuICAgICAgICB7IHJvdzogNSwgY29sOiAzLCBsYXllcnM6IDIgfSxcbiAgICAgICAgeyByb3c6IDUsIGNvbDogNCwgbGF5ZXJzOiAyIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBzdGFnZTogMyxcbiAgICB0aXRsZTogJ0NhcmFtZWwgTGF0dGljZScsXG4gICAgY2hhbGxlbmdlVGFnOiAnQ2FnZXMnLFxuICAgIG1vdmVzOiAyNCxcbiAgICBudW1Db2xvcnM6IDUsXG4gICAgc3RhclRocmVzaG9sZHM6IFsyNjAwLCA0NDAwLCA2ODAwXSxcbiAgICBvYmplY3RpdmVzOiBbXG4gICAgICB7IGtpbmQ6ICdjYWdlJywgdGFyZ2V0OiA4IH0sXG4gICAgICB7IGtpbmQ6ICdzY29yZScsIHRhcmdldDogMjQwMCB9LFxuICAgIF0sXG4gICAgc2V0dXA6IHtcbiAgICAgIGNhZ2VzOiBbXG4gICAgICAgIHsgcm93OiAyLCBjb2w6IDIgfSxcbiAgICAgICAgeyByb3c6IDIsIGNvbDogNSB9LFxuICAgICAgICB7IHJvdzogMywgY29sOiAzIH0sXG4gICAgICAgIHsgcm93OiAzLCBjb2w6IDQgfSxcbiAgICAgICAgeyByb3c6IDQsIGNvbDogMyB9LFxuICAgICAgICB7IHJvdzogNCwgY29sOiA0IH0sXG4gICAgICAgIHsgcm93OiA1LCBjb2w6IDIgfSxcbiAgICAgICAgeyByb3c6IDUsIGNvbDogNSB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgc3RhZ2U6IDQsXG4gICAgdGl0bGU6ICdDaGVycnkgRHJvcCcsXG4gICAgY2hhbGxlbmdlVGFnOiAnQ2hlcnJpZXMnLFxuICAgIG1vdmVzOiAyNCxcbiAgICBudW1Db2xvcnM6IDUsXG4gICAgc3RhclRocmVzaG9sZHM6IFsyODAwLCA0NjAwLCA3MDAwXSxcbiAgICBvYmplY3RpdmVzOiBbXG4gICAgICB7IGtpbmQ6ICdpbmdyZWRpZW50JywgdGFyZ2V0OiAzIH0sXG4gICAgICB7IGtpbmQ6ICdzY29yZScsIHRhcmdldDogMjUwMCB9LFxuICAgIF0sXG4gICAgc2V0dXA6IHtcbiAgICAgIGluZ3JlZGllbnRzOiB7XG4gICAgICAgIGluaXRpYWw6IFtcbiAgICAgICAgICB7IHJvdzogMCwgY29sOiAyIH0sXG4gICAgICAgICAgeyByb3c6IDEsIGNvbDogNSB9LFxuICAgICAgICBdLFxuICAgICAgICB0b3RhbFRvU3Bhd246IDMsXG4gICAgICAgIG1heE9uQm9hcmQ6IDIsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBzdGFnZTogNSxcbiAgICB0aXRsZTogJ0Z1c2UgQm94JyxcbiAgICBjaGFsbGVuZ2VUYWc6ICdCb21icycsXG4gICAgbW92ZXM6IDI0LFxuICAgIG51bUNvbG9yczogNixcbiAgICBzdGFyVGhyZXNob2xkczogWzM2MDAsIDU4MDAsIDg2MDBdLFxuICAgIG9iamVjdGl2ZXM6IFtcbiAgICAgIHsga2luZDogJ2NvbGxlY3QnLCBjb2xvcjogMCwgdGFyZ2V0OiAxNiB9LFxuICAgICAgeyBraW5kOiAnY29sbGVjdCcsIGNvbG9yOiAzLCB0YXJnZXQ6IDE2IH0sXG4gICAgICB7IGtpbmQ6ICdzY29yZScsIHRhcmdldDogMzQwMCB9LFxuICAgIF0sXG4gICAgc2V0dXA6IHtcbiAgICAgIGJvbWJzOiB7XG4gICAgICAgIGluaXRpYWw6IFtcbiAgICAgICAgICB7IHJvdzogMiwgY29sOiAyLCB0aW1lcjogMTAgfSxcbiAgICAgICAgICB7IHJvdzogMiwgY29sOiA1LCB0aW1lcjogMTIgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc3Bhd25JbnRlcnZhbE1vdmVzOiA3LFxuICAgICAgICBzcGF3blRpbWVyOiAxMCxcbiAgICAgICAgbWF4T25Cb2FyZDogMixcbiAgICAgIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIHN0YWdlOiA2LFxuICAgIHRpdGxlOiAnU3lydXAgU3BpbGwnLFxuICAgIGNoYWxsZW5nZVRhZzogJ1N5cnVwJyxcbiAgICBtb3ZlczogMjUsXG4gICAgbnVtQ29sb3JzOiA2LFxuICAgIHN0YXJUaHJlc2hvbGRzOiBbNDAwMCwgNjQwMCwgOTQwMF0sXG4gICAgb2JqZWN0aXZlczogW1xuICAgICAgeyBraW5kOiAnc3lydXAnLCB0YXJnZXQ6IDYgfSxcbiAgICAgIHsga2luZDogJ3Njb3JlJywgdGFyZ2V0OiAzNjAwIH0sXG4gICAgXSxcbiAgICBzZXR1cDoge1xuICAgICAgc3lydXA6IFtcbiAgICAgICAgeyByb3c6IDMsIGNvbDogMSB9LFxuICAgICAgICB7IHJvdzogNCwgY29sOiAxIH0sXG4gICAgICAgIHsgcm93OiAzLCBjb2w6IDIgfSxcbiAgICAgICAgeyByb3c6IDMsIGNvbDogNiB9LFxuICAgICAgICB7IHJvdzogNCwgY29sOiA2IH0sXG4gICAgICAgIHsgcm93OiA0LCBjb2w6IDUgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIHN0YWdlOiA3LFxuICAgIHRpdGxlOiAnR3JhbmQgUGFudHJ5JyxcbiAgICBjaGFsbGVuZ2VUYWc6ICdNaXhlZCcsXG4gICAgbW92ZXM6IDI2LFxuICAgIG51bUNvbG9yczogNixcbiAgICBzdGFyVGhyZXNob2xkczogWzQ4MDAsIDc2MDAsIDExMjAwXSxcbiAgICBvYmplY3RpdmVzOiBbXG4gICAgICB7IGtpbmQ6ICdpbmdyZWRpZW50JywgdGFyZ2V0OiAzIH0sXG4gICAgICB7IGtpbmQ6ICdmcm9zdCcsIHRhcmdldDogOCB9LFxuICAgICAgeyBraW5kOiAnY2FnZScsIHRhcmdldDogNiB9LFxuICAgIF0sXG4gICAgc2V0dXA6IHtcbiAgICAgIGluZ3JlZGllbnRzOiB7XG4gICAgICAgIGluaXRpYWw6IFtcbiAgICAgICAgICB7IHJvdzogMCwgY29sOiAyIH0sXG4gICAgICAgICAgeyByb3c6IDAsIGNvbDogNSB9LFxuICAgICAgICBdLFxuICAgICAgICB0b3RhbFRvU3Bhd246IDMsXG4gICAgICAgIG1heE9uQm9hcmQ6IDIsXG4gICAgICB9LFxuICAgICAgY2FnZXM6IFtcbiAgICAgICAgeyByb3c6IDMsIGNvbDogMSB9LFxuICAgICAgICB7IHJvdzogMywgY29sOiAyIH0sXG4gICAgICAgIHsgcm93OiAzLCBjb2w6IDMgfSxcbiAgICAgICAgeyByb3c6IDMsIGNvbDogNCB9LFxuICAgICAgICB7IHJvdzogMywgY29sOiA1IH0sXG4gICAgICAgIHsgcm93OiAzLCBjb2w6IDYgfSxcbiAgICAgIF0sXG4gICAgICBmcm9zdDogW1xuICAgICAgICB7IHJvdzogNSwgY29sOiAyLCBsYXllcnM6IDIgfSxcbiAgICAgICAgeyByb3c6IDUsIGNvbDogMywgbGF5ZXJzOiAyIH0sXG4gICAgICAgIHsgcm93OiA1LCBjb2w6IDQsIGxheWVyczogMiB9LFxuICAgICAgICB7IHJvdzogNSwgY29sOiA1LCBsYXllcnM6IDIgfSxcbiAgICAgICAgeyByb3c6IDYsIGNvbDogMiwgbGF5ZXJzOiAxIH0sXG4gICAgICAgIHsgcm93OiA2LCBjb2w6IDMsIGxheWVyczogMSB9LFxuICAgICAgICB7IHJvdzogNiwgY29sOiA0LCBsYXllcnM6IDEgfSxcbiAgICAgICAgeyByb3c6IDYsIGNvbDogNSwgbGF5ZXJzOiAxIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBzdGFnZTogOCxcbiAgICB0aXRsZTogJ0NyeXN0YWwgVmF1bHQnLFxuICAgIGNoYWxsZW5nZVRhZzogJ0FsbCBIYXphcmRzJyxcbiAgICBtb3ZlczogMjgsXG4gICAgbnVtQ29sb3JzOiA2LFxuICAgIHN0YXJUaHJlc2hvbGRzOiBbNjAwMCwgOTQwMCwgMTM2MDBdLFxuICAgIG9iamVjdGl2ZXM6IFtcbiAgICAgIHsga2luZDogJ2Zyb3N0JywgdGFyZ2V0OiAxMCB9LFxuICAgICAgeyBraW5kOiAnc3lydXAnLCB0YXJnZXQ6IDYgfSxcbiAgICAgIHsga2luZDogJ3Njb3JlJywgdGFyZ2V0OiA1NTAwIH0sXG4gICAgXSxcbiAgICBzZXR1cDoge1xuICAgICAgZnJvc3Q6IFtcbiAgICAgICAgeyByb3c6IDIsIGNvbDogMywgbGF5ZXJzOiAyIH0sXG4gICAgICAgIHsgcm93OiAyLCBjb2w6IDQsIGxheWVyczogMiB9LFxuICAgICAgICB7IHJvdzogMywgY29sOiAyLCBsYXllcnM6IDEgfSxcbiAgICAgICAgeyByb3c6IDMsIGNvbDogMywgbGF5ZXJzOiAyIH0sXG4gICAgICAgIHsgcm93OiAzLCBjb2w6IDQsIGxheWVyczogMiB9LFxuICAgICAgICB7IHJvdzogMywgY29sOiA1LCBsYXllcnM6IDEgfSxcbiAgICAgICAgeyByb3c6IDQsIGNvbDogMiwgbGF5ZXJzOiAxIH0sXG4gICAgICAgIHsgcm93OiA0LCBjb2w6IDMsIGxheWVyczogMiB9LFxuICAgICAgICB7IHJvdzogNCwgY29sOiA0LCBsYXllcnM6IDIgfSxcbiAgICAgICAgeyByb3c6IDQsIGNvbDogNSwgbGF5ZXJzOiAxIH0sXG4gICAgICBdLFxuICAgICAgc3lydXA6IFtcbiAgICAgICAgeyByb3c6IDUsIGNvbDogMSB9LFxuICAgICAgICB7IHJvdzogNiwgY29sOiAxIH0sXG4gICAgICAgIHsgcm93OiA2LCBjb2w6IDIgfSxcbiAgICAgICAgeyByb3c6IDUsIGNvbDogNiB9LFxuICAgICAgICB7IHJvdzogNiwgY29sOiA2IH0sXG4gICAgICAgIHsgcm93OiA2LCBjb2w6IDUgfSxcbiAgICAgIF0sXG4gICAgICBjYWdlczogW1xuICAgICAgICB7IHJvdzogMiwgY29sOiAyIH0sXG4gICAgICAgIHsgcm93OiAyLCBjb2w6IDUgfSxcbiAgICAgIF0sXG4gICAgICBib21iczoge1xuICAgICAgICBpbml0aWFsOiBbXG4gICAgICAgICAgeyByb3c6IDEsIGNvbDogMywgdGltZXI6IDExIH0sXG4gICAgICAgICAgeyByb3c6IDEsIGNvbDogNCwgdGltZXI6IDEzIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNwYXduSW50ZXJ2YWxNb3ZlczogOCxcbiAgICAgICAgc3Bhd25UaW1lcjogMTEsXG4gICAgICAgIG1heE9uQm9hcmQ6IDIsXG4gICAgICB9LFxuICAgIH0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVE9UQUxfQ0FNUEFJR05fU1RBR0VTID0gQkFTRV9TVEFHRVMubGVuZ3RoO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QWxsQmFzZVN0YWdlcygpOiByZWFkb25seSBTdGFnZUNvbmZpZ1tdIHtcbiAgcmV0dXJuIEJBU0VfU1RBR0VTO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3RhZ2VDb25maWcoc3RhZ2VOdW06IG51bWJlcik6IFN0YWdlQ29uZmlnIHtcbiAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3Ioc3RhZ2VOdW0pKTtcbiAgaWYgKGNsYW1wZWQgPD0gQkFTRV9TVEFHRVMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIEJBU0VfU1RBR0VTW2NsYW1wZWQgLSAxXTtcbiAgfVxuICAvLyBQcm9jZWR1cmFsIGVuZGxlc3Mgc3RhZ2VzIGJleW9uZCBTdGFnZSA4IHJvdGF0aW5nIHRocm91Z2ggY2hhbGxlbmdlIGNvbWJvc1xuICBjb25zdCBleHRyYSA9IGNsYW1wZWQgLSBCQVNFX1NUQUdFUy5sZW5ndGg7XG4gIGNvbnN0IHRhcmdldFNjb3JlID0gNjIwMCArIGV4dHJhICogMTgwMDtcbiAgY29uc3QgYzEgPSAoKGNsYW1wZWQgKiAyKSAlIDYpIGFzIENhbmR5Q29sb3I7XG4gIGNvbnN0IHZhcmlhbnQgPSBleHRyYSAlIDM7XG5cbiAgY29uc3Qgc2V0dXA6IFN0YWdlQm9hcmRTZXR1cCA9IHt9O1xuICBjb25zdCBvYmplY3RpdmVzOiBTdGFnZUNvbmZpZ1snb2JqZWN0aXZlcyddID0gW3sga2luZDogJ3Njb3JlJywgdGFyZ2V0OiB0YXJnZXRTY29yZSB9XTtcbiAgbGV0IGNoYWxsZW5nZVRhZyA9ICdFbmRsZXNzIENhc2NhZGUnO1xuXG4gIGlmICh2YXJpYW50ID09PSAxKSB7XG4gICAgY2hhbGxlbmdlVGFnID0gJ0ljZSAmIENhZ2VzJztcbiAgICBzZXR1cC5mcm9zdCA9IFtcbiAgICAgIHsgcm93OiAzLCBjb2w6IDIsIGxheWVyczogMiB9LFxuICAgICAgeyByb3c6IDMsIGNvbDogMywgbGF5ZXJzOiAyIH0sXG4gICAgICB7IHJvdzogMywgY29sOiA0LCBsYXllcnM6IDIgfSxcbiAgICAgIHsgcm93OiAzLCBjb2w6IDUsIGxheWVyczogMiB9LFxuICAgICAgeyByb3c6IDQsIGNvbDogMiwgbGF5ZXJzOiAxIH0sXG4gICAgICB7IHJvdzogNCwgY29sOiAzLCBsYXllcnM6IDIgfSxcbiAgICAgIHsgcm93OiA0LCBjb2w6IDQsIGxheWVyczogMiB9LFxuICAgICAgeyByb3c6IDQsIGNvbDogNSwgbGF5ZXJzOiAxIH0sXG4gICAgXTtcbiAgICBzZXR1cC5jYWdlcyA9IFtcbiAgICAgIHsgcm93OiAyLCBjb2w6IDIgfSxcbiAgICAgIHsgcm93OiAyLCBjb2w6IDUgfSxcbiAgICAgIHsgcm93OiA1LCBjb2w6IDIgfSxcbiAgICAgIHsgcm93OiA1LCBjb2w6IDUgfSxcbiAgICBdO1xuICAgIG9iamVjdGl2ZXMucHVzaCh7IGtpbmQ6ICdmcm9zdCcsIHRhcmdldDogOCB9LCB7IGtpbmQ6ICdjYWdlJywgdGFyZ2V0OiA0IH0pO1xuICB9IGVsc2UgaWYgKHZhcmlhbnQgPT09IDIpIHtcbiAgICBjaGFsbGVuZ2VUYWcgPSAnQ2hlcnJpZXMgJiBCb21icyc7XG4gICAgc2V0dXAuaW5ncmVkaWVudHMgPSB7XG4gICAgICBpbml0aWFsOiBbXG4gICAgICAgIHsgcm93OiAwLCBjb2w6IDIgfSxcbiAgICAgICAgeyByb3c6IDAsIGNvbDogNSB9LFxuICAgICAgXSxcbiAgICAgIHRvdGFsVG9TcGF3bjogMyxcbiAgICAgIG1heE9uQm9hcmQ6IDIsXG4gICAgfTtcbiAgICBzZXR1cC5ib21icyA9IHtcbiAgICAgIGluaXRpYWw6IFt7IHJvdzogMiwgY29sOiAzLCB0aW1lcjogMTEgfV0sXG4gICAgICBzcGF3bkludGVydmFsTW92ZXM6IDgsXG4gICAgICBzcGF3blRpbWVyOiAxMCxcbiAgICAgIG1heE9uQm9hcmQ6IDIsXG4gICAgfTtcbiAgICBvYmplY3RpdmVzLnB1c2goeyBraW5kOiAnaW5ncmVkaWVudCcsIHRhcmdldDogMyB9LCB7IGtpbmQ6ICdjb2xsZWN0JywgY29sb3I6IGMxLCB0YXJnZXQ6IDIwIH0pO1xuICB9IGVsc2Uge1xuICAgIGNoYWxsZW5nZVRhZyA9ICdTeXJ1cCAmIEljZSc7XG4gICAgc2V0dXAuc3lydXAgPSBbXG4gICAgICB7IHJvdzogMywgY29sOiAxIH0sXG4gICAgICB7IHJvdzogNCwgY29sOiAxIH0sXG4gICAgICB7IHJvdzogMywgY29sOiA2IH0sXG4gICAgICB7IHJvdzogNCwgY29sOiA2IH0sXG4gICAgXTtcbiAgICBzZXR1cC5mcm9zdCA9IFtcbiAgICAgIHsgcm93OiAyLCBjb2w6IDMsIGxheWVyczogMiB9LFxuICAgICAgeyByb3c6IDIsIGNvbDogNCwgbGF5ZXJzOiAyIH0sXG4gICAgICB7IHJvdzogNSwgY29sOiAzLCBsYXllcnM6IDIgfSxcbiAgICAgIHsgcm93OiA1LCBjb2w6IDQsIGxheWVyczogMiB9LFxuICAgIF07XG4gICAgb2JqZWN0aXZlcy5wdXNoKHsga2luZDogJ3N5cnVwJywgdGFyZ2V0OiA0IH0sIHsga2luZDogJ2Zyb3N0JywgdGFyZ2V0OiA0IH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBzdGFnZTogY2xhbXBlZCxcbiAgICB0aXRsZTogYFN0YWdlICR7Y2xhbXBlZH1gLFxuICAgIGNoYWxsZW5nZVRhZyxcbiAgICBtb3ZlczogTWF0aC5tYXgoMjQsIDI4IC0gTWF0aC5mbG9vcihleHRyYSAvIDQpKSxcbiAgICBudW1Db2xvcnM6IDYsXG4gICAgc3RhclRocmVzaG9sZHM6IFt0YXJnZXRTY29yZSwgTWF0aC5yb3VuZCh0YXJnZXRTY29yZSAqIDEuNDUpLCBNYXRoLnJvdW5kKHRhcmdldFNjb3JlICogMi4wKV0sXG4gICAgb2JqZWN0aXZlcyxcbiAgICBzZXR1cCxcbiAgfTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY2FzY2FkZS5tcDMnLFxuICBzd2FwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zd2FwLndhdicsXG4gIGludmFsaWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2ludmFsaWQud2F2JyxcbiAgcG9wOiAnYXNzZXRzL2F1ZGlvL3NmeF9wb3Aud2F2JyxcbiAgc3BlY2lhbDogJ2Fzc2V0cy9hdWRpby9zZnhfc3BlY2lhbC53YXYnLFxuICBzdHJpcGU6ICdhc3NldHMvYXVkaW8vc2Z4X3N0cmlwZS53YXYnLFxuICBib21iOiAnYXNzZXRzL2F1ZGlvL3NmeF9ib21iLndhdicsXG4gIHByaXNtOiAnYXNzZXRzL2F1ZGlvL3NmeF9wcmlzbS53YXYnLFxuICBzdWdhcl9ydXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWdhcl9ydXNoLndhdicsXG4gIHN0YWdlX2NsZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFnZV9jbGVhci53YXYnLFxuICBzdGFnZV9mYWlsOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFnZV9mYWlsLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF91aV9jbGljay53YXYnLFxufTtcblxuLy8gUmlzaW5nIHBlbnRhdG9uaWMgcGl0Y2ggbXVsdGlwbGllcnMgZm9yIGp1aWN5IGNhc2NhZGUgY29tYm9zXG5jb25zdCBDT01CT19SQVRFUyA9IFsxLjAsIDEuMTIyLCAxLjI2LCAxLjQ5OCwgMS42ODIsIDIuMCwgMi4yNDVdO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2dlbXN0b25lX2Nhc2NhZGVfbXV0ZScsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgdW5sb2NrQW5kU3RhcnQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZChUUkFDS1MpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcGxheVN3YXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3dhcCcsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5SW52YWxpZCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdpbnZhbGlkJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgfVxuXG4gIHBsYXlQb3AoY29tYm9JbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgY29tYm9JbmRleCAtIDEpLCBDT01CT19SQVRFUy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwb3AnLCB7IHZvbHVtZTogMC42NSwgcmF0ZTogQ09NQk9fUkFURVNbaWR4XSwgaml0dGVyOiAwLjAzLCBtaW5HYXBNczogNDAgfSk7XG4gIH1cblxuICBwbGF5U3BlY2lhbENyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzcGVjaWFsJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwbGF5U3RyaXBlQmxhc3QoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3RyaXBlJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlCb21iQmxhc3QoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnYm9tYicsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwbGF5UHJpc21CbGFzdCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwcmlzbScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheVN1Z2FyUnVzaCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzdWdhcl9ydXNoJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICBwbGF5RnJvc3RDcmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwb3AnLCB7IHZvbHVtZTogMC42MiwgcmF0ZTogMS44NSwgaml0dGVyOiAwLjA2LCBtaW5HYXBNczogNTAgfSk7XG4gIH1cblxuICBwbGF5Q2FnZUJyZWFrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NwZWNpYWwnLCB7IHZvbHVtZTogMC42OCwgcmF0ZTogMS4zOCwgaml0dGVyOiAwLjA0LCBtaW5HYXBNczogNTAgfSk7XG4gIH1cblxuICBwbGF5SW5ncmVkaWVudENvbGxlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3BlY2lhbCcsIHsgdm9sdW1lOiAwLjg1LCByYXRlOiAxLjIgfSk7XG4gIH1cblxuICBwbGF5U3lydXBDbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwb3AnLCB7IHZvbHVtZTogMC42NSwgcmF0ZTogMC43OCwgaml0dGVyOiAwLjA0LCBtaW5HYXBNczogNTAgfSk7XG4gIH1cblxuICBwbGF5U3lydXBTcHJlYWQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnaW52YWxpZCcsIHsgdm9sdW1lOiAwLjUyLCByYXRlOiAwLjcyIH0pO1xuICB9XG5cbiAgcGxheUJvbWJUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIHJhdGU6IDEuNTUsIG1pbkdhcE1zOiA4MCB9KTtcbiAgfVxuXG4gIHBsYXlCb21iRXhwbG9kZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdib21iJywgeyB2b2x1bWU6IDAuOTUsIHJhdGU6IDAuNzQgfSk7XG4gIH1cblxuICBwbGF5QmxpdHpUaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNDgsIHJhdGU6IDEuMzUsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5U3RhZ2VDbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzdGFnZV9jbGVhcicsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheVN0YWdlRmFpbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzdGFnZV9mYWlsJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ0FORFlfQ0FUQUxPRywgR2FtZVN0YXRlU25hcHNob3QsIElOR1JFRElFTlRfQVNTRVQsIFNhdmVEYXRhLCBTWVJVUF9BU1NFVCB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0QWxsQmFzZVN0YWdlcyB9IGZyb20gJy4vc3RhZ2VzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uUGxheTogKCkgPT4gdm9pZDtcbiAgb25TdGFydEJsaXR6OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdFN0YWdlOiAoc3RhZ2U6IG51bWJlcikgPT4gdm9pZDtcbiAgb25OZXh0U3RhZ2U6ICgpID0+IHZvaWQ7XG4gIG9uUmV0cnk6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvblBhdXNlRm9yTW9kYWw6IChwYXVzZWQ6IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmNvbnN0IFNWR19TT1VORF9PTiA9IGA8c3ZnIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48cGF0aCBkPVwiTTE1LjUgOC41YTUgNSAwIDAgMSAwIDdcIi8+PHBhdGggZD1cIk0xOSA1YTkuNSA5LjUgMCAwIDEgMCAxNFwiLz48L3N2Zz5gO1xuY29uc3QgU1ZHX1NPVU5EX09GRiA9IGA8c3ZnIHdpZHRoPVwiMThcIiBoZWlnaHQ9XCIxOFwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48bGluZSB4MT1cIjIzXCIgeTE9XCI5XCIgeDI9XCIxN1wiIHkyPVwiMTVcIi8+PGxpbmUgeDE9XCIxN1wiIHkxPVwiOVwiIHgyPVwiMjNcIiB5Mj1cIjE1XCIvPjwvc3ZnPmA7XG5jb25zdCBTVkdfQk9MVCA9IGA8c3ZnIGNsYXNzPVwidWktaWNvXCIgd2lkdGg9XCIxNVwiIGhlaWdodD1cIjE1XCIgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJjdXJyZW50Q29sb3JcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48cGF0aCBkPVwiTTEzIDJMNCAxNGg3bC0xIDggOS0xMmgtN2wxLTh6XCIvPjwvc3ZnPmA7XG5jb25zdCBTVkdfVFJPUEhZID0gYDxzdmcgY2xhc3M9XCJ1aS1pY29cIiB3aWR0aD1cIjE1XCIgaGVpZ2h0PVwiMTVcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48cGF0aCBkPVwiTTggMjFoOFwiLz48cGF0aCBkPVwiTTEyIDE3djRcIi8+PHBhdGggZD1cIk03IDRoMTB2NWE1IDUgMCAwIDEtMTAgMFY0elwiLz48cGF0aCBkPVwiTTcgNkg0djJhMyAzIDAgMCAwIDMgM1wiLz48cGF0aCBkPVwiTTE3IDZoM3YyYTMgMyAwIDAgMS0zIDNcIi8+PC9zdmc+YDtcbmNvbnN0IFNWR19TVEFSID0gYDxzdmcgY2xhc3M9XCJ1aS1pY29cIiB3aWR0aD1cIjE1XCIgaGVpZ2h0PVwiMTVcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cImN1cnJlbnRDb2xvclwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPjxwb2x5Z29uIHBvaW50cz1cIjEyIDIgMTUuMSA4LjMgMjIgOS4zIDE3IDE0LjEgMTguMiAyMSAxMiAxNy43IDUuOCAyMSA3IDE0LjEgMiA5LjMgOC45IDguMyAxMiAyXCIvPjwvc3ZnPmA7XG5jb25zdCBTVkdfSUNFID0gYDxzdmcgY2xhc3M9XCJ1aS1pY29cIiB3aWR0aD1cIjE2XCIgaGVpZ2h0PVwiMTZcIiB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCIjOWJlZWZmXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PHJlY3QgeD1cIjRcIiB5PVwiNFwiIHdpZHRoPVwiMTZcIiBoZWlnaHQ9XCIxNlwiIHJ4PVwiM1wiIGZpbGw9XCJyZ2JhKDE1NSwyMzgsMjU1LDAuMjIpXCIvPjxsaW5lIHgxPVwiOFwiIHkxPVwiOFwiIHgyPVwiMTNcIiB5Mj1cIjEzXCIvPjxsaW5lIHgxPVwiMTZcIiB5MT1cIjlcIiB4Mj1cIjEyXCIgeTI9XCIxM1wiLz48L3N2Zz5gO1xuY29uc3QgU1ZHX0NBR0UgPSBgPHN2ZyBjbGFzcz1cInVpLWljb1wiIHdpZHRoPVwiMTZcIiBoZWlnaHQ9XCIxNlwiIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmZmUyOWNcIiBzdHJva2Utd2lkdGg9XCIyLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIiBhcmlhLWhpZGRlbj1cInRydWVcIj48cmVjdCB4PVwiNFwiIHk9XCI0XCIgd2lkdGg9XCIxNlwiIGhlaWdodD1cIjE2XCIgcng9XCIzXCIvPjxsaW5lIHgxPVwiNFwiIHkxPVwiMTJcIiB4Mj1cIjIwXCIgeTI9XCIxMlwiLz48bGluZSB4MT1cIjEyXCIgeTE9XCI0XCIgeDI9XCIxMlwiIHkyPVwiMjBcIi8+PC9zdmc+YDtcblxuZXhwb3J0IGNsYXNzIEdhbWVVSSB7XG4gIHByaXZhdGUgaHVkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkJykhO1xuICBwcml2YXRlIHRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykhO1xuICBwcml2YXRlIHN0YWdlU2VsZWN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2Utc2VsZWN0LXNjcmVlbicpITtcbiAgcHJpdmF0ZSByZXN1bHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc2NyZWVuJykhO1xuXG4gIHByaXZhdGUgc3RhZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhZ2UnKSE7XG4gIHByaXZhdGUgbGltaXRMYWJlbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1saW1pdC1sYWJlbCcpITtcbiAgcHJpdmF0ZSBtb3Zlc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb3ZlcycpITtcbiAgcHJpdmF0ZSBzY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBvYmplY3RpdmVzTGFiZWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtb2JqZWN0aXZlcy1sYWJlbCcpITtcbiAgcHJpdmF0ZSBvYmplY3RpdmVzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9iamVjdGl2ZXMnKSE7XG4gIHByaXZhdGUgcnVzaFBjdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ydXNoLXBjdCcpITtcbiAgcHJpdmF0ZSBydXNoRmlsbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ydXNoLWZpbGwnKSE7XG4gIHByaXZhdGUgaGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oaW50JykhO1xuXG4gIHByaXZhdGUgdGl0bGVCZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpITtcbiAgcHJpdmF0ZSBidG5QbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQmxpdHogPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJsaXR6JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhZ2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFnZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFnZXNIdWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YWdlcy1odWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbG9zZVNlbGVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2Utc2VsZWN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU2VsZWN0QmxpdHogPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNlbGVjdC1ibGl0eicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNlbGVjdEJsaXR6U3ViRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VsZWN0LWJsaXR6LXN1YicpITtcbiAgcHJpdmF0ZSBzdGFnZXNHcmlkRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2VzLWdyaWQnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlc3VsdFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFN1YnRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN1YnRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdFN0YXJzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXN0YXJzJykhO1xuICBwcml2YXRlIHJlc3VsdFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXNjb3JlJykhO1xuICBwcml2YXRlIHJlc3VsdEJlc3RMYWJlbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1iZXN0LWxhYmVsJykhO1xuICBwcml2YXRlIHJlc3VsdEJlc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYmVzdCcpITtcbiAgcHJpdmF0ZSBidG5OZXh0U3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtc3RhZ2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXRyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV0cnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN1bHRTdGFnZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3VsdC1zdGFnZXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGxhc3RPYmplY3RpdmVTaWcgPSAnJztcbiAgcHJpdmF0ZSBzdGFnZVNlbGVjdE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXRlc3RQcm9ncmVzczogU2F2ZURhdGEgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMixcbiAgICB1bmxvY2tlZFN0YWdlOiAxLFxuICAgIGhpZ2hTY29yZTogMCxcbiAgICBibGl0ekhpZ2hTY29yZTogMCxcbiAgICBzdGFnZVN0YXJzOiB7fSxcbiAgfTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGNhbGxiYWNrczogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmJ0blBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlU3RhZ2VTZWxlY3QoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuQmxpdHouYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlU3RhZ2VTZWxlY3QoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRCbGl0eigpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU2VsZWN0QmxpdHouYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlU3RhZ2VTZWxlY3QoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRCbGl0eigpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU3RhZ2VzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5vcGVuU3RhZ2VTZWxlY3QoKSk7XG4gICAgdGhpcy5idG5TdGFnZXNIdWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLm9wZW5TdGFnZVNlbGVjdCgpKTtcbiAgICB0aGlzLmJ0blJlc3VsdFN0YWdlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMub3BlblN0YWdlU2VsZWN0KCkpO1xuICAgIHRoaXMuYnRuQ2xvc2VTZWxlY3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNsb3NlU3RhZ2VTZWxlY3QoKSk7XG4gICAgdGhpcy5idG5OZXh0U3RhZ2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vbk5leHRTdGFnZSgpKTtcbiAgICB0aGlzLmJ0blJldHJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXRyeSgpKTtcbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc3RhcnQoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZUljb24obXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgdGhpcy5oaW50RWwudGV4dENvbnRlbnQgPSBpc0NvYXJzZSA/ICdTd2lwZSBvciB0YXAgdG8gc3dhcCcgOiAnRHJhZyBvciBjbGljayB0byBzd2FwJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlSWNvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS5pbm5lckhUTUwgPSBtdXRlZCA/IFNWR19TT1VORF9PRkYgOiBTVkdfU09VTkRfT047XG4gICAgdGhpcy5idG5NdXRlLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5sYXRlc3RQcm9ncmVzcyA9IHtcbiAgICAgIC4uLnByb2dyZXNzLFxuICAgICAgc3RhZ2VTdGFyczogeyAuLi5wcm9ncmVzcy5zdGFnZVN0YXJzIH0sXG4gICAgfTtcblxuICAgIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICAgIGlmIChwcm9ncmVzcy51bmxvY2tlZFN0YWdlID4gMSkgcGFydHMucHVzaChgU3RhZ2UgJHtwcm9ncmVzcy51bmxvY2tlZFN0YWdlfWApO1xuICAgIGlmIChwcm9ncmVzcy5oaWdoU2NvcmUgPiAwKSBwYXJ0cy5wdXNoKGBCZXN0ICR7cHJvZ3Jlc3MuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9YCk7XG4gICAgaWYgKHByb2dyZXNzLmJsaXR6SGlnaFNjb3JlID4gMCkgcGFydHMucHVzaChgQmxpdHogJHtwcm9ncmVzcy5ibGl0ekhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfWApO1xuXG4gICAgaWYgKHBhcnRzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0RWwuc3R5bGUuZGlzcGxheSA9ICdpbmxpbmUtZmxleCc7XG4gICAgICB0aGlzLnRpdGxlQmVzdEVsLnRleHRDb250ZW50ID0gcGFydHMuam9pbignIFx1MDBCNyAnKTtcbiAgICAgIHRoaXMuYnRuUGxheS50ZXh0Q29udGVudCA9IHByb2dyZXNzLnVubG9ja2VkU3RhZ2UgPiAxID8gYFNUQUdFICR7cHJvZ3Jlc3MudW5sb2NrZWRTdGFnZX1gIDogJ1BMQVknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdEVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB0aGlzLmJ0blBsYXkudGV4dENvbnRlbnQgPSAnUExBWSc7XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RCbGl0elN1YkVsLnRleHRDb250ZW50ID1cbiAgICAgIHByb2dyZXNzLmJsaXR6SGlnaFNjb3JlID4gMFxuICAgICAgICA/IGBCZXN0ICR7cHJvZ3Jlc3MuYmxpdHpIaWdoU2NvcmUudG9Mb2NhbGVTdHJpbmcoKX0gXHUwMEI3IFN1Z2FyIFJ1c2ggKzVzYFxuICAgICAgICA6ICc2MHMgXHUwMEI3IFN1Z2FyIFJ1c2ggKzVzJztcblxuICAgIGlmICh0aGlzLnN0YWdlU2VsZWN0T3Blbikge1xuICAgICAgdGhpcy5yZW5kZXJTdGFnZUNhcmRzKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG9wZW5TdGFnZVNlbGVjdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlU2VsZWN0T3BlbiA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJTdGFnZUNhcmRzKCk7XG4gICAgdGhpcy5zdGFnZVNlbGVjdEVsLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblBhdXNlRm9yTW9kYWwodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VTdGFnZVNlbGVjdCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhZ2VTZWxlY3RPcGVuKSByZXR1cm47XG4gICAgdGhpcy5zdGFnZVNlbGVjdE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLnN0YWdlU2VsZWN0RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uUGF1c2VGb3JNb2RhbChmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0YWdlQ2FyZHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZXNHcmlkRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgY29uc3Qgc3RhZ2VzID0gZ2V0QWxsQmFzZVN0YWdlcygpO1xuICAgIGZvciAoY29uc3Qgc3Qgb2Ygc3RhZ2VzKSB7XG4gICAgICBjb25zdCBlYXJuZWQgPSB0aGlzLmxhdGVzdFByb2dyZXNzLnN0YWdlU3RhcnNbU3RyaW5nKHN0LnN0YWdlKV0gPz8gMDtcbiAgICAgIGNvbnN0IGlzQ3VycmVudCA9IHN0LnN0YWdlID09PSB0aGlzLmxhdGVzdFByb2dyZXNzLnVubG9ja2VkU3RhZ2U7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBjYXJkLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHN0YWdlLWNhcmQke2lzQ3VycmVudCA/ICcgY3VycmVudCcgOiAnJ31gO1xuXG4gICAgICBjb25zdCBzdGFyc0h0bWwgPSBbMCwgMSwgMl1cbiAgICAgICAgLm1hcCgoaSkgPT4gYDxzcGFuIGNsYXNzPVwiJHtpIDwgZWFybmVkID8gJ2xpdCcgOiAnJ31cIj4ke1NWR19TVEFSfTwvc3Bhbj5gKVxuICAgICAgICAuam9pbignJyk7XG5cbiAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhZ2UtY2FyZC10b3BcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YWdlLWNhcmQtbnVtXCI+U1RBR0UgJHtzdC5zdGFnZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGFnZS1jYXJkLXN0YXJzXCIgYXJpYS1sYWJlbD1cIiR7ZWFybmVkfSBzdGFyc1wiPiR7c3RhcnNIdG1sfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGFnZS1jYXJkLW5hbWVcIj4ke3N0LnRpdGxlfTwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhZ2UtY2FyZC10YWdcIj4ke3N0LmNoYWxsZW5nZVRhZ308L2Rpdj5cbiAgICAgIGA7XG5cbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2xvc2VTdGFnZVNlbGVjdCgpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFN0YWdlKHN0LnN0YWdlKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnN0YWdlc0dyaWRFbC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3luY0xheW91dENsYXNzKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYm9keSA9IGRvY3VtZW50LmJvZHk7XG4gICAgYm9keS5jbGFzc0xpc3QucmVtb3ZlKCdsYXlvdXQtbGFuZHNjYXBlJywgJ2xheW91dC1sYW5kc2NhcGUtY29tcGFjdCcsICdsYXlvdXQtcG9ydHJhaXQnKTtcbiAgICBpZiAoaGVpZ2h0ID4gd2lkdGggKiAxLjA1KSB7XG4gICAgICBib2R5LmNsYXNzTGlzdC5hZGQoJ2xheW91dC1wb3J0cmFpdCcpO1xuICAgIH0gZWxzZSBpZiAoaGVpZ2h0IDw9IDQ4MCkge1xuICAgICAgYm9keS5jbGFzc0xpc3QuYWRkKCdsYXlvdXQtbGFuZHNjYXBlLWNvbXBhY3QnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYm9keS5jbGFzc0xpc3QuYWRkKCdsYXlvdXQtbGFuZHNjYXBlJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmb3JtYXRDbG9jayhzZWNvbmRzOiBudW1iZXIpOiBzdHJpbmcge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwoc2Vjb25kcykpO1xuICAgIGNvbnN0IG0gPSBNYXRoLmZsb29yKGNsYW1wZWQgLyA2MCk7XG4gICAgY29uc3QgcyA9IGNsYW1wZWQgJSA2MDtcbiAgICByZXR1cm4gYCR7bX06JHtzIDwgMTAgPyAnMCcgOiAnJ30ke3N9YDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90LCBzdGFnZVRpdGxlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlRWwuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHN0YXRlLnNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRFbC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpO1xuICAgIHRoaXMucmVzdWx0RWwuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyk7XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IGlzQmxpdHogPSBzdGF0ZS5tb2RlID09PSAnYmxpdHonO1xuICAgICAgaWYgKGlzQmxpdHopIHtcbiAgICAgICAgdGhpcy5zdGFnZUVsLmlubmVySFRNTCA9IGAke1NWR19CT0xUfTxzcGFuPkJMSVRaPC9zcGFuPmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YWdlRWwudGV4dENvbnRlbnQgPSBgU1RBR0UgJHtzdGF0ZS5zdGFnZX1gO1xuICAgICAgfVxuICAgICAgdGhpcy5zdGFnZUVsLmNsYXNzTGlzdC50b2dnbGUoJ2JsaXR6JywgaXNCbGl0eik7XG5cbiAgICAgIGlmIChpc0JsaXR6KSB7XG4gICAgICAgIHRoaXMubGltaXRMYWJlbEVsLnRleHRDb250ZW50ID0gJ1RpbWUnO1xuICAgICAgICB0aGlzLm1vdmVzRWwudGV4dENvbnRlbnQgPSB0aGlzLmZvcm1hdENsb2NrKHN0YXRlLnRpbWVMZWZ0KTtcbiAgICAgICAgdGhpcy5tb3Zlc0VsLmNsYXNzTGlzdC50b2dnbGUoJ2xvdy1tb3ZlcycsIHN0YXRlLnRpbWVMZWZ0IDw9IDEwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubGltaXRMYWJlbEVsLnRleHRDb250ZW50ID0gJ01vdmVzJztcbiAgICAgICAgdGhpcy5tb3Zlc0VsLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLm1vdmVzTGVmdCk7XG4gICAgICAgIHRoaXMubW92ZXNFbC5jbGFzc0xpc3QudG9nZ2xlKCdsb3ctbW92ZXMnLCBzdGF0ZS5tb3Zlc0xlZnQgPD0gNSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IHN0YXRlLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG5cbiAgICAgIGNvbnN0IHJ1c2hQY3QgPSBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoc3RhdGUuc3VnYXJSdXNoKSk7XG4gICAgICB0aGlzLnJ1c2hQY3RFbC50ZXh0Q29udGVudCA9IGAke3J1c2hQY3R9JWA7XG4gICAgICB0aGlzLnJ1c2hGaWxsRWwuc3R5bGUud2lkdGggPSBgJHtydXNoUGN0fSVgO1xuICAgICAgdGhpcy5ydXNoRmlsbEVsLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHJ1c2hQY3QgPj0gODApO1xuXG4gICAgICBpZiAoaXNCbGl0eikge1xuICAgICAgICB0aGlzLm9iamVjdGl2ZXNMYWJlbEVsLnRleHRDb250ZW50ID0gJ0JsaXR6JztcbiAgICAgICAgY29uc3Qgc2lnID0gYGJsaXR6OiR7c3RhdGUuYmxpdHpIaWdoU2NvcmV9YDtcbiAgICAgICAgaWYgKHNpZyAhPT0gdGhpcy5sYXN0T2JqZWN0aXZlU2lnKSB7XG4gICAgICAgICAgdGhpcy5sYXN0T2JqZWN0aXZlU2lnID0gc2lnO1xuICAgICAgICAgIHRoaXMub2JqZWN0aXZlc0VsLmlubmVySFRNTCA9IGBcbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJvYmotcGlsbCBibGl0ei1waWxsXCI+JHtTVkdfVFJPUEhZfTxzcGFuPkJlc3QgJHtzdGF0ZS5ibGl0ekhpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJvYmotcGlsbCBibGl0ei1waWxsXCI+JHtTVkdfQk9MVH08c3Bhbj5SdXNoICs1czwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICBgO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLm9iamVjdGl2ZXNMYWJlbEVsLnRleHRDb250ZW50ID0gJ0dvYWxzJztcbiAgICAgICAgY29uc3Qgc2lnID0gc3RhdGUub2JqZWN0aXZlc1xuICAgICAgICAgIC5tYXAoKG8pID0+IGAke28ua2luZH06JHtvLmNvbG9yID8/ICcnfToke01hdGgubWluKG8uY3VycmVudCwgby50YXJnZXQpfS8ke28udGFyZ2V0fWApXG4gICAgICAgICAgLmpvaW4oJ3wnKTtcbiAgICAgICAgaWYgKHNpZyAhPT0gdGhpcy5sYXN0T2JqZWN0aXZlU2lnKSB7XG4gICAgICAgICAgdGhpcy5sYXN0T2JqZWN0aXZlU2lnID0gc2lnO1xuICAgICAgICAgIHRoaXMub2JqZWN0aXZlc0VsLmlubmVySFRNTCA9ICcnO1xuICAgICAgICAgIGZvciAoY29uc3Qgb2JqIG9mIHN0YXRlLm9iamVjdGl2ZXMpIHtcbiAgICAgICAgICAgIGNvbnN0IGRvbmUgPSBvYmouY3VycmVudCA+PSBvYmoudGFyZ2V0O1xuICAgICAgICAgICAgY29uc3QgcGlsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICAgICAgcGlsbC5jbGFzc05hbWUgPSBgb2JqLXBpbGwke2RvbmUgPyAnIGRvbmUnIDogJyd9YDtcbiAgICAgICAgICAgIGNvbnN0IGN1ciA9IE1hdGgubWluKG9iai5jdXJyZW50LCBvYmoudGFyZ2V0KTtcbiAgICAgICAgICAgIGlmIChvYmoua2luZCA9PT0gJ3Njb3JlJykge1xuICAgICAgICAgICAgICBwaWxsLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cIm9iai1zdGFyXCI+JHtTVkdfU1RBUn08L3NwYW4+PHNwYW4+JHtjdXIudG9Mb2NhbGVTdHJpbmcoKX0vJHtvYmoudGFyZ2V0LnRvTG9jYWxlU3RyaW5nKCl9PC9zcGFuPmA7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKG9iai5raW5kID09PSAnY29sbGVjdCcpIHtcbiAgICAgICAgICAgICAgY29uc3QgbWV0YSA9IENBTkRZX0NBVEFMT0dbb2JqLmNvbG9yID8/IDBdO1xuICAgICAgICAgICAgICBwaWxsLmlubmVySFRNTCA9IGA8aW1nIGNsYXNzPVwib2JqLWljb25cIiBzcmM9XCIke21ldGEuYXNzZXRQYXRofVwiIGFsdD1cIiR7bWV0YS5uYW1lfVwiIC8+PHNwYW4+JHtjdXJ9LyR7b2JqLnRhcmdldH08L3NwYW4+YDtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAob2JqLmtpbmQgPT09ICdmcm9zdCcpIHtcbiAgICAgICAgICAgICAgcGlsbC5pbm5lckhUTUwgPSBgJHtTVkdfSUNFfTxzcGFuPiR7Y3VyfS8ke29iai50YXJnZXR9PC9zcGFuPmA7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKG9iai5raW5kID09PSAnY2FnZScpIHtcbiAgICAgICAgICAgICAgcGlsbC5pbm5lckhUTUwgPSBgJHtTVkdfQ0FHRX08c3Bhbj4ke2N1cn0vJHtvYmoudGFyZ2V0fTwvc3Bhbj5gO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChvYmoua2luZCA9PT0gJ2luZ3JlZGllbnQnKSB7XG4gICAgICAgICAgICAgIHBpbGwuaW5uZXJIVE1MID0gYDxpbWcgY2xhc3M9XCJvYmotaWNvblwiIHNyYz1cIiR7SU5HUkVESUVOVF9BU1NFVC5hc3NldFBhdGh9XCIgYWx0PVwiQ2hlcnJ5XCIgLz48c3Bhbj4ke2N1cn0vJHtvYmoudGFyZ2V0fTwvc3Bhbj5gO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChvYmoua2luZCA9PT0gJ3N5cnVwJykge1xuICAgICAgICAgICAgICBwaWxsLmlubmVySFRNTCA9IGA8aW1nIGNsYXNzPVwib2JqLWljb25cIiBzcmM9XCIke1NZUlVQX0FTU0VULmFzc2V0UGF0aH1cIiBhbHQ9XCJTeXJ1cFwiIC8+PHNwYW4+JHtjdXJ9LyR7b2JqLnRhcmdldH08L3NwYW4+YDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHRoaXMub2JqZWN0aXZlc0VsLmFwcGVuZENoaWxkKHBpbGwpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChzdGF0ZS5tb2RlID09PSAnYmxpdHonKSB7XG4gICAgICAgIHRoaXMucmVzdWx0VGl0bGVFbC50ZXh0Q29udGVudCA9IFwiVElNRSdTIFVQXCI7XG4gICAgICAgIHRoaXMucmVzdWx0U3VidGl0bGVFbC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgc3RhdGUuc2NvcmUgPj0gc3RhdGUuYmxpdHpIaWdoU2NvcmUgJiYgc3RhdGUuc2NvcmUgPiAwXG4gICAgICAgICAgICA/ICdOZXcgaGlnaCBzY29yZSdcbiAgICAgICAgICAgIDogJzYwLXNlY29uZCBydW4gY29tcGxldGUnO1xuICAgICAgICB0aGlzLnJlc3VsdFNjb3JlRWwudGV4dENvbnRlbnQgPSBzdGF0ZS5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgICAgICB0aGlzLnJlc3VsdEJlc3RMYWJlbEVsLnRleHRDb250ZW50ID0gJ0JsaXR6IEJlc3QnO1xuICAgICAgICB0aGlzLnJlc3VsdEJlc3RFbC50ZXh0Q29udGVudCA9IHN0YXRlLmJsaXR6SGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgICAgIHRoaXMuYnRuTmV4dFN0YWdlLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICAgIHRoaXMuYnRuUmV0cnkudGV4dENvbnRlbnQgPSAnUExBWSBBR0FJTic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpZiAoc3RhdGUud29uKSB7XG4gICAgICAgICAgdGhpcy5yZXN1bHRUaXRsZUVsLnRleHRDb250ZW50ID0gJ1NUQUdFIENMRUFSJztcbiAgICAgICAgICB0aGlzLnJlc3VsdFN1YnRpdGxlRWwudGV4dENvbnRlbnQgPSBzdGFnZVRpdGxlO1xuICAgICAgICB9IGVsc2UgaWYgKHN0YXRlLmZhaWxSZWFzb24gPT09ICdib21iJykge1xuICAgICAgICAgIHRoaXMucmVzdWx0VGl0bGVFbC50ZXh0Q29udGVudCA9ICdCT01CIERFVE9OQVRFRCc7XG4gICAgICAgICAgdGhpcy5yZXN1bHRTdWJ0aXRsZUVsLnRleHRDb250ZW50ID0gJ0EgY291bnRkb3duIGJvbWIgcmVhY2hlZCAwJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnJlc3VsdFRpdGxlRWwudGV4dENvbnRlbnQgPSAnT1VUIE9GIE1PVkVTJztcbiAgICAgICAgICB0aGlzLnJlc3VsdFN1YnRpdGxlRWwudGV4dENvbnRlbnQgPSBzdGFnZVRpdGxlO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVzdWx0U2NvcmVFbC50ZXh0Q29udGVudCA9IHN0YXRlLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgICAgIHRoaXMucmVzdWx0QmVzdExhYmVsRWwudGV4dENvbnRlbnQgPSAnQmVzdCc7XG4gICAgICAgIHRoaXMucmVzdWx0QmVzdEVsLnRleHRDb250ZW50ID0gc3RhdGUuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgICAgIHRoaXMuYnRuTmV4dFN0YWdlLnN0eWxlLmRpc3BsYXkgPSBzdGF0ZS53b24gPyAnaW5saW5lLWJsb2NrJyA6ICdub25lJztcbiAgICAgICAgdGhpcy5idG5SZXRyeS50ZXh0Q29udGVudCA9IHN0YXRlLndvbiA/ICdSRVBMQVknIDogJ1RSWSBBR0FJTic7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHN0YXJFbHMgPSB0aGlzLnJlc3VsdFN0YXJzRWwucXVlcnlTZWxlY3RvckFsbCgnLnN0YXItaWNvbicpO1xuICAgICAgc3RhckVscy5mb3JFYWNoKChlbCwgaWR4KSA9PiB7XG4gICAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2Vhcm5lZCcsIHN0YXRlLndvbiAmJiBpZHggPCBzdGF0ZS5zdGFyc0Vhcm5lZCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnZ2Vtc3RvbmVfY2FzY2FkZV9zYXZlJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMixcbiAgdW5sb2NrZWRTdGFnZTogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBibGl0ekhpZ2hTY29yZTogMCxcbiAgc3RhZ2VTdGFyczoge30sXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgc3RhZ2VTdGFyczoge30gfTtcbiAgfVxuICBjb25zdCBzdGFyczogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuICBpZiAocmF3LnN0YWdlU3RhcnMgJiYgdHlwZW9mIHJhdy5zdGFnZVN0YXJzID09PSAnb2JqZWN0Jykge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHJhdy5zdGFnZVN0YXJzKSkge1xuICAgICAgaWYgKHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikpIHtcbiAgICAgICAgc3RhcnNba10gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBNYXRoLmZsb29yKHYpKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMixcbiAgICB1bmxvY2tlZFN0YWdlOlxuICAgICAgdHlwZW9mIHJhdy51bmxvY2tlZFN0YWdlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUocmF3LnVubG9ja2VkU3RhZ2UpICYmIHJhdy51bmxvY2tlZFN0YWdlID49IDFcbiAgICAgICAgPyBNYXRoLmZsb29yKHJhdy51bmxvY2tlZFN0YWdlKVxuICAgICAgICA6IDEsXG4gICAgaGlnaFNjb3JlOlxuICAgICAgdHlwZW9mIHJhdy5oaWdoU2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSAmJiByYXcuaGlnaFNjb3JlID49IDBcbiAgICAgICAgPyBNYXRoLmZsb29yKHJhdy5oaWdoU2NvcmUpXG4gICAgICAgIDogMCxcbiAgICBibGl0ekhpZ2hTY29yZTpcbiAgICAgIHR5cGVvZiByYXcuYmxpdHpIaWdoU2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXcuYmxpdHpIaWdoU2NvcmUpICYmIHJhdy5ibGl0ekhpZ2hTY29yZSA+PSAwXG4gICAgICAgID8gTWF0aC5mbG9vcihyYXcuYmxpdHpIaWdoU2NvcmUpXG4gICAgICAgIDogMCxcbiAgICBzdGFnZVN0YXJzOiBzdGFycyxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRTbmFwc2hvdCgpIH0pLCB7IGludGVydmFsTXM6IDEyMDAwIH0pO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FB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QUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsU0FBSyxhQUFhLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDbkMsZUFBUyxnQkFBZ0IsS0FBSyxJQUFJLFNBQVMsZUFBZSxPQUFPLGFBQWE7QUFDOUUsZUFBUyxZQUFZLEtBQUssSUFBSSxTQUFTLFdBQVcsT0FBTyxTQUFTO0FBQ2xFLGVBQVMsaUJBQWlCLEtBQUssSUFBSSxTQUFTLGdCQUFnQixPQUFPLGNBQWM7QUFDakYsaUJBQVcsQ0FBQyxHQUFHLENBQUMsS0FBSyxPQUFPLFFBQVEsT0FBTyxVQUFVLEdBQUc7QUFDdEQsaUJBQVMsV0FBVyxDQUFDLElBQUksS0FBSyxJQUFJLFNBQVMsV0FBVyxDQUFDLEtBQUssR0FBRyxDQUFDO0FBQUEsTUFDbEU7QUFDQSxVQUFJLE1BQU0sWUFBWSxFQUFFLFdBQVcsU0FBUztBQUMxQyx1QkFBZSxTQUFTO0FBQUEsTUFDMUI7QUFDQSxZQUFNLGVBQWUsU0FBUyxXQUFXLFNBQVMsY0FBYztBQUNoRSxTQUFHLGVBQWUsUUFBUTtBQUFBLElBQzVCLENBQUM7QUFFRCxpQkFBYSxPQUFPLEVBQUUsR0FBRyxTQUFTLEVBQUU7QUFFcEMsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0sWUFBWTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxPQUFPO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLFVBQVUsSUFBSTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxVQUFVLEtBQUs7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsV0FBVyxPQUFnQjtBQUN6QixXQUFHLGlCQUFpQjtBQUNwQixzQkFBYztBQUNkLHVCQUFlLFNBQVM7QUFDeEIsY0FBTSxXQUFXLFlBQVk7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsYUFBYTtBQUNYLFdBQUcsaUJBQWlCO0FBQ3BCLHNCQUFjO0FBQ2QsY0FBTSxXQUFXO0FBQUEsTUFDbkI7QUFBQSxNQUNBLG1CQUFtQjtBQUNqQixlQUFPLE1BQU0saUJBQWlCO0FBQUEsTUFDaEM7QUFBQSxNQUNBLG1CQUFtQjtBQUNqQixlQUFPLE1BQU0sb0JBQW9CO0FBQUEsTUFDbkM7QUFBQSxJQUNGO0FBRUEsaUNBQTZCO0FBQUEsRUFDL0I7QUFFQSxXQUFTLCtCQUFxQztBQUM1QyxRQUFJLE9BQU8sY0FBYyxlQUFlLEVBQUUsbUJBQW1CLFdBQVk7QUFDekUsVUFBTSxRQUFRLE9BQU8sVUFBVTtBQUMvQixRQUFJLFVBQVUsWUFBWSxVQUFVLFFBQVM7QUFDN0MsV0FBTyxpQkFBaUIsUUFBUSxNQUFNO0FBQ3BDLGdCQUFVLGNBQWMsU0FBUyxXQUFXLEVBQUUsT0FBTyxLQUFLLENBQUMsRUFBRSxNQUFNLE1BQU07QUFBQSxNQUV6RSxDQUFDO0FBQUEsSUFDSCxDQUFDO0FBQUEsRUFDSDtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
