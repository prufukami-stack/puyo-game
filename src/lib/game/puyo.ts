import { Tsumo, FallingPuyo, PUYO_COLORS } from './types';

export function generateTsumo(): Tsumo {
  const axisColor = PUYO_COLORS[Math.floor(Math.random() * PUYO_COLORS.length)];
  const childColor = PUYO_COLORS[Math.floor(Math.random() * PUYO_COLORS.length)];
  return { axisColor, childColor };
}

export function generateQueue(count: number): Tsumo[] {
  const queue: Tsumo[] = [];
  for (let i = 0; i < count; i++) {
    queue.push(generateTsumo());
  }
  return queue;
}

export function spawnFallingPuyo(tsumo: Tsumo): FallingPuyo {
  return {
    axisRow: 11,
    axisCol: 2,
    childDirection: 'up',
    tsumo,
  };
}
