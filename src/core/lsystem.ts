/** One way a symbol can be rewritten. With several variants, one is picked at random by weight */
export type Variant = { text: string; weight: number };

/** A production rule: every `from` in the text becomes one of its variants */
export type Rule = { from: string; to: Variant[] };

/**
 * An L-system: a start text, the rules, and what the turtle does with the text.
 * Angles are in degrees.
 */
export type Grammar = {
  axiom: string;
  rules: Rule[];
  /** How far the turtle turns for + − & ^ / \ */
  angle: number;
  /** Each [ makes the branch this much shorter than its parent. 1 keeps the length */
  shrink: number;
};

/** Most symbols the text may have. Past this the expansion stops one iteration early */
export const MAX_SYMBOLS = 1_000_000;
/** Most segments the turtle draws. Past this the rest is dropped */
export const MAX_SEGMENTS = 100_000;

/**
 * Rewrites the text `iterations` times. All symbols are rewritten at the same time in each round;
 * symbols without a rule (+, −, [, ] ...) stay as they are.
 * If the next round would pass MAX_SYMBOLS, it stops there, so a large number never freezes the page.
 *
 * @param grammar    Start text and rules
 * @param iterations How many rounds
 * @param random     Used only to pick between variants of a rule
 * @returns The text, and how many rounds were really done
 */
export function expand(
  grammar: Grammar,
  iterations: number,
  random: () => number,
): { text: string; iterations: number } {
  const rules = new Map(grammar.rules.map((rule) => [rule.from, rule.to]));
  let text = grammar.axiom;
  for (let round = 0; round < iterations; round++) {
    const parts: string[] = [];
    let length = 0;
    for (const symbol of text) {
      const variants = rules.get(symbol);
      const next = variants ? pick(variants, random) : symbol;
      parts.push(next);
      length += next.length;
      if (length > MAX_SYMBOLS) {
        return { text, iterations: round };
      }
    }
    text = parts.join('');
  }
  return { text, iterations };
}

/** Picks a variant by weight. A rule with one variant does not use a random number, so rules without chance stay the same for any seed */
function pick(variants: Variant[], random: () => number): string {
  if (variants.length === 1) {
    return variants[0].text;
  }
  let target = random() * variants.reduce((sum, variant) => sum + variant.weight, 0);
  for (const variant of variants) {
    target -= variant.weight;
    if (target < 0) {
      return variant.text;
    }
  }
  return variants[variants.length - 1].text;
}

/** The lines the turtle drew, in the order it drew them */
export type Segments = {
  count: number;
  /** Start of each line: x, y, z, x, y, z ... */
  from: Float32Array;
  /** End of each line */
  to: Float32Array;
  /** How many [ the turtle was inside when it drew the line. 0 is the trunk */
  depth: Uint16Array;
  maxDepth: number;
};

type Vec = [number, number, number];

/** Turtle state: position and three unit vectors that tell which way it faces (heading), its left, and its up */
type Turtle = { position: Vec; heading: Vec; left: Vec; up: Vec; depth: number };

/** Turns two vectors in their plane: a' = a cos + b sin, b' = −a sin + b cos */
function rotate(a: Vec, b: Vec, radians: number): void {
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  for (let i = 0; i < 3; i++) {
    const x = a[i];
    const y = b[i];
    a[i] = x * cos + y * sin;
    b[i] = -x * sin + y * cos;
  }
}

/**
 * Walks a turtle along the text and records the lines it draws.
 *
 * | Symbol | Meaning |
 * | --- | --- |
 * | F G | Move forward and draw a line |
 * | f | Move forward without drawing |
 * | + − | Turn left / right around the up axis (in 2D this is the only turn) |
 * | & ^ | Pitch down / up |
 * | \ / | Roll left / right |
 * | \| | Turn around |
 * | [ ] | Save / go back to the saved place (a branch) |
 *
 * The turtle starts at the origin facing +y. A line is 1 long on the trunk and `shrink` times shorter in each branch.
 *
 * @param text    Text from `expand`
 * @param grammar Gives the angle and the shrink
 */
export function interpret(text: string, grammar: Grammar): Segments {
  const radians = (grammar.angle * Math.PI) / 180;
  const from = new Float32Array(MAX_SEGMENTS * 3);
  const to = new Float32Array(MAX_SEGMENTS * 3);
  const depths = new Uint16Array(MAX_SEGMENTS);
  let count = 0;
  let maxDepth = 0;

  let turtle: Turtle = {
    position: [0, 0, 0],
    heading: [0, 1, 0],
    left: [-1, 0, 0],
    up: [0, 0, 1],
    depth: 0,
  };
  const stack: Turtle[] = [];

  for (const symbol of text) {
    switch (symbol) {
      case 'F':
      case 'G':
      case 'f': {
        const length = grammar.shrink ** turtle.depth;
        const start = turtle.position;
        const end: Vec = [
          start[0] + turtle.heading[0] * length,
          start[1] + turtle.heading[1] * length,
          start[2] + turtle.heading[2] * length,
        ];
        if (symbol !== 'f' && count < MAX_SEGMENTS) {
          from.set(start, count * 3);
          to.set(end, count * 3);
          depths[count] = turtle.depth;
          maxDepth = Math.max(maxDepth, turtle.depth);
          count++;
        }
        turtle.position = end;
        break;
      }
      case '+':
        rotate(turtle.heading, turtle.left, radians);
        break;
      case '-':
        rotate(turtle.heading, turtle.left, -radians);
        break;
      case '&':
        rotate(turtle.heading, turtle.up, -radians);
        break;
      case '^':
        rotate(turtle.heading, turtle.up, radians);
        break;
      case '\\':
        rotate(turtle.left, turtle.up, radians);
        break;
      case '/':
        rotate(turtle.left, turtle.up, -radians);
        break;
      case '|':
        rotate(turtle.heading, turtle.left, Math.PI);
        break;
      case '[':
        stack.push({
          position: [...turtle.position],
          heading: [...turtle.heading],
          left: [...turtle.left],
          up: [...turtle.up],
          depth: turtle.depth,
        });
        turtle.depth++;
        break;
      case ']': {
        const saved = stack.pop();
        if (saved) {
          turtle = saved;
        }
        break;
      }
      default:
        // Symbols like X or A only steer the rewriting. The turtle ignores them
        break;
    }
  }
  return { count, from, to, depth: depths, maxDepth };
}

/**
 * The box around all lines, to center and scale the drawing on screen.
 *
 * @param segments Lines to measure
 */
export function bounds(segments: Segments): { min: Vec; max: Vec } {
  const min: Vec = [Infinity, Infinity, Infinity];
  const max: Vec = [-Infinity, -Infinity, -Infinity];
  for (const points of [segments.from, segments.to]) {
    for (let i = 0; i < segments.count * 3; i++) {
      const axis = i % 3;
      min[axis] = Math.min(min[axis], points[i]);
      max[axis] = Math.max(max[axis], points[i]);
    }
  }
  if (segments.count === 0) {
    return { min: [0, 0, 0], max: [0, 0, 0] };
  }
  return { min, max };
}
