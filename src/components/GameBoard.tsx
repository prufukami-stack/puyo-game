'use client';

import type { Board, FallingPuyo, CellState } from '@/lib/game/types';
import { DIRECTION_OFFSETS, FIELD_COLS } from '@/lib/game/types';
import PuyoCell from './PuyoCell';

interface GameBoardProps {
  board: Board;
  currentPuyo: FallingPuyo | null;
  comboDisplay: number;
}

const VISIBLE_ROWS = 12; // rows 0..11 visible, row 12 hidden

export default function GameBoard({ board, currentPuyo, comboDisplay }: GameBoardProps) {
  // Build display grid: merge board + currentPuyo overlay
  // We display rows 0-11, with row 0 at the bottom
  function getCellColor(row: number, col: number): CellState {
    // Check if currentPuyo occupies this cell
    if (currentPuyo) {
      const { axisRow, axisCol, childDirection, tsumo } = currentPuyo;
      if (row === axisRow && col === axisCol) return tsumo.axisColor;

      const offset = DIRECTION_OFFSETS[childDirection];
      const childRow = axisRow + offset.dr;
      const childCol = axisCol + offset.dc;
      if (row === childRow && col === childCol) return tsumo.childColor;
    }

    // Fall back to board state
    if (row >= 0 && row < board.length && col >= 0 && col < FIELD_COLS) {
      return board[row]?.[col] ?? null;
    }
    return null;
  }

  return (
    <div className="relative">
      {/* Board container */}
      <div
        className="relative rounded-2xl overflow-hidden"
        style={{
          backgroundColor: '#0f0f23',
          border: '3px solid #2a2a4a',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
          padding: 2,
        }}
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${FIELD_COLS}, 1fr)`,
            gap: 1,
          }}
        >
          {/* Render top-to-bottom: row 11 first (top), row 0 last (bottom) */}
          {Array.from({ length: VISIBLE_ROWS }, (_, i) => {
            const row = VISIBLE_ROWS - 1 - i;
            return Array.from({ length: FIELD_COLS }, (_, col) => (
              <div key={`${row}-${col}`} className="aspect-square flex items-center justify-center">
                <PuyoCell
                  color={getCellColor(row, col)}
                  size={0}
                  animated={false}
                  className="puyo-board-cell"
                />
              </div>
            ));
          })}
        </div>
      </div>

      {/* Chain combo overlay */}
      {comboDisplay > 0 && (
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ zIndex: 10 }}
        >
          <div
            className="rounded-2xl px-6 py-3 text-center"
            style={{
              backgroundColor: 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(4px)',
              animation: 'combo-pop 0.4s ease-out',
            }}
          >
            <span
              className="font-black tracking-tight"
              style={{
                fontSize: 'clamp(1.5rem, 5vw, 2.5rem)',
                color: '#fbbf24',
                textShadow: '0 0 20px rgba(251,191,36,0.5), 0 2px 4px rgba(0,0,0,0.5)',
              }}
            >
              {comboDisplay}
            </span>
            <span
              className="font-bold"
              style={{
                fontSize: 'clamp(1rem, 3vw, 1.5rem)',
                color: '#fde68a',
                textShadow: '0 2px 4px rgba(0,0,0,0.5)',
              }}
            >
              連鎖!
            </span>
          </div>
        </div>
      )}

      {/* Inline styles for responsive cell sizing and animations */}
      <style dangerouslySetInnerHTML={{
        __html: `
          .puyo-board-cell {
            width: clamp(28px, 8vw, 44px) !important;
            height: clamp(28px, 8vw, 44px) !important;
          }
          @keyframes combo-pop {
            0% { transform: scale(0.5); opacity: 0; }
            60% { transform: scale(1.15); }
            100% { transform: scale(1); opacity: 1; }
          }
        `,
      }} />
    </div>
  );
}
