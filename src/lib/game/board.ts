import {
  Board,
  CellState,
  FallingPuyo,
  FIELD_COLS,
  FIELD_ROWS,
  DIRECTION_OFFSETS,
} from './types';

export function createEmptyBoard(): Board {
  const board: Board = [];
  for (let r = 0; r < FIELD_ROWS; r++) {
    board.push(new Array<CellState>(FIELD_COLS).fill(null));
  }
  return board;
}

export function getCell(board: Board, row: number, col: number): CellState {
  if (row < 0 || row >= FIELD_ROWS || col < 0 || col >= FIELD_COLS) {
    return null;
  }
  return board[row][col];
}

export function setCell(
  board: Board,
  row: number,
  col: number,
  value: CellState
): Board {
  const newBoard = board.map((r) => [...r]);
  newBoard[row][col] = value;
  return newBoard;
}

export function placePuyo(board: Board, fallingPuyo: FallingPuyo): Board {
  const { axisRow, axisCol, childDirection, tsumo } = fallingPuyo;
  const offset = DIRECTION_OFFSETS[childDirection];
  const childRow = axisRow + offset.dr;
  const childCol = axisCol + offset.dc;

  let newBoard = board.map((r) => [...r]);
  newBoard[axisRow][axisCol] = tsumo.axisColor;
  if (
    childRow >= 0 &&
    childRow < FIELD_ROWS &&
    childCol >= 0 &&
    childCol < FIELD_COLS
  ) {
    newBoard[childRow][childCol] = tsumo.childColor;
  }
  return newBoard;
}

export function dropFloatingPuyos(board: Board): Board {
  const newBoard = createEmptyBoard();

  for (let col = 0; col < FIELD_COLS; col++) {
    let writeRow = 0;
    for (let row = 0; row < FIELD_ROWS; row++) {
      if (board[row][col] !== null) {
        newBoard[writeRow][col] = board[row][col];
        writeRow++;
      }
    }
  }

  return newBoard;
}

export function isValidPosition(
  board: Board,
  row: number,
  col: number
): boolean {
  if (row < 0 || row >= FIELD_ROWS || col < 0 || col >= FIELD_COLS) {
    return false;
  }
  return board[row][col] === null;
}
