English | [日本語](README.md)

# L-System — 2D / 3D

A system that builds plants and fractals from nothing but text-rewriting rules.\
A rule like "F → F+F--F+F" rewrites a string again and again, and the final string is read as commands (go forward, turn left, start a branch) for a turtle that draws the lines.\
The menu at the top switches between 2D and 3D.

- **Try it in your browser**
  - [lab.elekibear.com/en/demos/l-system/](https://lab.elekibear.com/en/demos/l-system/)

| | |
|---|---|
| ![2D](docs/images/2d.png) | ![3D](docs/images/3d.png) |
| **2D** — A fractal plant | **3D** — A tree that splits into three |

## Features

- **Basics**
  - 2D: fractal plant, random tree, weed, Koch snowflake, Sierpinski triangle, dragon curve
  - 3D: 3D tree, 3D bush (random), 3D Hilbert curve
  - The lines are drawn one by one (speed and replay)
- **See and edit the rules**
  - The axiom and rewriting rules are shown as text under "Rules"
  - Edit them and the drawing changes at once (`F -> FF`; weighted variants like `X -> 3: F[+X]`)
  - A wrong line turns red, and the last drawing stays until it is fixed
- **Parameters**
  - Iterations, angle, shrink, seed (for rules that pick at random) and thickness
  - Colors: plant, aurora, ember, black and white

## Tech stack

- React 19
- TypeScript
- Vite
- Three.js
- Vitest
- Prettier

## Getting started

**Requirements**

- [Node.js](https://nodejs.org/) 22.12 or later

Run these commands in the repository folder.

```bash
npm install
npm run dev
```

Open the URL shown (usually `http://localhost:5173/`) in your browser.

Press "JA | EN" at the top right, or add `?lang=en` to the URL, to switch to English. Add `#3d` at the end to open the 3D screen.

## Folders

```
src/
  core/      The L-System logic. Start reading here
  data/      Grammar presets
  view2d/    The 2D screen
  view3d/    The 3D screen
  ui/        Parts shared by 2D and 3D
  shared/    Keyboard, language and colors
tests/       Tests
```

## Where to read

The logic is in `src/core/`. It doesn't depend on any framework or on three, so reading it shows how it all works.

1. **[`src/core/lsystem.ts`](src/core/lsystem.ts)** — rewrite the text (`expand`) → let a turtle walk it and make lines (`interpret`) → measure the box around everything (`bounds`). 2D and 3D use the same code
2. **[`src/data/presets.ts`](src/data/presets.ts)** — grammar presets (axiom, rules, angle), split into 2D and 3D
3. **[`src/shared/palette.ts`](src/shared/palette.ts)** — the table that turns branch depth into color
4. **[`src/view2d/scene/useDrawScene.ts`](src/view2d/scene/useDrawScene.ts)** and **[`src/view3d/scene/useDrawScene.ts`](src/view3d/scene/useDrawScene.ts)** — show the lines little by little so the drawing seems to grow

An L-System has two stages.

**1. Rewriting (`expand`)** — Every symbol is replaced by another text according to the rules, all at the same time. Then it repeats.

```
axiom       F
rule        F → F[+F]F[-F]F
1 round     F[+F]F[-F]F
2 rounds    F[+F]F[-F]F[+F[+F]F[-F]F]F[+F]F[-F]F[-F[+F]F[-F]F]F[+F]F[-F]F ...
```

A rule can have several variants with weights. One is picked at random by weight (a stochastic L-System). The random function is seeded, so the same picture can be made again.\
If the text would pass `MAX_SYMBOLS`, it stops one round early. A large number of rounds never freezes the page.

**2. The turtle (`interpret`)** — A turtle reads the text from the start and walks.

| Symbol | Move |
| --- | --- |
| `F` `G` | Go forward and draw a line |
| `f` | Go forward without drawing |
| `+` `-` | Turn left / right (the only turn in 2D) |
| `&` `^` | Pitch down / up (3D) |
| `\` `/` | Roll left / right (3D) |
| `\|` | Turn around |
| `[` `]` | Save the place and direction / go back to it (a branch) |

Symbols like `X` and `A` are only for rewriting. The turtle ignores them.\
The number of `[` is the depth, and each level is `shrink` times shorter. The depth is saved for every line and is also used for color.

In 3D the turtle holds three unit vectors (heading, left and up), and each turn just calls `rotate` on two of them. The only difference from 2D is which axis it turns around.

## References

- Przemyslaw Prusinkiewicz, Aristid Lindenmayer, *The Algorithmic Beauty of Plants* (1990)

## Documents

- [Code guide](docs/code_guide.md) (Japanese) — rules for changing the code

## License

See [LICENSE](LICENSE).
