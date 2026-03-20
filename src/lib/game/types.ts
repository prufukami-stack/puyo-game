export type PuyoColor = 'red' | 'blue' | 'green' | 'yellow';
export type CellState = PuyoColor | 'ojama' | null;

export const PUYO_COLORS: PuyoColor[] = ['red', 'blue', 'green', 'yellow'];

export const FIELD_COLS = 6;
export const FIELD_ROWS = 13; // 12 visible + 1 hidden top row

/** Row 12 (0-indexed), column 2 (0-indexed) is the kill zone */
export const KILL_ROW = 12;
export const KILL_COL = 2;

export type Direction = 'up' | 'right' | 'down' | 'left';

export const DIRECTION_OFFSETS: Record<Direction, { dr: number; dc: number }> = {
  up: { dr: 1, dc: 0 },
  right: { dr: 0, dc: 1 },
  down: { dr: -1, dc: 0 },
  left: { dr: 0, dc: -1 },
};

/** Clockwise rotation order */
export const ROTATION_CW: Record<Direction, Direction> = {
  up: 'right',
  right: 'down',
  down: 'left',
  left: 'up',
};

export const ROTATION_CCW: Record<Direction, Direction> = {
  up: 'left',
  left: 'down',
  down: 'right',
  right: 'up',
};

export interface Tsumo {
  axisColor: PuyoColor;
  childColor: PuyoColor;
}

export interface FallingPuyo {
  axisRow: number;
  axisCol: number;
  childDirection: Direction;
  tsumo: Tsumo;
}

export type Board = CellState[][];

export interface ChainResult {
  chainLength: number;
  totalScore: number;
  clearedGroups: { color: PuyoColor; count: number }[];
}

export type GamePhase =
  | 'idle'        // title screen
  | 'spawning'    // new tsumo entering
  | 'falling'     // player controlling tsumo
  | 'dropping'    // tsumo landed, puyos dropping
  | 'chaining'    // chain resolution in progress
  | 'gameover';

export interface GameState {
  board: Board;
  currentPuyo: FallingPuyo | null;
  nextQueue: Tsumo[];
  score: number;
  chainCount: number;
  level: number;
  phase: GamePhase;
  totalCleared: number;
  comboDisplay: number; // current chain number to display (0 = none)
}
