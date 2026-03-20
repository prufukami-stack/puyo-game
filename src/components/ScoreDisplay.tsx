'use client';

interface ScoreDisplayProps {
  score: number;
  level: number;
  totalCleared: number;
}

export default function ScoreDisplay({ score, level, totalCleared }: ScoreDisplayProps) {
  return (
    <div
      className="flex flex-col gap-3 rounded-2xl px-5 py-4"
      style={{
        backgroundColor: 'rgba(15,15,35,0.8)',
        border: '2px solid #2a2a4a',
        boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
      }}
    >
      {/* Score */}
      <div className="flex flex-col">
        <span
          className="text-[10px] font-bold tracking-widest uppercase"
          style={{ color: '#8b8baf' }}
        >
          Score
        </span>
        <span
          className="text-2xl font-black tabular-nums"
          style={{
            color: '#fbbf24',
            textShadow: '0 0 12px rgba(251,191,36,0.3)',
          }}
        >
          {score.toLocaleString()}
        </span>
      </div>

      {/* Level */}
      <div className="flex flex-col">
        <span
          className="text-[10px] font-bold tracking-widest uppercase"
          style={{ color: '#8b8baf' }}
        >
          Level
        </span>
        <span
          className="text-lg font-bold tabular-nums"
          style={{ color: '#a78bfa' }}
        >
          {level}
        </span>
      </div>

      {/* Total Cleared */}
      <div className="flex flex-col">
        <span
          className="text-[10px] font-bold tracking-widest uppercase"
          style={{ color: '#8b8baf' }}
        >
          Cleared
        </span>
        <span
          className="text-lg font-bold tabular-nums"
          style={{ color: '#34d399' }}
        >
          {totalCleared.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
