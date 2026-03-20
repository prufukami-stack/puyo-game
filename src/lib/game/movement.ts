import {
  Board,
  FallingPuyo,
  Direction,
  DIRECTION_OFFSETS,
  ROTATION_CW,
  ROTATION_CCW,
  FIELD_COLS,
  FIELD_ROWS,
} from './types';
import { isValidPosition } from './board';

function getChildPos(puyo: FallingPuyo): { row: number; col: number } {
  const offset = DIRECTION_OFFSETS[puyo.childDirection];
  return {
    row: puyo.axisRow + offset.dr,
    col: puyo.axisCol + offset.dc,
  };
}

function isBothValid(board: Board, puyo: FallingPuyo): boolean {
  const child = getChildPos(puyo);
  return (
    isValidPosition(board, puyo.axisRow, puyo.axisCol) &&
    isValidPosition(board, child.row, child.col)
  );
}

export function moveLeft(
  board: Board,
  puyo: FallingPuyo
): FallingPuyo | null {
  const moved: FallingPuyo = { ...puyo, axisCol: puyo.axisCol - 1 };
  if (isBothValid(board, moved)) {
    return moved;
  }
  return null;
}

export function moveRight(
  board: Board,
  puyo: FallingPuyo
): FallingPuyo | null {
  const moved: FallingPuyo = { ...puyo, axisCol: puyo.axisCol + 1 };
  if (isBothValid(board, moved)) {
    return moved;
  }
  return null;
}

function tryRotation(
  board: Board,
  puyo: FallingPuyo,
  newDirection: Direction
): FallingPuyo {
  // Try rotation in place
  const rotated: FallingPuyo = { ...puyo, childDirection: newDirection };
  if (isBothValid(board, rotated)) {
    return rotated;
  }

  // Wall kick: determine the direction the child moved to and try shifting opposite
  const childOffset = DIRECTION_OFFSETS[newDirection];
  const kickCol = puyo.axisCol - childOffset.dc;
  const kickRow = puyo.axisRow - childOffset.dr;
  const kicked: FallingPuyo = {
    ...puyo,
    axisRow: kickRow,
    axisCol: kickCol,
    childDirection: newDirection,
  };
  if (isBothValid(board, kicked)) {
    return kicked;
  }

  // Try shifting in the child's direction instead
  const kickCol2 = puyo.axisCol + childOffset.dc;
  const kickRow2 = puyo.axisRow + childOffset.dr;
  const kicked2: FallingPuyo = {
    ...puyo,
    axisRow: kickRow2,
    axisCol: kickCol2,
    childDirection: newDirection,
  };
  if (isBothValid(board, kicked2)) {
    return kicked2;
  }

  // All kicks failed, keep original
  return puyo;
}

export function rotateCW(board: Board, puyo: FallingPuyo): FallingPuyo {
  const newDirection = ROTATION_CW[puyo.childDirection];
  return tryRotation(board, puyo, newDirection);
}

export function rotateCCW(board: Board, puyo: FallingPuyo): FallingPuyo {
  const newDirection = ROTATION_CCW[puyo.childDirection];
  return tryRotation(board, puyo, newDirection);
}

export function canDrop(board: Board, puyo: FallingPuyo): boolean {
  const dropped = drop(puyo);
  return isBothValid(board, dropped);
}

export function drop(puyo: FallingPuyo): FallingPuyo {
  return { ...puyo, axisRow: puyo.axisRow - 1 };
}
