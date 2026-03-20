'use client';

import Link from 'next/link';
import PuyoCell from '@/components/PuyoCell';

const DEMO_COLORS = ['red', 'blue', 'green', 'yellow'] as const;

export default function Home() {
  return (
    <main
      className="flex-1 flex flex-col items-center justify-center px-4 py-12"
      style={{ background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3e 100%)' }}
    >
      {/* Logo area */}
      <div className="flex flex-col items-center gap-6">
        {/* Puyo decorations */}
        <div className="flex gap-2">
          {DEMO_COLORS.map((c) => (
            <PuyoCell key={c} color={c} size={40} animated />
          ))}
        </div>

        <h1
          className="font-black tracking-tight text-center"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, 4rem)',
            color: '#fbbf24',
            textShadow: '0 0 30px rgba(251,191,36,0.3), 0 4px 8px rgba(0,0,0,0.4)',
          }}
        >
          ぷよぷよ
        </h1>

        <p
          className="text-sm text-center max-w-xs"
          style={{ color: '#8b8baf' }}
        >
          4つ以上つなげて消そう！連鎖を決めて高得点を目指せ！
        </p>
      </div>

      {/* Menu */}
      <div className="mt-12 flex flex-col gap-4 w-full max-w-xs">
        <Link
          href="/play"
          className="block w-full text-center py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 active:scale-95"
          style={{
            backgroundColor: '#6366f1',
            color: 'white',
            boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
            border: '2px solid #818cf8',
          }}
        >
          ひとりぷよ
        </Link>

        <Link
          href="/settings"
          className="block w-full text-center py-3 rounded-xl font-bold transition-all hover:scale-105 active:scale-95"
          style={{
            backgroundColor: 'rgba(255,255,255,0.08)',
            color: '#c4b5fd',
            border: '2px solid rgba(255,255,255,0.12)',
          }}
        >
          設定
        </Link>
      </div>

      {/* Controls hint */}
      <div
        className="mt-16 text-xs text-center leading-relaxed hidden md:block"
        style={{ color: '#6b6b8f' }}
      >
        <p>← → 移動 ｜ ↑ 回転 ｜ Z 逆回転 ｜ ↓ ソフトドロップ ｜ Space ハードドロップ</p>
      </div>
    </main>
  );
}
