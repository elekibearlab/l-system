[English](README.en.md) | 日本語

# L-System — 2D / 3D

文字の書き換えルールだけで、植物やフラクタルの形を作る仕組みです。\
「F → F+F--F+F」のようなルールで文字列を何回も書き換え、できた文字列を「前へ進む・左へ曲がる・枝を分ける」の命令として読み、亀（タートル）に線を描かせます。\
画面上部のメニューで 2D・3D を切り替えて遊べます。

- **ブラウザで触る**:
  - [lab.elekibear.com/demos/l-system/](https://lab.elekibear.com/demos/l-system/)

| | |
|---|---|
| ![2D](docs/images/2d.png) | ![3D](docs/images/3d.png) |
| **2D** — 植物 | **3D** — 3 本ずつに分かれる木 |

## できること

- **基本の動き**
  - 2D: 植物・木（ゆらぎ）・草むら・コッホ雪片・シェルピンスキー・ドラゴン曲線
  - 3D: 3D の木・3D の茂み（ゆらぎ）・3D ヒルベルト曲線
  - 線が 1 本ずつ描かれていく（速さ・描き直し）
- **規則を見て、書き換える**
  - 画面の「規則」に、最初の文字と書き換え規則がそのまま出る
  - 書き換えると、その場で絵が変わる（`F -> FF`、重みつきの候補は `X -> 3: F[+X]`）
  - 間違った行は赤く出て、直すまでは直前の絵のまま
- **パラメータ**
  - 書き換えの回数・曲がる角度・枝の縮み・種（ゆらぎのある規則用）・線の太さ
  - 色: 植物・オーロラ・熾火・白黒

## 技術構成

- React 19
- TypeScript
- Vite
- Three.js
- Vitest
- Prettier

## 起動方法

**必要なもの**

- [Node.js](https://nodejs.org/) 22.12 以上

リポジトリのフォルダで、次のコマンドを実行します。

```bash
npm install
npm run dev
```

表示された URL（通常は `http://localhost:5173/`）をブラウザで開きます。

右上の「JA | EN」を押すか、URL に `?lang=en` を付けると英語で表示します。末尾を `#3d` にすると 3D の画面から開きます。

## フォルダ構成

```
src/
  core/      L-System のコアロジック。まずここを読む
  data/      文法のプリセット
  view2d/    2D の画面
  view3d/    3D の画面
  ui/        2D と 3D で共通の部品
  shared/    キーボード操作・言語・色
tests/       テストコード
```

## コードの読みどころ

ロジックは `src/core/` にまとまっています。フレームワークや three に依存しない純粋なコードなので、ここを読むと仕組みが分かります。

1. **[`src/core/lsystem.ts`](src/core/lsystem.ts)** — 文字列を書き換える（`expand`）→ 亀に歩かせて線にする（`interpret`）→ 全体の箱を測る（`bounds`）。2D も 3D も同じコード
2. **[`src/data/presets.ts`](src/data/presets.ts)** — 文法のプリセット（公理・規則・角度）。2D 用と 3D 用に分かれている
3. **[`src/shared/palette.ts`](src/shared/palette.ts)** — 枝の深さを色に変える表
4. **[`src/view2d/scene/useDrawScene.ts`](src/view2d/scene/useDrawScene.ts)**・**[`src/view3d/scene/useDrawScene.ts`](src/view3d/scene/useDrawScene.ts)** — 線を少しずつ出して「育つ」ように見せる

L-System は、2 つの段階でできています。

**1. 書き換え（`expand`）** — 文字を、規則に従って、全部同時に別の文字列へ置き換えます。これを繰り返します。

```
公理   F
規則   F → F[+F]F[-F]F
1 回目 F[+F]F[-F]F
2 回目 F[+F]F[-F]F[+F[+F]F[-F]F]F[+F]F[-F]F[-F[+F]F[-F]F]F[+F]F[-F]F ...
```

規則に複数の候補と重みを書くと、重みに従ってランダムに選びます（確率的な L-System）。選ぶのはシード付きの乱数なので、同じ絵を作り直せます。\
文字数が `MAX_SYMBOLS` を超えそうなら、その 1 つ前の回数で止めます。回数を大きくしても画面が固まりません。

**2. 亀の解釈（`interpret`）** — できた文字列を、先頭から亀が読んで歩きます。

| 文字 | 動き |
| --- | --- |
| `F` `G` | 進んで線を引く |
| `f` | 線を引かずに進む |
| `+` `-` | 左・右へ曲がる（2D はこれだけ） |
| `&` `^` | 下・上へ傾ける（3D） |
| `\` `/` | 左・右へ回す（3D） |
| `\|` | 反対を向く |
| `[` `]` | 今の場所と向きを保存する・保存した所へ戻る（枝分かれ） |

`X` や `A` のような文字は、書き換えにだけ使われ、亀は無視します。\
`[` の数が深さで、枝が深いほど `shrink` 倍ずつ短くなります。深さは線ごとに記録され、色にも使われます。

3D は、亀が向き・左・上の 3 本の単位ベクトルを持ち、曲がるときは `rotate` でその中の 2 本を回すだけです。2D との違いは、回す軸の数だけです。

## 参考

- Przemyslaw Prusinkiewicz, Aristid Lindenmayer, *The Algorithmic Beauty of Plants* (1990)

## ドキュメント

- [コードガイド](docs/code_guide.md) — 手を入れるときの決まり

## ライセンス

[LICENSE](LICENSE) を参照してください。
