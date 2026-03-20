'use client';

import { useReducer, useCallback, useEffect, useRef } from 'react';
import type {
  GameState,
  GamePhase,
  FallingPuyo,
  Board,
  Tsumo,
  PuyoColor,
} from '@/lib/game/types';
import { KILL_ROW, KILL_COL } from '@/lib/game/types';
import {
  DROP_INTERVALS,
  TICK_MS,
  LOCK_DELAY_TICKS,
  CHAIN_DELAY_TICKS,
  DROP_DELAY_TICKS,
  CLEARS_PER_LEVEL,
} from '@/lib/game/constants';
import {
  createEmptyBoard,
  placePuyo,
  dropFloatingPuyos,
  isValidPosition,
} from '@/lib/game/board';
import {
  moveLeft,
  moveRight,
  rotateCW,
  rotateCCW,
  canDrop,
  drop,
} from '@/lib/game/movement';
import {
  generateTsumo,
  generateQueue,
  spawnFallingPuyo,
} from '@/lib/game/puyo';
import {
  findConnectedGroups,
  clearGroups,
} from '@/lib/game/chain';
import { calculateStepScore } from '@/lib/game/score';

// ---------------------------------------------------------------------------
// Action types
// ---------------------------------------------------------------------------

export type GameAction =
  | { type: 'START' }
  | { type: 'MOVE_LEFT' }
  | { type: 'MOVE_RIGHT' }
  | { type: 'ROTATE_CW' }
  | { type: 'ROTATE_CCW' }
  | { type: 'SOFT_DROP' }
  | { type: 'HARD_DROP' }
  | { type: 'TICK' }
  | { type: 'PHASE_ADVANCE' };

// ---------------------------------------------------------------------------
// Internal state (extends GameState with tick bookkeeping)
// ---------------------------------------------------------------------------

interface InternalState extends GameState {
  tickCounter: number;
  lockCounter: number;
  highScore: number;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const HIGH_SCORE_KEY = 'puyo-high-score';

function loadHighScore(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const stored = localStorage.getItem(HIGH_SCORE_KEY);
    return stored ? parseInt(stored, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score: number): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // Silently fail if localStorage unavailable
  }
}

function getDropInterval(level: number): number {
  const idx = Math.min(level, DROP_INTERVALS.length - 1);
  return DROP_INTERVALS[idx];
}

function isSpawnBlocked(board: Board): boolean {
  // Spawn position is row 11, col 2 (axis) and row 12, col 2 (child up)
  return (
    !isValidPosition(board, 11, KILL_COL) ||
    !isValidPosition(board, KILL_ROW, KILL_COL)
  );
}

function spawnNextPuyo(
  state: InternalState
): InternalState {
  const queue = [...state.nextQueue];
  const tsumo = queue.shift()!;
  queue.push(generateTsumo());

  const currentPuyo = spawnFallingPuyo(tsumo);

  if (isSpawnBlocked(state.board)) {
    const hs = Math.max(state.score, state.highScore);
    saveHighScore(hs);
    return {
      ...state,
      currentPuyo: null,
      nextQueue: queue,
      phase: 'gameover',
      highScore: hs,
    };
  }

  return {
    ...state,
    currentPuyo,
    nextQueue: queue,
    phase: 'falling',
    tickCounter: 0,
    lockCounter: 0,
  };
}

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

function createInitialState(): InternalState {
  return {
    board: createEmptyBoard(),
    currentPuyo: null,
    nextQueue: [],
    score: 0,
    chainCount: 0,
    level: 0,
    phase: 'idle',
    totalCleared: 0,
    comboDisplay: 0,
    tickCounter: 0,
    lockCounter: 0,
    highScore: loadHighScore(),
  };
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function gameReducer(state: InternalState, action: GameAction): InternalState {
  switch (action.type) {
    case 'START': {
      const board = createEmptyBoard();
      const queue = generateQueue(3);
      const tsumo = queue.shift()!;
      queue.push(generateTsumo());
      const currentPuyo = spawnFallingPuyo(tsumo);

      return {
        board,
        currentPuyo,
        nextQueue: queue,
        score: 0,
        chainCount: 0,
        level: 0,
        phase: 'falling',
        totalCleared: 0,
        comboDisplay: 0,
        tickCounter: 0,
        lockCounter: 0,
        highScore: loadHighScore(),
      };
    }

    case 'MOVE_LEFT': {
      if (state.phase !== 'falling' || !state.currentPuyo) return state;
      const moved = moveLeft(state.board, state.currentPuyo);
      if (!moved) return state;
      return { ...state, currentPuyo: moved, lockCounter: 0 };
    }

    case 'MOVE_RIGHT': {
      if (state.phase !== 'falling' || !state.currentPuyo) return state;
      const moved = moveRight(state.board, state.currentPuyo);
      if (!moved) return state;
      return { ...state, currentPuyo: moved, lockCounter: 0 };
    }

    case 'ROTATE_CW': {
      if (state.phase !== 'falling' || !state.currentPuyo) return state;
      const rotated = rotateCW(state.board, state.currentPuyo);
      // rotateCW returns original puyo if rotation failed
      if (rotated === state.currentPuyo) return state;
      return { ...state, currentPuyo: rotated, lockCounter: 0 };
    }

    case 'ROTATE_CCW': {
      if (state.phase !== 'falling' || !state.currentPuyo) return state;
      const rotated = rotateCCW(state.board, state.currentPuyo);
      if (rotated === state.currentPuyo) return state;
      return { ...state, currentPuyo: rotated, lockCounter: 0 };
    }

    case 'SOFT_DROP': {
      if (state.phase !== 'falling' || !state.currentPuyo) return state;
      if (canDrop(state.board, state.currentPuyo)) {
        return {
          ...state,
          currentPuyo: drop(state.currentPuyo),
          tickCounter: 0,
        };
      }
      return state;
    }

    case 'HARD_DROP': {
      if (state.phase !== 'falling' || !state.currentPuyo) return state;
      let puyo = state.currentPuyo;
      while (canDrop(state.board, puyo)) {
        puyo = drop(puyo);
      }
      // Immediately transition to dropping phase
      return {
        ...state,
        currentPuyo: puyo,
        phase: 'dropping',
        lockCounter: LOCK_DELAY_TICKS,
        tickCounter: 0,
      };
    }

    case 'TICK': {
      if (state.phase !== 'falling' || !state.currentPuyo) return state;

      const newTick = state.tickCounter + 1;
      const interval = getDropInterval(state.level);

      // Check if it's time to auto-drop
      if (newTick >= interval) {
        if (canDrop(state.board, state.currentPuyo)) {
          return {
            ...state,
            currentPuyo: drop(state.currentPuyo),
            tickCounter: 0,
            lockCounter: 0,
          };
        }
        // Can't drop, increment lock counter
        const newLock = state.lockCounter + 1;
        if (newLock >= LOCK_DELAY_TICKS) {
          return {
            ...state,
            phase: 'dropping',
            tickCounter: 0,
          };
        }
        return {
          ...state,
          tickCounter: 0,
          lockCounter: newLock,
        };
      }

      // Not time to drop yet, but if already grounded, tick lock counter
      if (!canDrop(state.board, state.currentPuyo)) {
        const newLock = state.lockCounter + 1;
        if (newLock >= LOCK_DELAY_TICKS) {
          return {
            ...state,
            phase: 'dropping',
            tickCounter: newTick,
          };
        }
        return {
          ...state,
          tickCounter: newTick,
          lockCounter: newLock,
        };
      }

      return { ...state, tickCounter: newTick };
    }

    case 'PHASE_ADVANCE': {
      if (state.phase === 'dropping') {
        if (!state.currentPuyo) return state;

        // Place the puyo on the board
        let board = placePuyo(state.board, state.currentPuyo);
        // Drop any floating puyos
        board = dropFloatingPuyos(board);

        // Check for chains
        const groups = findConnectedGroups(board);
        if (groups.length > 0) {
          // Start chaining: resolve the first step
          const stepGroups = groups.map((g) => ({
            color: g.color,
            count: g.cells.length,
          }));
          const chainNum = 1;
          const stepScore = calculateStepScore(chainNum, stepGroups);
          const clearedCount = stepGroups.reduce((s, g) => s + g.count, 0);

          board = clearGroups(board, groups);
          board = dropFloatingPuyos(board);

          const newTotalCleared = state.totalCleared + clearedCount;
          const newLevel = Math.floor(newTotalCleared / CLEARS_PER_LEVEL);

          return {
            ...state,
            board,
            currentPuyo: null,
            score: state.score + stepScore,
            chainCount: chainNum,
            phase: 'chaining',
            totalCleared: newTotalCleared,
            level: newLevel,
            comboDisplay: chainNum,
            tickCounter: 0,
            lockCounter: 0,
          };
        }

        // No chains, spawn next puyo
        return spawnNextPuyo({
          ...state,
          board,
          currentPuyo: null,
          chainCount: 0,
          comboDisplay: 0,
          tickCounter: 0,
          lockCounter: 0,
        });
      }

      if (state.phase === 'chaining') {
        // Check for more chains on the current board
        const groups = findConnectedGroups(state.board);
        if (groups.length > 0) {
          const stepGroups = groups.map((g) => ({
            color: g.color,
            count: g.cells.length,
          }));
          const chainNum = state.chainCount + 1;
          const stepScore = calculateStepScore(chainNum, stepGroups);
          const clearedCount = stepGroups.reduce((s, g) => s + g.count, 0);

          let board = clearGroups(state.board, groups);
          board = dropFloatingPuyos(board);

          const newTotalCleared = state.totalCleared + clearedCount;
          const newLevel = Math.floor(newTotalCleared / CLEARS_PER_LEVEL);

          return {
            ...state,
            board,
            score: state.score + stepScore,
            chainCount: chainNum,
            totalCleared: newTotalCleared,
            level: newLevel,
            comboDisplay: chainNum,
            tickCounter: 0,
          };
        }

        // No more chains, spawn next puyo
        return spawnNextPuyo({
          ...state,
          chainCount: 0,
          comboDisplay: 0,
          tickCounter: 0,
          lockCounter: 0,
        });
      }

      return state;
    }

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Public GameState (strip internal fields)
// ---------------------------------------------------------------------------

function toPublicState(internal: InternalState): GameState {
  return {
    board: internal.board,
    currentPuyo: internal.currentPuyo,
    nextQueue: internal.nextQueue,
    score: internal.score,
    chainCount: internal.chainCount,
    level: internal.level,
    phase: internal.phase,
    totalCleared: internal.totalCleared,
    comboDisplay: internal.comboDisplay,
  };
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useGame() {
  const [internalState, dispatch] = useReducer(gameReducer, null, createInitialState);

  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(0);

  // Game loop: dispatch TICK every TICK_MS when phase is 'falling'
  useEffect(() => {
    if (internalState.phase !== 'falling') {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    lastTickRef.current = performance.now();

    function loop(now: number) {
      const elapsed = now - lastTickRef.current;
      if (elapsed >= TICK_MS) {
        dispatch({ type: 'TICK' });
        lastTickRef.current = now;
      }
      rafRef.current = requestAnimationFrame(loop);
    }

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [internalState.phase]);

  // Phase advance timers for 'dropping' and 'chaining'
  useEffect(() => {
    if (internalState.phase === 'dropping') {
      const timer = setTimeout(() => {
        dispatch({ type: 'PHASE_ADVANCE' });
      }, DROP_DELAY_TICKS * TICK_MS);
      return () => clearTimeout(timer);
    }

    if (internalState.phase === 'chaining') {
      const timer = setTimeout(() => {
        dispatch({ type: 'PHASE_ADVANCE' });
      }, CHAIN_DELAY_TICKS * TICK_MS);
      return () => clearTimeout(timer);
    }
  }, [internalState.phase, internalState.chainCount]);

  // Save high score when score changes
  useEffect(() => {
    if (internalState.score > internalState.highScore) {
      saveHighScore(internalState.score);
    }
  }, [internalState.score, internalState.highScore]);

  const start = useCallback(() => {
    dispatch({ type: 'START' });
  }, []);

  return {
    state: toPublicState(internalState),
    dispatch,
    start,
  };
}
