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
- **パラメータ**
  - 書き換えの回数・曲がる角度・種（ゆらぎのある規則用）・線の太さ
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

## コードを読むには

[docs/code_guide.md](docs/code_guide.md) に、フォルダ構成と読む順番があります。

## ライセンス

[LICENSE](LICENSE) を参照してください。
