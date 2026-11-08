import { describe, expect, it } from 'vitest';
import { expand, interpret, MAX_SYMBOLS, type Grammar } from '@/core/lsystem';
import { createRandom } from '@/core/random';
import { PRESETS_2D, PRESETS_3D } from '@/data/presets';

const preset = (id: string) => [...PRESETS_2D, ...PRESETS_3D].find((item) => item.id === id)!;

function draw(id: string, iterations: number, seed = 1) {
  const { grammar } = preset(id);
  const { text } = expand(grammar, iterations, createRandom(seed));
  return interpret(text, grammar);
}

const GROW: Grammar = {
  axiom: 'A',
  rules: [{ from: 'A', to: [{ text: 'AA', weight: 1 }] }],
  angle: 90,
  shrink: 1,
};

describe('expand', () => {
  it('rewrites every symbol at the same time', () => {
    const grammar: Grammar = {
      axiom: 'AB',
      rules: [
        { from: 'A', to: [{ text: 'B', weight: 1 }] },
        { from: 'B', to: [{ text: 'A', weight: 1 }] },
      ],
      angle: 0,
      shrink: 1,
    };
    expect(expand(grammar, 1, createRandom(1)).text).toBe('BA');
  });

  it('keeps symbols that have no rule', () => {
    const grammar: Grammar = { ...GROW, axiom: 'A+[A]' };
    expect(expand(grammar, 1, createRandom(1)).text).toBe('AA+[AA]');
  });

  it('stops one round early instead of passing the symbol limit', () => {
    const result = expand(GROW, 40, createRandom(1));
    expect(result.iterations).toBeLessThan(40);
    expect(result.text.length).toBeLessThanOrEqual(MAX_SYMBOLS);
  });

  it('gives the same text for the same seed, and another for another seed', () => {
    const run = (seed: number) => expand(preset('tree').grammar, 4, createRandom(seed)).text;
    expect(run(1)).toBe(run(1));
    expect(run(1)).not.toBe(run(2));
  });
});

describe('interpret', () => {
  it('draws 3 × 4ⁿ lines for the Koch snowflake', () => {
    expect(draw('koch', 3).count).toBe(3 * 4 ** 3);
  });

  it('closes the Koch snowflake where it started', () => {
    const koch = draw('koch', 3);
    const last = (koch.count - 1) * 3;
    expect(koch.to[last]).toBeCloseTo(0, 3);
    expect(koch.to[last + 1]).toBeCloseTo(0, 3);
  });

  it('draws 2ⁿ lines for the dragon curve', () => {
    // axiom FX: one F plus 2^n − 1 more
    expect(draw('dragon', 6).count).toBe(2 ** 6);
  });

  it('turns left with + and right with −', () => {
    const grammar: Grammar = { axiom: 'F+F', rules: [], angle: 90, shrink: 1 };
    const left = interpret('F+F', grammar);
    expect(left.to[3]).toBeCloseTo(-1, 5);
    const right = interpret('F-F', grammar);
    expect(right.to[3]).toBeCloseTo(1, 5);
  });

  it('goes back to the saved place at ]', () => {
    const grammar: Grammar = { axiom: '', rules: [], angle: 90, shrink: 1 };
    const segments = interpret('F[+F]F', grammar);
    // The third line starts where the first one ended
    expect(Array.from(segments.from.slice(6, 9))).toEqual(Array.from(segments.to.slice(0, 3)));
    expect(segments.depth[1]).toBe(1);
    expect(segments.depth[2]).toBe(0);
  });

  it('makes branches shorter by the shrink factor', () => {
    const grammar: Grammar = { axiom: '', rules: [], angle: 90, shrink: 0.5 };
    const segments = interpret('F[F[F]]', grammar);
    const length = (i: number) =>
      Math.hypot(
        segments.to[i * 3] - segments.from[i * 3],
        segments.to[i * 3 + 1] - segments.from[i * 3 + 1],
      );
    expect(length(1)).toBeCloseTo(0.5, 5);
    expect(length(2)).toBeCloseTo(0.25, 5);
  });

  it('moves without drawing for f', () => {
    const grammar: Grammar = { axiom: '', rules: [], angle: 90, shrink: 1 };
    const segments = interpret('fF', grammar);
    expect(segments.count).toBe(1);
    expect(segments.from[1]).toBeCloseTo(1, 5);
  });

  it('leaves the plane with pitch and roll', () => {
    const grammar: Grammar = { axiom: '', rules: [], angle: 90, shrink: 1 };
    expect(interpret('&F', grammar).to[2]).toBeCloseTo(-1, 5);
    // After rolling a quarter turn, "down" points along the old left axis
    const rolled = interpret('\\&F', grammar);
    expect(rolled.to[0]).toBeCloseTo(-1, 5);
    expect(rolled.to[2]).toBeCloseTo(0, 5);
  });
});

describe('presets', () => {
  it('visits 8ⁿ different points along the 3D Hilbert curve', () => {
    const curve = draw('hilbert3d', 2);
    const seen = new Set<string>();
    for (let i = 0; i < curve.count; i++) {
      seen.add(
        [curve.from[i * 3], curve.from[i * 3 + 1], curve.from[i * 3 + 2]]
          .map((value) => Math.round(value))
          .join(','),
      );
      expect(
        Math.hypot(
          curve.to[i * 3] - curve.from[i * 3],
          curve.to[i * 3 + 1] - curve.from[i * 3 + 1],
          curve.to[i * 3 + 2] - curve.from[i * 3 + 2],
        ),
      ).toBeCloseTo(1, 4);
    }
    expect(curve.count).toBe(8 ** 2 - 1);
    expect(seen.size).toBe(curve.count);
  });

  it('draws every preset at its starting and largest iteration without hitting the limits', () => {
    for (const item of [...PRESETS_2D, ...PRESETS_3D]) {
      for (const iterations of [item.iterations, item.maxIterations]) {
        const { text, iterations: done } = expand(item.grammar, iterations, createRandom(1));
        expect(done, `${item.id} at ${iterations}`).toBe(iterations);
        expect(interpret(text, item.grammar).count).toBeGreaterThan(0);
      }
    }
  });
});
