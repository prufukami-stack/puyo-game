'use client';

import { useState } from 'react';
import Link from 'next/link';
import PuyoCell from '@/components/PuyoCell';

export default function SettingsPage() {
  const [patternMode, setPatternMode] = useState(false);

  return (
    <main
      className="flex-1 flex flex-col items-center px-4 py-8"
      style={{ background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3e 100%)' }}
    >
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/"
            className="text-sm font-bold transition-colors"
            style={{ color: '#8b8baf' }}
          >
            ← 戻る
          </Link>
          <h1
            className="text-xl font-bold"
            style={{ color: '#ededed' }}
          >
            設定
          </h1>
        </div>

        {/* Settings sections */}
        <div className="flex flex-col gap-6">
          {/* Controls */}
          <section
            className="rounded-2xl px-5 py-4"
            style={{
              backgroundColor: 'rgba(15,15,35,0.8)',
              border: '2px solid #2a2a4a',
            }}
          >
            <h2
              className="text-sm font-bold tracking-widest uppercase mb-4"
              style={{ color: '#8b8baf' }}
            >
              操作キー
            </h2>
            <div className="flex flex-col gap-2 text-sm" style={{ color: '#c4b5fd' }}>
              <div className="flex justify-between">
                <span>左移動</span>
                <kbd className="px-2 py-0.5 rounded text-xs font-mono" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>←</kbd>
              </div>
              <div className="flex justify-between">
                <span>右移動</span>
                <kbd className="px-2 py-0.5 rounded text-xs font-mono" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>→</kbd>
              </div>
              <div className="flex justify-between">
                <span>右回転</span>
                <kbd className="px-2 py-0.5 rounded text-xs font-mono" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>↑</kbd>
              </div>
              <div className="flex justify-between">
                <span>左回転</span>
                <kbd className="px-2 py-0.5 rounded text-xs font-mono" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>Z</kbd>
              </div>
              <div className="flex justify-between">
                <span>ソフトドロップ</span>
                <kbd className="px-2 py-0.5 rounded text-xs font-mono" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>↓</kbd>
              </div>
              <div className="flex justify-between">
                <span>ハードドロップ</span>
                <kbd className="px-2 py-0.5 rounded text-xs font-mono" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>Space</kbd>
              </div>
            </div>
          </section>

          {/* Accessibility */}
          <section
            className="rounded-2xl px-5 py-4"
            style={{
              backgroundColor: 'rgba(15,15,35,0.8)',
              border: '2px solid #2a2a4a',
            }}
          >
            <h2
              className="text-sm font-bold tracking-widest uppercase mb-4"
              style={{ color: '#8b8baf' }}
            >
              アクセシビリティ
            </h2>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: '#ededed' }}>
                  色覚サポートモード
                </p>
                <p className="text-xs mt-0.5" style={{ color: '#6b6b8f' }}>
                  ぷよに模様を表示して色の識別を補助します
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPatternMode(!patternMode)}
                className="relative w-12 h-7 rounded-full transition-colors cursor-pointer"
                style={{
                  backgroundColor: patternMode ? '#6366f1' : 'rgba(255,255,255,0.15)',
                }}
                aria-label="色覚サポートモードの切替"
              >
                <div
                  className="absolute top-0.5 w-6 h-6 rounded-full transition-transform"
                  style={{
                    backgroundColor: 'white',
                    transform: patternMode ? 'translateX(22px)' : 'translateX(2px)',
                  }}
                />
              </button>
            </div>

            {/* Preview */}
            {patternMode && (
              <div className="mt-4 flex gap-2 justify-center">
                {(['red', 'blue', 'green', 'yellow'] as const).map((c) => (
                  <PuyoCell key={c} color={c} size={36} />
                ))}
              </div>
            )}
          </section>

          {/* Sound placeholder */}
          <section
            className="rounded-2xl px-5 py-4"
            style={{
              backgroundColor: 'rgba(15,15,35,0.8)',
              border: '2px solid #2a2a4a',
              opacity: 0.5,
            }}
          >
            <h2
              className="text-sm font-bold tracking-widest uppercase mb-2"
              style={{ color: '#8b8baf' }}
            >
              サウンド
            </h2>
            <p className="text-xs" style={{ color: '#6b6b8f' }}>
              サウンド設定は今後のアップデートで追加予定です
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
