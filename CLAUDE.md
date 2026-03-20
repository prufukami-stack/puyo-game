# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Dev server:** `npm run dev` (uses Turbopack)
- **Build:** `npm run build`
- **Start production:** `npm run start`
- **Lint:** `npm run lint` (ESLint 9 flat config with Next.js core-web-vitals + TypeScript rules)
- No test framework is configured yet.

## Architecture

This is a Next.js 16 project using the App Router with React 19, TypeScript (strict mode), and Tailwind CSS v4.

- **Source code** lives in `src/` with path alias `@/*` mapping to `./src/*`.
- **App Router** routes are in `src/app/`. Uses `layout.tsx` / `page.tsx` conventions.
- **Static assets** go in `public/`.

### Key technology choices

- **Tailwind CSS v4**: No `tailwind.config.js` — theme is configured inline via `@theme` directive in `src/app/globals.css`. CSS imports use `@import "tailwindcss"`. PostCSS plugin is `@tailwindcss/postcss`.
- **ESLint 9**: Uses flat config format in `eslint.config.mjs` (not `.eslintrc`).
- **Next.js 16**: Has breaking changes from earlier versions. Consult `node_modules/next/dist/docs/` for up-to-date API documentation before using unfamiliar Next.js APIs.
- **Fonts**: Geist and Geist Mono loaded via `next/font/google`, exposed as CSS variables `--font-geist-sans` and `--font-geist-mono`.

---

## ぷよぷよ 要件定義

本プロジェクトは、モダンで先進的なUI/UXを持つブラウザ向けぷよぷよゲームを Next.js 上で実装する。

### 1. ゲームコア仕様

#### 1.1 フィールド
- フィールドサイズ: 横6列 × 縦12段（＋見えない上部1段＝計13段）
- 3列目の最上段（13段目）が埋まるとゲームオーバー

#### 1.2 ぷよ
- 色数: 4色（赤・青・緑・黄）。将来的に5色目（紫）追加を想定
- 操作ぷよは2個1組（ツモ）で落下。軸ぷよと子ぷよで構成
- NEXTぷよ: 次と次の次の2組を表示

#### 1.3 操作
- **移動**: 左右移動（キーボード左右矢印 / タッチスワイプ）
- **回転**: 時計回り・反時計回り（キーボード上矢印・Z / タッチボタン）
- **ソフトドロップ**: 高速落下（キーボード下矢印 / タッチ下スワイプ）
- **ハードドロップ**: 即座に着地（キーボードスペース）
- 壁や他ぷよとの衝突時の回転補正（壁蹴り）を実装

#### 1.4 消去・連鎖
- 同色4個以上が縦横に隣接すると消去
- 消去後、浮いたぷよが自由落下し、再び4個以上揃えば連鎖発生
- 連鎖ボーナス計算: `(連鎖ボーナス + 連結ボーナス + 色数ボーナス) × 消去数 × 10`

#### 1.5 落下速度
- レベル（時間経過 or 消去数）に応じて自動落下速度が段階的に上昇
- ソフトドロップ時は自動落下の20倍速

### 2. ゲームモード

#### 2.1 ひとりぷよ（エンドレス）
- スコアアタック形式。ゲームオーバーまでのスコアを競う
- レベルアップに応じた落下速度上昇

#### 2.2 とことんぷよ（将来実装）
- CPUまたはオンライン対戦。おじゃまぷよの送り合い

### 3. スコアリング

| 要素 | 計算 |
|------|------|
| 基本点 | 消去ぷよ数 × 10 |
| 連鎖ボーナス | 0, 8, 16, 32, 64, 96, 128, 160, 192, 224, 256, ... |
| 連結ボーナス | 4個=0, 5個=2, 6個=3, 7個=4, 8個=5, 9個=6, 10個=7, 11個以上=10 |
| 色数ボーナス | 1色=0, 2色=3, 3色=6, 4色=12, 5色=24 |

### 4. UI/UX 要件

#### 4.1 ビジュアル
- ぷよはCSS/SVGベースの描画（Canvas不使用でアクセシビリティ確保）
- ぷよの目・表情アニメーション（待機時まばたき、消去時驚き）
- 消去時のポップ＋パーティクルエフェクト（CSS animations / Framer Motion）
- 連鎖時の画面演出（背景フラッシュ、連鎖数カウンター表示）
- ダークモード対応（system preference連動 + 手動切替）

#### 4.2 レスポンシブ
- モバイルファースト。スマホ縦画面で最適なフィールドサイズ
- タブレット・デスクトップでは中央寄せでサイドにスコア/NEXT表示
- タッチ操作: スワイプ移動・タップ回転のバーチャルコントローラー

#### 4.3 サウンド（将来実装）
- BGM、ぷよ着地音、消去音、連鎖ボイス
- Web Audio API 使用。ミュート/音量調整UI

#### 4.4 アクセシビリティ
- 色覚多様性対応: ぷよに色だけでなく模様（形状パターン）で識別可能
- キーボード完全操作対応
- スクリーンリーダー向けの最低限の ARIA ラベル

### 5. 状態管理・技術設計

- ゲームロジック（盤面状態・ツモ生成・消去判定・連鎖処理）は純粋な TypeScript モジュールとして `src/lib/game/` に分離し、UIから独立させる
- ゲーム状態管理: React の `useReducer` + Context、または Zustand
- ゲームループ: `requestAnimationFrame` ベース。固定タイムステップ（16ms目標）
- ツモ生成: 偏り軽減のため、色の出現バランスを調整するアルゴリズムを使用

### 6. ページ構成

| パス | 内容 |
|------|------|
| `/` | タイトル画面（ロゴ、モード選択、設定へのリンク） |
| `/play` | ゲームプレイ画面 |
| `/settings` | 設定画面（操作キー変更、色覚モード、音量） |

### 7. 非機能要件

- 60fps を維持するパフォーマンス（レンダリング最適化: `React.memo`、状態の最小更新）
- ハイスコアの `localStorage` 永続化
- PWA対応（オフラインプレイ可能）は将来検討
