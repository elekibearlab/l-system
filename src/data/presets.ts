import type { Grammar } from '@/core/lsystem';
import type { LocalizedText } from '@/shared/i18n';
import type { Palette } from '@/shared/palette';

/** One production rule with a single result, which is most rules */
const rule = (from: string, text: string) => ({ from, to: [{ text, weight: 1 }] });

/**
 * A named L-system. The 2D and 3D screens have their own lists:
 * the 3D turns (& ^ \ /) and the 2D ones draw on a plane.
 */
export type Preset = {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  grammar: Grammar;
  /** Rounds at the start, and the most the slider allows (the drawing grows fast with each round) */
  iterations: number;
  maxIterations: number;
  /** Colors that suit the shape. Choosing the preset selects them, and the menu can still change them */
  palette: Palette;
  /**
   * What the color follows: 'depth' (trunk to twigs) fits plants;
   * 'order' (the order the line is drawn in) fits a single curve, which has no branches
   */
  colorBy: 'depth' | 'order';
  /** Thickness of the trunk, as a share of the length of one line. 0 draws hairlines */
  width: number;
};

export const FIRST_SEED = 4;

export const PRESETS_2D: Preset[] = [
  {
    id: 'plant',
    name: { ja: '植物', en: 'Fractal plant' },
    description: {
      ja: 'X が枝を生み、F がのびる。たった 2 つのルールが草のような姿になる',
      en: 'X makes branches and F grows longer. Two rules are enough for a plant',
    },
    grammar: {
      axiom: 'X',
      rules: [rule('X', 'F+[[X]-X]-F[-FX]+X'), rule('F', 'FF')],
      angle: 25,
      shrink: 1,
    },
    iterations: 5,
    maxIterations: 7,
    palette: 'plant',
    colorBy: 'depth',
    width: 0.9,
  },
  {
    id: 'tree',
    name: { ja: '木（ゆらぎ）', en: 'Random tree' },
    description: {
      ja: 'ルールが 3 通りあって、そのつど選ぶ。シードを変えると別の木になる',
      en: 'The rule has three versions and picks one each time. Another seed grows another tree',
    },
    grammar: {
      axiom: 'F',
      rules: [
        {
          from: 'F',
          to: [
            { text: 'F[+F]F[-F]F', weight: 1 },
            { text: 'F[+F]F', weight: 1 },
            { text: 'F[-F]F', weight: 1 },
          ],
        },
      ],
      angle: 25.7,
      shrink: 1,
    },
    iterations: 4,
    maxIterations: 6,
    palette: 'plant',
    colorBy: 'depth',
    width: 0.5,
  },
  {
    id: 'weed',
    name: { ja: '草むら', en: 'Weed' },
    description: {
      ja: '一本の線が、左右に枝を出しながら茂みになる',
      en: 'A single line grows side branches into a bush',
    },
    grammar: {
      axiom: 'F',
      rules: [rule('F', 'FF-[-F+F+F]+[+F-F-F]')],
      angle: 22.5,
      shrink: 1,
    },
    iterations: 4,
    maxIterations: 5,
    palette: 'plant',
    colorBy: 'depth',
    width: 0.6,
  },
  {
    id: 'koch',
    name: { ja: 'コッホ雪片', en: 'Koch snowflake' },
    description: {
      ja: '線の真ん中に三角の山を足すのを、くり返す',
      en: 'Add a triangular bump to the middle of every line, again and again',
    },
    grammar: {
      axiom: 'F--F--F',
      rules: [rule('F', 'F+F--F+F')],
      angle: 60,
      shrink: 1,
    },
    iterations: 4,
    maxIterations: 6,
    palette: 'aurora',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'sierpinski',
    name: { ja: 'シェルピンスキー', en: 'Sierpinski triangle' },
    description: {
      ja: '三角形の中をくり抜いていくと、すき間だらけの三角形になる',
      en: 'Keep cutting triangles out of a triangle and only the lace remains',
    },
    grammar: {
      axiom: 'F-G-G',
      rules: [rule('F', 'F-G+F+G-F'), rule('G', 'GG')],
      angle: 120,
      shrink: 1,
    },
    iterations: 6,
    maxIterations: 8,
    palette: 'ember',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'dragon',
    name: { ja: 'ドラゴン曲線', en: 'Dragon curve' },
    description: {
      ja: '紙を折りたたんで広げたときの折り目の形',
      en: 'The shape of the creases when you fold a strip of paper and open it',
    },
    grammar: {
      axiom: 'FX',
      rules: [rule('X', 'X+YF+'), rule('Y', '-FX-Y')],
      angle: 90,
      shrink: 1,
    },
    iterations: 11,
    maxIterations: 15,
    palette: 'aurora',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'hilbert',
    name: { ja: 'ヒルベルト曲線', en: 'Hilbert curve' },
    description: {
      ja: '一本の線が、正方形のすべての場所を通るように折れ曲がる',
      en: 'One line folds so that it passes through every part of a square',
    },
    grammar: {
      axiom: 'A',
      rules: [rule('A', '+BF-AFA-FB+'), rule('B', '-AF+BFB+FA-')],
      angle: 90,
      shrink: 1,
    },
    iterations: 4,
    maxIterations: 7,
    palette: 'aurora',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'island',
    name: { ja: 'コッホ島', en: 'Koch island' },
    description: {
      ja: '正方形の辺それぞれに、四角い山と谷を足していく',
      en: 'Add square bumps and dents to each side of a square, again and again',
    },
    grammar: {
      axiom: 'F+F+F+F',
      rules: [rule('F', 'F+F-F-FF+F+F-F')],
      angle: 90,
      shrink: 1,
    },
    iterations: 3,
    maxIterations: 5,
    palette: 'ember',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'levy',
    name: { ja: 'レヴィ C 曲線', en: 'Levy C curve' },
    description: {
      ja: '線を、直角に折れた 2 本に置き換えるだけで、C の字の形が現れる',
      en: 'Replace a line with two lines at a right angle, and a C-shaped curve appears',
    },
    grammar: {
      axiom: 'F',
      rules: [rule('F', '+F--F+')],
      angle: 45,
      shrink: 1,
    },
    iterations: 10,
    maxIterations: 16,
    palette: 'aurora',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'peano',
    name: { ja: 'ペアノ曲線', en: 'Peano curve' },
    description: {
      ja: '一本の線が、正方形を 3 × 3 のマスに分けて、すべてを通る',
      en: 'One line splits a square into 3 × 3 cells and visits every one of them',
    },
    grammar: {
      axiom: 'X',
      rules: [rule('X', 'XFYFX+F+YFXFY-F-XFYFX'), rule('Y', 'YFXFY-F-XFYFX+F+YFXFY')],
      angle: 90,
      shrink: 1,
    },
    iterations: 3,
    maxIterations: 4,
    palette: 'ember',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'gosper',
    name: { ja: 'ゴスパー曲線', en: 'Gosper curve' },
    description: {
      ja: '六角形のタイルのすき間を、1 本の線がうめていく',
      en: 'One line fills the gaps between hexagonal tiles',
    },
    grammar: {
      axiom: 'F',
      rules: [rule('F', 'F-G--G+F++FF+G-'), rule('G', '+F-GG--G-F++F+G')],
      angle: 60,
      shrink: 1,
    },
    iterations: 3,
    maxIterations: 5,
    palette: 'aurora',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'arrowhead',
    name: { ja: 'シェルピンスキーの矢じり', en: 'Sierpinski arrowhead' },
    description: {
      ja: '2 つのルールを入れ替えて使うだけで、三角形のすき間だらけの形になる',
      en: 'Two rules that swap roles draw the same lacy triangle as before',
    },
    grammar: {
      axiom: 'F',
      rules: [rule('F', 'G-F-G'), rule('G', 'F+G+F')],
      angle: 60,
      shrink: 1,
    },
    iterations: 6,
    maxIterations: 9,
    palette: 'ember',
    colorBy: 'order',
    width: 0,
  },
  {
    id: 'pythagoras',
    name: { ja: 'ピタゴラスの木', en: 'Pythagoras-style tree' },
    description: {
      ja: '枝が左右に 2 本ずつ分かれる、いちばん単純な木',
      en: 'The simplest tree: every branch splits into two',
    },
    grammar: {
      axiom: 'X',
      rules: [rule('X', 'F[+X][-X]'), rule('F', 'FF')],
      angle: 45,
      shrink: 1,
    },
    iterations: 6,
    maxIterations: 9,
    palette: 'plant',
    colorBy: 'depth',
    width: 0.9,
  },
];

export const PRESETS_3D: Preset[] = [
  {
    id: 'tree3d',
    name: { ja: '3D の木', en: '3D tree' },
    description: {
      ja: '枝が 3 本ずつに分かれる。分かれるたびに少し短くなる',
      en: 'Every branch splits into three, each a little shorter',
    },
    grammar: {
      axiom: 'A',
      rules: [rule('A', 'F[&A]////[&A]////[&A]')],
      angle: 30,
      shrink: 0.74,
    },
    iterations: 6,
    maxIterations: 8,
    palette: 'plant',
    colorBy: 'depth',
    width: 0.09,
  },
  {
    id: 'bush3d',
    name: { ja: '3D の茂み（ゆらぎ）', en: '3D bush' },
    description: {
      ja: '2 通りのルールから選ぶので、形がそろわない自然な茂みになる',
      en: 'Two versions of the rule are mixed, so the bush is not quite regular',
    },
    grammar: {
      axiom: 'A',
      rules: [
        {
          from: 'A',
          to: [
            { text: 'F[&A]/////[&A]/////[&A]', weight: 1 },
            { text: 'F[&A]//////[&A]', weight: 1 },
          ],
        },
      ],
      angle: 36,
      shrink: 0.78,
    },
    iterations: 7,
    maxIterations: 9,
    palette: 'ember',
    colorBy: 'depth',
    width: 0.09,
  },
  {
    id: 'hilbert3d',
    name: { ja: '3D ヒルベルト曲線', en: '3D Hilbert curve' },
    description: {
      ja: '一本の線が、立方体の中をすき間なく通り抜ける',
      en: 'One line passes through every cell of a cube',
    },
    grammar: {
      axiom: 'A',
      rules: [
        rule('A', 'B-F+CFC+F-D&F^D-F+&&CFC+F+B//'),
        rule('B', 'A&F^CFB^F^D^^-F-D^|F^B|FC^F^A//'),
        rule('C', '|D^|F^B-F+C^F^A&&FA&F^C+F+B^F^D//'),
        rule('D', '|CFB-F+B|FA&F^A&&FB-F+B|FC//'),
      ],
      angle: 90,
      shrink: 1,
    },
    iterations: 2,
    maxIterations: 4,
    palette: 'aurora',
    colorBy: 'order',
    width: 0.1,
  },
];
