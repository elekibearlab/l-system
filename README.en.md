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
- **Parameters**
  - Iterations, angle, seed (for rules that pick at random) and thickness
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

## Reading the code

See [docs/code_guide.md](docs/code_guide.md) for the folder layout and a reading order (in Japanese).

## License

See [LICENSE](LICENSE).
