import { Direction, LevelConfig } from './types';

export const LEVELS_PER_THEME = 60;

const RIGHT: Direction = { dr: 0, dc: 1 };
const DOWN: Direction = { dr: 1, dc: 0 };
const LEFT: Direction = { dr: 0, dc: -1 };
const UP: Direction = { dr: -1, dc: 0 };
const DIAG_DR: Direction = { dr: 1, dc: 1 }; // ↘
const DIAG_UR: Direction = { dr: -1, dc: 1 }; // ↗
const DIAG_DL: Direction = { dr: 1, dc: -1 }; // ↙
const DIAG_UL: Direction = { dr: -1, dc: -1 }; // ↖

// Difficulty ramps with level: bigger grids, more words, more directions.
export function getLevelConfig(level: number): LevelConfig {
  let size: number;
  let wordCount: number;
  let directions: Direction[];

  if (level <= 4) {
    size = 5;
    wordCount = 4;
    directions = [RIGHT, DOWN];
  } else if (level <= 9) {
    size = 6;
    wordCount = 5;
    directions = [RIGHT, DOWN];
  } else if (level <= 19) {
    size = 7;
    wordCount = 7;
    directions = [RIGHT, DOWN, LEFT, UP];
  } else if (level <= 34) {
    size = 8;
    wordCount = 9;
    directions = [RIGHT, DOWN, LEFT, UP, DIAG_DR];
  } else if (level <= 49) {
    size = 9;
    wordCount = 11;
    directions = [RIGHT, DOWN, LEFT, UP, DIAG_DR, DIAG_UR];
  } else {
    size = 10;
    wordCount = 13;
    directions = [RIGHT, DOWN, LEFT, UP, DIAG_DR, DIAG_UR, DIAG_DL, DIAG_UL];
  }

  return {
    size,
    wordCount,
    directions,
    timeSeconds: 45 + wordCount * 14,
  };
}

export const DAILY_CONFIG: LevelConfig = {
  size: 9,
  wordCount: 10,
  directions: [RIGHT, DOWN, LEFT, UP, DIAG_DR, DIAG_UR],
  timeSeconds: 0, // daily is always relax mode
};

export const HINT_COST = 25;
export const LEVEL_REWARD = 50;
export const DAILY_REWARD = 100;
export const THEME_UNLOCK_COST = 400;
