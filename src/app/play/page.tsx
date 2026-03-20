'use client';

import { useCallback, useEffect } from 'react';
import Link from 'next/link';
import GameBoard from '@/components/GameBoard';
import NextDisplay from '@/components/NextDisplay';
import ScoreDisplay from '@/components/ScoreDisplay';
import VirtualController from '@/components/VirtualController';
import GameOver from '@/components/GameOver';
import { useGame } from '@/hooks/useGame';
import { useInput } from '@/hooks/useInput';

export default function PlayPage() {
  const { state, dispatch, start } = useGame();

  useInput(dispatch, state.phase);

  // Auto-start the game when the page mounts
  useEffect(() => {
    start();
  }, [start]);

  const handleMove = useCallback(
    (dir: 'left' | 'right' | 'down') => {
      if (dir === 'left') dispatch({ type: 'MOVE_LEFT' });
      else if (dir === 'right') dispatch({ type: 'MOVE_RIGHT' });
      else dispatch({ type: 'SOFT_DROP' });
    },
    [dispatch],
  );

  const handleRotate = useCallback(
    (dir: 'cw' | 'ccw') => {
      if (dir === 'cw') dispatch({ type: 'ROTATE_CW' });
      else dispatch({ type: 'ROTATE_CCW' });
    },
    [dispatch],
  );

  const handleHardDrop = useCallback(() => {
    dispatch({ type: 'HARD_DROP' });
  }, [dispatch]);

  return (
    <main
      className="flex-1 flex flex-col items-center"
      style={{ background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3e 100%)' }}
    >
      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="text-sm font-bold transition-colors"
          style={{ color: '#8b8baf' }}
        >
          ← タイトル
        </Link>
        <h1
          className="font-bold text-sm"
          style={{ color: '#fbbf24' }}
        >
          ぷよぷよ
        </h1>
        <div style={{ width: 60 }} /> {/* spacer */}
      </div>

      {/* Game area */}
      <div className="flex-1 flex items-start justify-center gap-4 px-4 pt-2 pb-4 w-full max-w-2xl">
        {/* Side panel - score (desktop) */}
        <div className="hidden md:flex flex-col gap-3 pt-2" style={{ minWidth: 120 }}>
          <ScoreDisplay
            score={state.score}
            level={state.level}
            totalCleared={state.totalCleared}
          />
        </div>

        {/* Board */}
        <div className="relative flex-shrink-0">
          <GameBoard
            board={state.board}
            currentPuyo={state.currentPuyo}
            comboDisplay={state.comboDisplay}
          />
          {state.phase === 'gameover' && (
            <GameOver score={state.score} onRestart={start} />
          )}
        </div>

        {/* Side panel - next (desktop) */}
        <div className="hidden md:flex flex-col gap-3 pt-2">
          <NextDisplay queue={state.nextQueue} />
        </div>
      </div>

      {/* Mobile info bar */}
      <div className="md:hidden w-full flex items-center justify-around px-4 py-2">
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold uppercase" style={{ color: '#8b8baf' }}>Score</span>
          <span className="text-lg font-black tabular-nums" style={{ color: '#fbbf24' }}>
            {state.score.toLocaleString()}
          </span>
        </div>
        <div className="flex gap-1 items-end">
          {state.nextQueue[0] && (
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[10px] font-bold uppercase" style={{ color: '#8b8baf' }}>Next</span>
              <div className="flex flex-col gap-0.5">
                <div
                  className="rounded-full"
                  style={{
                    width: 20,
                    height: 20,
                    backgroundColor:
                      state.nextQueue[0].childColor === 'red' ? '#ef4444' :
                      state.nextQueue[0].childColor === 'blue' ? '#3b82f6' :
                      state.nextQueue[0].childColor === 'green' ? '#22c55e' : '#eab308',
                  }}
                />
                <div
                  className="rounded-full"
                  style={{
                    width: 20,
                    height: 20,
                    backgroundColor:
                      state.nextQueue[0].axisColor === 'red' ? '#ef4444' :
                      state.nextQueue[0].axisColor === 'blue' ? '#3b82f6' :
                      state.nextQueue[0].axisColor === 'green' ? '#22c55e' : '#eab308',
                  }}
                />
              </div>
            </div>
          )}
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold uppercase" style={{ color: '#8b8baf' }}>Level</span>
          <span className="text-lg font-bold tabular-nums" style={{ color: '#a78bfa' }}>
            {state.level}
          </span>
        </div>
      </div>

      {/* Mobile virtual controller */}
      <VirtualController
        onMove={handleMove}
        onRotate={handleRotate}
        onHardDrop={handleHardDrop}
      />
    </main>
  );
}
