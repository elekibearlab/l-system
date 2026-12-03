# コードガイド

このサンプルに手を入れるときの決まり。いちばん大事なのは **「アルゴリズムの核が真っ先に読める」こと**。
機能を足すより、読んで分かることを優先する。作りは reaction-diffusion・boids サンプルにそろえている。

## 構成

React は画面の組み立てと操作パネルだけを担当し、描画は Three.js の API を直接書く（React Three Fiber は使わない）。

```
src/
  core/        ロジック。React も three も import しない。まずここを読む
    lsystem.ts              文法 → 置き換え（`expand`）→ タートルの解釈（`interpret`）→ 外枠（`bounds`）。まずここを読む
    grammarText.ts          プロダクションルールと文字列の変換（`formatRules` / `parseRules`）。画面でルールを編集するために使う
    random.ts               シード付きの乱数（ルールの候補が複数あるときの選び方）
  data/
    presets.ts           名前つきのプリセット
  view2d/              2D の画面
  view3d/              3D の画面（view2d と同じ並び）
  ui/                  画面で使う React の部品
  shared/              部品ではない処理（言語・キーボード・色）
  App.tsx              タイトルと 2D / 3D のメニュー
tests/                 Vitest。core を直接テストする
```

## 依存方向

```
core  →  data  →  view2d / view3d  →  App
                     ↑
        shared  ───→  ui
```

- **view2d と view3d は直接 import し合わない**。両方で使うものは `ui/`（React の部品）か `shared/`（それ以外）に置く。
- `shared/` は three を import しない（`palette.ts` は色の表を返すだけで、テクスチャや頂点の色にするのは各 view）。

## コアロジックの要点

- `expand` は 1 回ごとに全部の記号を同時に置き換える。ルールのない記号（`+` `-` `[` `]` など）はそのまま残る。複数の候補があるルールだけが乱数を使う。
- `interpret` のタートルは、位置と 3 本の向き（前・左・上）を持つ。2D の `+` `-` は上の軸の回転、3D の `&` `^` は左の軸、`\` `/` は前の軸の回転。`[` で保存、`]` で戻る。
- 線は描いた順に並べる。画面は先頭から n 本だけ見せることで、描いていく動きを作る。
- 展開が `MAX_SYMBOLS`（100 万記号）を超えるときは、その 1 回前で止める。線は `MAX_SEGMENTS`（10 万本）まで。

## 数値と見た目

- `shrink` は枝（`[` の中）ごとに線を短くする倍率。線の太さにも同じだけ掛け、さらに段ごとに細くする（`TAPER`）。
- 色は「枝の深さ」（植物）か「描いた順」（1 本の曲線）で引く。プリセットの `colorBy` で決める。
- 3D ヒルベルト曲線は、8ⁿ 個の点を重ならずに通ることをテストで確かめている。
- 色・太さ・表示は、動きや形に影響させない。

## 状態

- 再生中・速さ・数値・表示など UI に出す値は、各画面の React state に置く。
- 毎フレーム変わるもの（木・描いた本数）は React state に入れず、`use***Scene` の ref に持つ。描画ループも React の外で回す。
- 画面の文字の決まり（`t({ ja, en })`・`?lang=en`・iframe の中では切り替えを出さない）は game-of-life と同じ。

## 命名・コメント・書式

- 命名・JSDoc・Prettier・`if` の本体を必ず `{ }` で囲む、などは game-of-life のコードガイドと同じ。
- コード中のコメントは英語で、**なぜその形にしたか**を書く。調整用の数値は名前付き定数にしてファイル先頭に置く。

## 確認

```bash
npm run typecheck
npm test
npm run format:check
npm run build
```
