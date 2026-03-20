'use client';

import type { CellState } from '@/lib/game/types';
import { PUYO_COLOR_MAP } from '@/lib/game/constants';

interface PuyoCellProps {
  color: CellState;
  size?: number;
  animated?: boolean;
  className?: string;
}

function PatternShape({ pattern, size }: { pattern: string; size: number }) {
  const s = size * 0.3;
  const cx = size / 2;
  const cy = size * 0.62;

  if (pattern === 'circle') {
    return (
      <circle cx={cx} cy={cy} r={s * 0.4} fill="rgba(255,255,255,0.35)" />
    );
  }
  if (pattern === 'diamond') {
    const h = s * 0.45;
    return (
      <polygon
        points={`${cx},${cy - h} ${cx + h},${cy} ${cx},${cy + h} ${cx - h},${cy}`}
        fill="rgba(255,255,255,0.35)"
      />
    );
  }
  if (pattern === 'triangle') {
    const h = s * 0.45;
    return (
      <polygon
        points={`${cx},${cy - h} ${cx + h},${cy + h * 0.7} ${cx - h},${cy + h * 0.7}`}
        fill="rgba(255,255,255,0.35)"
      />
    );
  }
  if (pattern === 'star') {
    const outer = s * 0.5;
    const inner = outer * 0.4;
    const points: string[] = [];
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI / 4) * i - Math.PI / 2;
      const r = i % 2 === 0 ? outer : inner;
      points.push(`${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`);
    }
    return <polygon points={points.join(' ')} fill="rgba(255,255,255,0.35)" />;
  }
  return null;
}

export default function PuyoCell({ color, size = 40, animated = false, className = '' }: PuyoCellProps) {
  if (color === null) {
    return (
      <div
        className={`rounded-md ${className}`}
        style={{
          width: size,
          height: size,
          backgroundColor: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.06)',
        }}
      />
    );
  }

  const colorInfo = PUYO_COLOR_MAP[color];

  return (
    <div
      className={`relative rounded-xl ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: colorInfo.bg,
        border: `2px solid ${colorInfo.border}`,
        boxShadow: `inset 0 -3px 6px rgba(0,0,0,0.2), inset 0 2px 4px rgba(255,255,255,0.25), 0 2px 4px rgba(0,0,0,0.15)`,
        animation: animated ? 'puyo-bounce 1.8s ease-in-out infinite' : undefined,
      }}
    >
      {/* Eyes */}
      {color !== 'ojama' && (
        <div className="absolute flex gap-[14%]" style={{ top: '16%', left: '18%' }}>
          <div
            className="rounded-full flex items-center justify-center"
            style={{
              width: size * 0.22,
              height: size * 0.26,
              backgroundColor: 'white',
            }}
          >
            <div
              className="rounded-full"
              style={{
                width: size * 0.1,
                height: size * 0.12,
                backgroundColor: '#1a1a2e',
                marginTop: size * 0.02,
              }}
            />
          </div>
          <div
            className="rounded-full flex items-center justify-center"
            style={{
              width: size * 0.22,
              height: size * 0.26,
              backgroundColor: 'white',
            }}
          >
            <div
              className="rounded-full"
              style={{
                width: size * 0.1,
                height: size * 0.12,
                backgroundColor: '#1a1a2e',
                marginTop: size * 0.02,
              }}
            />
          </div>
        </div>
      )}

      {/* Ojama eyes (simple X marks) */}
      {color === 'ojama' && (
        <div className="absolute flex gap-[14%]" style={{ top: '20%', left: '22%' }}>
          <div
            className="rounded-full"
            style={{
              width: size * 0.18,
              height: size * 0.18,
              backgroundColor: 'rgba(0,0,0,0.3)',
            }}
          />
          <div
            className="rounded-full"
            style={{
              width: size * 0.18,
              height: size * 0.18,
              backgroundColor: 'rgba(0,0,0,0.3)',
            }}
          />
        </div>
      )}

      {/* Accessibility pattern */}
      <svg
        className="absolute inset-0"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        <PatternShape pattern={colorInfo.pattern} size={size} />
      </svg>

      {/* Bounce animation keyframes */}
      {animated && (
        <style dangerouslySetInnerHTML={{
          __html: `
            @keyframes puyo-bounce {
              0%, 100% { transform: translateY(0) scaleY(1); }
              50% { transform: translateY(-2px) scaleY(1.03); }
            }
          `,
        }} />
      )}
    </div>
  );
}
