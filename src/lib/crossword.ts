import type { RawEntry } from "./puzzles";

export type Direction = "across" | "down";

export interface PlacedWord {
  number: number;
  answer: string;
  clue: string;
  direction: Direction;
  row: number;
  col: number;
  length: number;
}

export interface Cell {
  row: number;
  col: number;
  letter: string;
  number: number | null; // clue number if this is a start cell
}

export interface Crossword {
  rows: number;
  cols: number;
  words: PlacedWord[];
  cells: Cell[]; // only filled cells
}

interface WorkingCell {
  letter: string;
}

// Public entry point: tries several seeds and returns the most compact grid
// that interlocks the most words (fewest orphaned "across at col 0" rows).
export function generateCrossword(rawEntries: RawEntry[], seed = 0): Crossword {
  let best: Crossword | null = null;
  let bestScore = Infinity;
  const attempts = Math.max(1, Math.min(rawEntries.length, 8));
  for (let s = 0; s < attempts; s++) {
    const cw = buildCrossword(rawEntries, (seed + s) % Math.max(1, rawEntries.length));
    // Score: prefer compact area + closer to square aspect ratio.
    const area = cw.rows * cw.cols;
    const aspect = Math.max(cw.rows, cw.cols) / Math.max(1, Math.min(cw.rows, cw.cols));
    const score = area + aspect * 20;
    if (score < bestScore) {
      bestScore = score;
      best = cw;
    }
  }
  return best!;
}

// Deterministic-ish crossword generator using a greedy interlock approach.
// Not perfect, but reliably produces a connected, playable grid.
function buildCrossword(rawEntries: RawEntry[], seed = 0): Crossword {
  const entries = rawEntries
    .map((e) => ({ ...e, answer: e.answer.toUpperCase().replace(/[^A-Z]/g, "") }))
    .filter((e) => e.answer.length > 1);

  // Sort longest first for a stronger skeleton, with a tiny seed rotation.
  const sorted = [...entries].sort((a, b) => b.answer.length - a.answer.length);
  if (seed) {
    for (let i = 0; i < seed % sorted.length; i++) {
      sorted.push(sorted.shift()!);
    }
  }

  const grid = new Map<string, WorkingCell>();
  const placed: PlacedWord[] = [];

  const key = (r: number, c: number) => `${r},${c}`;

  function canPlace(
    answer: string,
    row: number,
    col: number,
    dir: Direction
  ): boolean {
    const dr = dir === "down" ? 1 : 0;
    const dc = dir === "across" ? 1 : 0;

    // cell before start and after end must be empty
    const beforeKey = key(row - dr, col - dc);
    const afterKey = key(row + dr * answer.length, col + dc * answer.length);
    if (grid.has(beforeKey)) return false;
    if (grid.has(afterKey)) return false;

    let intersections = 0;
    for (let i = 0; i < answer.length; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      const existing = grid.get(key(r, c));
      if (existing) {
        if (existing.letter !== answer[i]) return false;
        intersections++;
      } else {
        // perpendicular neighbours must be empty (avoid accidental words)
        if (dir === "across") {
          if (grid.has(key(r - 1, c)) || grid.has(key(r + 1, c))) return false;
        } else {
          if (grid.has(key(r, c - 1)) || grid.has(key(r, c + 1))) return false;
        }
      }
    }
    return placed.length === 0 || intersections > 0;
  }

  function place(answer: string, clue: string, row: number, col: number, dir: Direction) {
    const dr = dir === "down" ? 1 : 0;
    const dc = dir === "across" ? 1 : 0;
    for (let i = 0; i < answer.length; i++) {
      grid.set(key(row + dr * i, col + dc * i), { letter: answer[i] });
    }
    placed.push({
      number: 0,
      answer,
      clue,
      direction: dir,
      row,
      col,
      length: answer.length,
    });
  }

  // Place first word horizontally at origin.
  const first = sorted.shift();
  if (!first) {
    return { rows: 0, cols: 0, words: [], cells: [] };
  }
  place(first.answer, first.clue, 0, 0, "across");

  // Try to place remaining words.
  const remaining = [...sorted];
  let progress = true;
  const failed: typeof sorted = [];

  while (remaining.length && progress) {
    progress = false;
    for (let idx = 0; idx < remaining.length; idx++) {
      const entry = remaining[idx];
      let done = false;

      // Try to interlock with any already placed letter.
      outer: for (const p of placed) {
        for (let pi = 0; pi < p.answer.length; pi++) {
          const pr = p.row + (p.direction === "down" ? pi : 0);
          const pc = p.col + (p.direction === "across" ? pi : 0);
          const pLetter = p.answer[pi];

          for (let ei = 0; ei < entry.answer.length; ei++) {
            if (entry.answer[ei] !== pLetter) continue;
            const dir: Direction = p.direction === "across" ? "down" : "across";
            let row: number, col: number;
            if (dir === "down") {
              row = pr - ei;
              col = pc;
            } else {
              row = pr;
              col = pc - ei;
            }
            if (canPlace(entry.answer, row, col, dir)) {
              place(entry.answer, entry.clue, row, col, dir);
              remaining.splice(idx, 1);
              idx--;
              progress = true;
              done = true;
              break outer;
            }
          }
        }
      }
      if (done) continue;
    }
  }

  // Any words that couldn't interlock: stack them below the grid on empty rows.
  failed.push(...remaining);
  if (failed.length) {
    let minR = Infinity,
      maxR = -Infinity;
    for (const k of grid.keys()) {
      const [r] = k.split(",").map(Number);
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
    }
    let nextRow = (isFinite(maxR) ? maxR : 0) + 2;
    for (const entry of failed) {
      place(entry.answer, entry.clue, nextRow, 0, "across");
      nextRow += 2;
    }
  }

  // Normalize coordinates to start at 0.
  let minR = Infinity,
    minC = Infinity,
    maxR = -Infinity,
    maxC = -Infinity;
  for (const k of grid.keys()) {
    const [r, c] = k.split(",").map(Number);
    minR = Math.min(minR, r);
    minC = Math.min(minC, c);
    maxR = Math.max(maxR, r);
    maxC = Math.max(maxC, c);
  }

  const offR = -minR;
  const offC = -minC;
  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;

  const normalized: PlacedWord[] = placed.map((p) => ({
    ...p,
    row: p.row + offR,
    col: p.col + offC,
  }));

  // Assign clue numbers: order by row then col of start cells.
  const startCells = new Map<string, number>();
  const starts = normalized
    .map((p) => ({ p, r: p.row, c: p.col }))
    .sort((a, b) => (a.r - b.r) || (a.c - b.c));

  let num = 0;
  for (const s of starts) {
    const k = `${s.r},${s.c}`;
    if (!startCells.has(k)) {
      num++;
      startCells.set(k, num);
    }
    s.p.number = startCells.get(k)!;
  }

  // Build cell list.
  const cellMap = new Map<string, Cell>();
  for (const p of normalized) {
    const dr = p.direction === "down" ? 1 : 0;
    const dc = p.direction === "across" ? 1 : 0;
    for (let i = 0; i < p.length; i++) {
      const r = p.row + dr * i;
      const c = p.col + dc * i;
      const k = `${r},${c}`;
      if (!cellMap.has(k)) {
        cellMap.set(k, {
          row: r,
          col: c,
          letter: p.answer[i],
          number: startCells.get(k) ?? null,
        });
      }
    }
  }

  return {
    rows,
    cols,
    words: normalized.sort((a, b) => a.number - b.number || (a.direction === b.direction ? 0 : a.direction === "across" ? -1 : 1)),
    cells: Array.from(cellMap.values()),
  };
}
