export type Direction = { dr: number; dc: number };

export type Placement = {
  word: string;
  row: number;
  col: number;
  dr: number;
  dc: number;
};

export type Puzzle = {
  size: number;
  grid: string[][];
  words: string[]; // words actually placed, sorted for display
  placements: Placement[];
};

export type FoundSelection = {
  word: string;
  row: number;
  col: number;
  dr: number;
  dc: number;
  len: number; // number of cells
  colorIndex: number;
};

export type LevelConfig = {
  size: number;
  wordCount: number;
  directions: Direction[];
  timeSeconds: number; // used only in timed mode
};

export type GameMode =
  | { kind: 'level'; themeId: string; level: number }
  | { kind: 'daily'; dateKey: string };
