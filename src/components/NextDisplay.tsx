'use client';

import type { Tsumo } from '@/lib/game/types';
import PuyoCell from './PuyoCell';

interface NextDisplayProps {
  queue: Tsumo[];
}

export default function NextDisplay({ queue }: NextDisplayProps) {
  const first = queue[0] ?? null;
  const second = queue[1] ?? null;

  return (
    <div
      className="flex flex-col items-center gap-3 rounded-2xl px-4 py-3"
      style={{
        backgroundColor: 'rgba(15,15,35,0.8)',
        border: '2px solid #2a2a4a',
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
      }}
    >
      <span
        className="text-xs font-bold tracking-widest uppercase"
        style={{ color: '#8b8baf' }}
      >
        Next
      </span>

      {/* First next (larger) */}
      {first && (
        <div className="flex flex-col items-center gap-0.5">
          <PuyoCell color={first.childColor} size={36} animated />
          <PuyoCell color={first.axisColor} size={36} animated />
        </div>
      )}

      {/* Divider */}
      <div
        className="w-8 rounded-full"
        style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.1)' }}
      />

      {/* Second next (smaller) */}
      {second && (
        <div className="flex flex-col items-center gap-0.5 opacity-70">
          <PuyoCell color={second.childColor} size={26} />
          <PuyoCell color={second.axisColor} size={26} />
        </div>
      )}
    </div>
  );
}
