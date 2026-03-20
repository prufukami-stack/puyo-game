'use client';

interface GameOverProps {
  score: number;
  onRestart: () => void;
}

export default function GameOver({ score, onRestart }: GameOverProps) {
  return (
    <div
      className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl"
      style={{
        backgroundColor: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(6px)',
        animation: 'gameover-fadein 0.5s ease-out',
      }}
    >
      {/* GAME OVER text */}
      <h2
        className="font-black tracking-wider"
        style={{
          fontSize: 'clamp(1.5rem, 6vw, 2.5rem)',
          color: '#ef4444',
          textShadow: '0 0 24px rgba(239,68,68,0.5), 0 2px 8px rgba(0,0,0,0.6)',
        }}
      >
        GAME OVER
      </h2>

      {/* Score */}
      <div className="mt-4 flex flex-col items-center">
        <span
          className="text-xs font-bold tracking-widest uppercase"
          style={{ color: '#8b8baf' }}
        >
          Final Score
        </span>
        <span
          className="text-3xl font-black tabular-nums mt-1"
          style={{
            color: '#fbbf24',
            textShadow: '0 0 16px rgba(251,191,36,0.4)',
          }}
        >
          {score.toLocaleString()}
        </span>
      </div>

      {/* Retry button */}
      <button
        type="button"
        onClick={onRestart}
        className="mt-8 px-8 py-3 rounded-xl font-bold text-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
        style={{
          backgroundColor: '#6366f1',
          color: 'white',
          boxShadow: '0 4px 16px rgba(99,102,241,0.4), 0 2px 4px rgba(0,0,0,0.2)',
          border: '2px solid #818cf8',
        }}
      >
        もう一度
      </button>

      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes gameover-fadein {
            from { opacity: 0; }
            to { opacity: 1; }
          }
        `,
      }} />
    </div>
  );
}
