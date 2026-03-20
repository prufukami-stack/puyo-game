'use client';

import { useCallback } from 'react';

interface VirtualControllerProps {
  onMove: (dir: 'left' | 'right' | 'down') => void;
  onRotate: (dir: 'cw' | 'ccw') => void;
  onHardDrop: () => void;
}

function ControlButton({
  onAction,
  label,
  ariaLabel,
  className = '',
  style = {},
}: {
  onAction: () => void;
  label: React.ReactNode;
  ariaLabel: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const handleTouch = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      onAction();
    },
    [onAction],
  );

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      onTouchStart={handleTouch}
      onMouseDown={onAction}
      className={`select-none active:scale-95 transition-transform rounded-xl flex items-center justify-center font-bold ${className}`}
      style={{
        minWidth: 52,
        minHeight: 52,
        backgroundColor: 'rgba(255,255,255,0.1)',
        border: '2px solid rgba(255,255,255,0.15)',
        color: 'rgba(255,255,255,0.85)',
        fontSize: '1.25rem',
        touchAction: 'manipulation',
        ...style,
      }}
    >
      {label}
    </button>
  );
}

export default function VirtualController({
  onMove,
  onRotate,
  onHardDrop,
}: VirtualControllerProps) {
  return (
    <div className="md:hidden w-full flex items-center justify-between px-4 py-3 gap-4">
      {/* D-pad: left / down / right */}
      <div className="grid grid-cols-3 grid-rows-2 gap-1" style={{ width: 172 }}>
        {/* Row 1: empty | (spacer) | empty */}
        <div />
        <div />
        <div />
        {/* Row 2: left | down | right */}
        <ControlButton
          onAction={() => onMove('left')}
          label="◀"
          ariaLabel="Move left"
        />
        <ControlButton
          onAction={() => onMove('down')}
          label="▼"
          ariaLabel="Soft drop"
        />
        <ControlButton
          onAction={() => onMove('right')}
          label="▶"
          ariaLabel="Move right"
        />
      </div>

      {/* Action buttons: rotate CCW, hard drop, rotate CW */}
      <div className="flex flex-col items-center gap-1.5">
        {/* Hard drop */}
        <ControlButton
          onAction={onHardDrop}
          label="⤓"
          ariaLabel="Hard drop"
          style={{
            backgroundColor: 'rgba(251,191,36,0.2)',
            borderColor: 'rgba(251,191,36,0.35)',
            color: '#fbbf24',
          }}
        />
        {/* Rotation row */}
        <div className="flex gap-1.5">
          <ControlButton
            onAction={() => onRotate('ccw')}
            label="↺"
            ariaLabel="Rotate counter-clockwise"
            style={{
              backgroundColor: 'rgba(96,165,250,0.15)',
              borderColor: 'rgba(96,165,250,0.3)',
              color: '#93c5fd',
            }}
          />
          <ControlButton
            onAction={() => onRotate('cw')}
            label="↻"
            ariaLabel="Rotate clockwise"
            style={{
              backgroundColor: 'rgba(96,165,250,0.15)',
              borderColor: 'rgba(96,165,250,0.3)',
              color: '#93c5fd',
            }}
          />
        </div>
      </div>
    </div>
  );
}
