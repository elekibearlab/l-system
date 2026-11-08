import { describe, expect, it } from 'vitest';
import { formatRules, parseRules } from '@/core/grammarText';
import { PRESETS_2D, PRESETS_3D } from '@/data/presets';

describe('grammarText', () => {
  it('writes a plain rule on one line without a weight', () => {
    expect(formatRules([{ from: 'F', to: [{ text: 'FF', weight: 1 }] }])).toBe('F -> FF');
  });

  it('writes one line per variant with weights', () => {
    const text = formatRules([
      {
        from: 'F',
        to: [
          { text: 'F[+F]', weight: 2 },
          { text: 'F[-F]', weight: 1 },
        ],
      },
    ]);
    expect(text).toBe('F -> 2: F[+F]\nF -> 1: F[-F]');
  });

  it('reads back what every preset writes', () => {
    for (const preset of [...PRESETS_2D, ...PRESETS_3D]) {
      const { rules, error } = parseRules(formatRules(preset.grammar.rules));
      expect(error).toBeNull();
      expect(rules).toEqual(preset.grammar.rules);
    }
  });

  it('skips blank lines, comments and spaces', () => {
    const { rules, error } = parseRules('# plant\n\n  X  ->  F + [ X ]  \n');
    expect(error).toBeNull();
    expect(rules).toEqual([{ from: 'X', to: [{ text: 'F+[X]', weight: 1 }] }]);
  });

  it('accepts an empty result, which deletes the symbol', () => {
    expect(parseRules('X ->').rules).toEqual([{ from: 'X', to: [{ text: '', weight: 1 }] }]);
  });

  it('reports the line and the reason', () => {
    expect(parseRules('F -> FF\nF = FF').error).toEqual({ line: 2, reason: 'arrow' });
    expect(parseRules('FF -> F').error).toEqual({ line: 1, reason: 'symbol' });
    expect(parseRules('-> F').error).toEqual({ line: 1, reason: 'symbol' });
    expect(parseRules('F -> 0: F').error).toEqual({ line: 1, reason: 'weight' });
    expect(parseRules('F -> a: F').error).toEqual({ line: 1, reason: 'weight' });
  });
});
