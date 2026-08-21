import { generatePuzzle } from '../src/logic/generator';
import { getLevelConfig, LEVELS_PER_THEME, DAILY_CONFIG } from '../src/logic/levels';
import { THEMES, getDailyPool } from '../src/data/themes';
import { hashString } from '../src/logic/rng';

function readWord(
  grid: string[][],
  row: number,
  col: number,
  dr: number,
  dc: number,
  len: number,
): string {
  let w = '';
  for (let i = 0; i < len; i++) w += grid[row + dr * i][col + dc * i];
  return w;
}

describe('puzzle generator', () => {
  it('places every reported word on the grid at its placement', () => {
    for (const theme of THEMES) {
      for (const level of [1, 5, 12, 25, 40, 55, LEVELS_PER_THEME]) {
        const config = getLevelConfig(level);
        const seed = (hashString(theme.id) ^ Math.imul(level, 2654435761)) >>> 0;
        const puzzle = generatePuzzle(seed, theme.words, config);

        expect(puzzle.size).toBe(config.size);
        expect(puzzle.placements.length).toBeGreaterThanOrEqual(3);
        expect(puzzle.placements.length).toBeLessThanOrEqual(config.wordCount);

        for (const p of puzzle.placements) {
          expect(
            readWord(puzzle.grid, p.row, p.col, p.dr, p.dc, p.word.length),
          ).toBe(p.word);
        }
      }
    }
  });

  it('is deterministic for the same seed', () => {
    const config = getLevelConfig(10);
    const a = generatePuzzle(12345, THEMES[0].words, config);
    const b = generatePuzzle(12345, THEMES[0].words, config);
    expect(a.grid).toEqual(b.grid);
    expect(a.words).toEqual(b.words);
  });

  it('fills every cell with a letter', () => {
    const puzzle = generatePuzzle(999, THEMES[1].words, getLevelConfig(30));
    for (const row of puzzle.grid) {
      for (const cell of row) {
        expect(cell).toMatch(/^[A-Z]$/);
      }
    }
  });

  it('only uses allowed directions per level', () => {
    const config = getLevelConfig(1); // only → and ↓
    const puzzle = generatePuzzle(42, THEMES[0].words, config);
    for (const p of puzzle.placements) {
      expect(
        (p.dr === 0 && p.dc === 1) || (p.dr === 1 && p.dc === 0),
      ).toBe(true);
    }
  });

  it('generates a valid daily puzzle', () => {
    const puzzle = generatePuzzle(
      hashString('daily-2026-08-04'),
      getDailyPool(),
      DAILY_CONFIG,
    );
    expect(puzzle.size).toBe(DAILY_CONFIG.size);
    expect(puzzle.placements.length).toBeGreaterThanOrEqual(6);
  });

  it('never places duplicate or contained words', () => {
    for (const theme of THEMES) {
      const puzzle = generatePuzzle(
        hashString(theme.id),
        theme.words,
        getLevelConfig(60),
      );
      const words = puzzle.placements.map(p => p.word);
      expect(new Set(words).size).toBe(words.length);
      for (const a of words) {
        for (const b of words) {
          if (a !== b) expect(a.includes(b)).toBe(false);
        }
      }
    }
  });
});
