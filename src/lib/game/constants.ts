/** Frames between auto-drops at each level (60fps base) */
export const DROP_INTERVALS = [
  60, 50, 40, 33, 26, 20, 16, 13, 10, 8, 6, 5, 4, 3, 2,
];

export const SOFT_DROP_MULTIPLIER = 20;

/** ms per game tick */
export const TICK_MS = 16;

/** Delay in ticks after landing before locking */
export const LOCK_DELAY_TICKS = 30;

/** Delay in ticks between chain steps */
export const CHAIN_DELAY_TICKS = 25;

/** Delay in ticks for puyos dropping after clear */
export const DROP_DELAY_TICKS = 10;

/** Chain bonus table (index = chain# - 1) */
export const CHAIN_BONUS = [0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 480, 512];

/** Connection bonus by group size */
export const CONNECTION_BONUS: Record<number, number> = {
  4: 0, 5: 2, 6: 3, 7: 4, 8: 5, 9: 6, 10: 7,
};
export const CONNECTION_BONUS_MAX = 10; // 11+

/** Color bonus by number of distinct colors cleared in one step */
export const COLOR_BONUS = [0, 0, 3, 6, 12, 24];

/** Clears needed to advance one level */
export const CLEARS_PER_LEVEL = 30;

/** Colors used in the game */
export const PUYO_COLOR_MAP = {
  red: { bg: '#ef4444', border: '#dc2626', pattern: 'circle' },
  blue: { bg: '#3b82f6', border: '#2563eb', pattern: 'diamond' },
  green: { bg: '#22c55e', border: '#16a34a', pattern: 'triangle' },
  yellow: { bg: '#eab308', border: '#ca8a04', pattern: 'star' },
  ojama: { bg: '#9ca3af', border: '#6b7280', pattern: 'none' },
} as const;
