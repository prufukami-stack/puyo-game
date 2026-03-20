import {
  Board,
  CellState,
  PuyoColor,
  FIELD_COLS,
  FIELD_ROWS,
  ChainResult,
} from './types';
import { dropFloatingPuyos } from './board';
import { calculateStepScore } from './score';

export function findConnectedGroups(
  board: Board
): { color: PuyoColor; cells: [number, number][] }[] {
  const visited: boolean[][] = [];
  for (let r = 0; r < FIELD_ROWS; r++) {
    visited.push(new Array(FIELD_COLS).fill(false));
  }

  const groups: { color: PuyoColor; cells: [number, number][] }[] = [];
  const DR = [0, 0, 1, -1];
  const DC = [1, -1, 0, 0];

  for (let r = 0; r < FIELD_ROWS; r++) {
    for (let c = 0; c < FIELD_COLS; c++) {
      if (visited[r][c]) continue;
      const cell = board[r][c];
      if (cell === null || cell === 'ojama') continue;

      const color: PuyoColor = cell;
      const cells: [number, number][] = [];
      const queue: [number, number][] = [[r, c]];
      visited[r][c] = true;

      while (queue.length > 0) {
        const [cr, cc] = queue.shift()!;
        cells.push([cr, cc]);

        for (let d = 0; d < 4; d++) {
          const nr = cr + DR[d];
          const nc = cc + DC[d];
          if (
            nr >= 0 &&
            nr < FIELD_ROWS &&
            nc >= 0 &&
            nc < FIELD_COLS &&
            !visited[nr][nc] &&
            board[nr][nc] === color
          ) {
            visited[nr][nc] = true;
            queue.push([nr, nc]);
          }
        }
      }

      if (cells.length >= 4) {
        groups.push({ color, cells });
      }
    }
  }

  return groups;
}

export function clearGroups(
  board: Board,
  groups: { color: PuyoColor; cells: [number, number][] }[]
): Board {
  const newBoard = board.map((r) => [...r]);

  for (const group of groups) {
    for (const [r, c] of group.cells) {
      newBoard[r][c] = null;
    }
  }

  return newBoard;
}

export function resolveChain(board: Board): ChainResult {
  let currentBoard = board.map((r) => [...r]);
  let chainLength = 0;
  let totalScore = 0;
  const allClearedGroups: { color: PuyoColor; count: number }[] = [];

  while (true) {
    const groups = findConnectedGroups(currentBoard);
    if (groups.length === 0) break;

    chainLength++;

    const stepGroups = groups.map((g) => ({
      color: g.color,
      count: g.cells.length,
    }));
    const stepScore = calculateStepScore(chainLength, stepGroups);
    totalScore += stepScore;
    allClearedGroups.push(...stepGroups);

    currentBoard = clearGroups(currentBoard, groups);
    currentBoard = dropFloatingPuyos(currentBoard);
  }

  return {
    chainLength,
    totalScore,
    clearedGroups: allClearedGroups,
  };
}
