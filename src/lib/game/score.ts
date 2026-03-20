import { PuyoColor } from './types';
import {
  CHAIN_BONUS,
  CONNECTION_BONUS,
  CONNECTION_BONUS_MAX,
  COLOR_BONUS,
} from './constants';

export function calculateStepScore(
  chainNum: number,
  groups: { color: PuyoColor; count: number }[]
): number {
  const chainBonus =
    chainNum < CHAIN_BONUS.length
      ? CHAIN_BONUS[chainNum]
      : CHAIN_BONUS[CHAIN_BONUS.length - 1];

  let connectionBonusSum = 0;
  for (const group of groups) {
    const key = Math.min(group.count, CONNECTION_BONUS_MAX);
    connectionBonusSum += CONNECTION_BONUS[key] ?? CONNECTION_BONUS[CONNECTION_BONUS_MAX];
  }

  const uniqueColors = new Set(groups.map((g) => g.color));
  const colorCount = uniqueColors.size;
  const colorBonus =
    colorCount < COLOR_BONUS.length
      ? COLOR_BONUS[colorCount]
      : COLOR_BONUS[COLOR_BONUS.length - 1];

  const totalCleared = groups.reduce((sum, g) => sum + g.count, 0);
  const multiplier = Math.max(1, chainBonus + connectionBonusSum + colorBonus);

  return multiplier * totalCleared * 10;
}
