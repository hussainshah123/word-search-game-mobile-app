import { createRng, randInt, shuffle, Rng } from './rng';
import { LevelConfig, Placement, Puzzle } from './types';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function canPlace(
  grid: string[][],
  size: number,
  word: string,
  row: number,
  col: number,
  dr: number,
  dc: number,
): boolean {
  const endR = row + dr * (word.length - 1);
  const endC = col + dc * (word.length - 1);
  if (endR < 0 || endR >= size || endC < 0 || endC >= size) return false;
  for (let i = 0; i < word.length; i++) {
    const cell = grid[row + dr * i][col + dc * i];
    if (cell !== '' && cell !== word[i]) return false;
  }
  return true;
}

function place(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dr: number,
  dc: number,
) {
  for (let i = 0; i < word.length; i++) {
    grid[row + dr * i][col + dc * i] = word[i];
  }
}

function tryPlaceWord(
  rng: Rng,
  grid: string[][],
  size: number,
  word: string,
  config: LevelConfig,
): Placement | null {
  // Try every direction/position in random order until one fits.
  const dirs = shuffle(rng, config.directions);
  for (const { dr, dc } of dirs) {
    const cells: Array<[number, number]> = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) cells.push([r, c]);
    }
    const order = shuffle(rng, cells);
    for (const [row, col] of order) {
      if (canPlace(grid, size, word, row, col, dr, dc)) {
        place(grid, word, row, col, dr, dc);
        return { word, row, col, dr, dc };
      }
    }
  }
  return null;
}

/**
 * Builds a deterministic puzzle from a seed. Words are picked from the pool
 * (longest placed first for better packing), empty cells are filled with
 * letters drawn from the placed words so decoys feel natural.
 */
export function generatePuzzle(
  seed: number,
  wordPool: string[],
  config: LevelConfig,
): Puzzle {
  const rng = createRng(seed);
  const { size, wordCount } = config;

  const candidates = shuffle(
    rng,
    wordPool.filter(w => w.length >= 3 && w.length <= size),
  );

  const grid: string[][] = Array.from({ length: size }, () =>
    Array(size).fill(''),
  );

  const placements: Placement[] = [];
  const byLength = [...candidates].sort((a, b) => b.length - a.length);

  for (const word of byLength) {
    if (placements.length >= wordCount) break;
    // Skip words contained in already-placed words (avoids duplicate finds).
    if (placements.some(p => p.word.includes(word) || word.includes(p.word))) {
      continue;
    }
    const placed = tryPlaceWord(rng, grid, size, word, config);
    if (placed) placements.push(placed);
  }

  // Fill empty cells with letters biased toward the puzzle's own letters.
  const letterBag = placements.map(p => p.word).join('') + ALPHABET;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = letterBag[randInt(rng, letterBag.length)];
      }
    }
  }

  return {
    size,
    grid,
    words: placements.map(p => p.word).sort((a, b) => a.localeCompare(b)),
    placements,
  };
}
