'use client';

import { useEffect, useRef, useCallback } from 'react';
import type { GamePhase } from '@/lib/game/types';
import type { GameAction } from './useGame';

/** Initial delay before key repeat starts (ms) */
const DAS_DELAY = 170;
/** Interval for repeated key events after DAS triggers (ms) */
const DAS_REPEAT = 50;

type RepeatableKey = 'ArrowLeft' | 'ArrowRight';

const REPEATABLE_ACTIONS: Record<RepeatableKey, GameAction> = {
  ArrowLeft: { type: 'MOVE_LEFT' },
  ArrowRight: { type: 'MOVE_RIGHT' },
};

const KEY_TO_ACTION: Record<string, GameAction> = {
  ArrowLeft: { type: 'MOVE_LEFT' },
  ArrowRight: { type: 'MOVE_RIGHT' },
  ArrowUp: { type: 'ROTATE_CW' },
  KeyZ: { type: 'ROTATE_CCW' },
  ArrowDown: { type: 'SOFT_DROP' },
  Space: { type: 'HARD_DROP' },
};

function isRepeatable(code: string): code is RepeatableKey {
  return code === 'ArrowLeft' || code === 'ArrowRight';
}

export function useInput(
  dispatch: (action: GameAction) => void,
  phase: GamePhase
) {
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;

  // DAS state
  const dasTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dasIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activeKeyRef = useRef<string | null>(null);

  const clearDAS = useCallback(() => {
    if (dasTimerRef.current !== null) {
      clearTimeout(dasTimerRef.current);
      dasTimerRef.current = null;
    }
    if (dasIntervalRef.current !== null) {
      clearInterval(dasIntervalRef.current);
      dasIntervalRef.current = null;
    }
    activeKeyRef.current = null;
  }, []);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (phaseRef.current !== 'falling') return;
      if (e.repeat) return; // We handle repeat ourselves via DAS

      const action = KEY_TO_ACTION[e.code];
      if (!action) return;

      e.preventDefault();
      dispatchRef.current(action);

      // Set up DAS for repeatable keys
      if (isRepeatable(e.code)) {
        clearDAS();
        activeKeyRef.current = e.code;
        const repeatAction = REPEATABLE_ACTIONS[e.code];

        dasTimerRef.current = setTimeout(() => {
          dasTimerRef.current = null;
          dasIntervalRef.current = setInterval(() => {
            if (phaseRef.current === 'falling') {
              dispatchRef.current(repeatAction);
            }
          }, DAS_REPEAT);
        }, DAS_DELAY);
      }
    }

    function handleKeyUp(e: KeyboardEvent) {
      // Cancel DAS if the released key is the active one
      if (isRepeatable(e.code) && activeKeyRef.current === e.code) {
        clearDAS();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      clearDAS();
    };
  }, [clearDAS]);

  // Clear DAS when phase changes away from falling
  useEffect(() => {
    if (phase !== 'falling') {
      clearDAS();
    }
  }, [phase, clearDAS]);
}
