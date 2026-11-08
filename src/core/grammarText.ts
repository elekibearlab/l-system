import type { Rule } from './lsystem';

/** Why a line of rules could not be read. The screen turns this into a message */
export type RuleError = {
  /** 1-based line number in the text */
  line: number;
  reason: 'arrow' | 'symbol' | 'weight';
};

/**
 * Writes rules as text, one line per variant:
 *
 *     F -> FF
 *     X -> 3: F[+X]
 *     X -> 1: F[-X]
 *
 * A weight is written only when the rule has several variants or the weight is not 1.
 *
 * @param rules Rules to write
 */
export function formatRules(rules: Rule[]): string {
  const lines: string[] = [];
  for (const rule of rules) {
    for (const variant of rule.to) {
      const plain = rule.to.length === 1 && variant.weight === 1;
      lines.push(`${rule.from} -> ${plain ? '' : `${variant.weight}: `}${variant.text}`);
    }
  }
  return lines.join('\n');
}

/**
 * Reads the text made by `formatRules` (or typed by hand). Lines with the same left symbol become variants of one rule.
 * Blank lines and lines that start with # are skipped, and spaces are ignored.
 *
 * @param text Rules as text
 * @returns The rules, or the first line that could not be read
 */
export function parseRules(text: string): { rules: Rule[]; error: RuleError | null } {
  const rules: Rule[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\s+/g, '');
    if (line === '' || line.startsWith('#')) {
      continue;
    }
    const arrow = line.indexOf('->');
    if (arrow < 0) {
      return { rules: [], error: { line: i + 1, reason: 'arrow' } };
    }
    const from = line.slice(0, arrow);
    // A symbol is one character. `Array.from` keeps a character made of two code units whole
    if (Array.from(from).length !== 1) {
      return { rules: [], error: { line: i + 1, reason: 'symbol' } };
    }
    let body = line.slice(arrow + 2);
    let weight = 1;
    const weighted = /^([^:]*):(.*)$/.exec(body);
    if (weighted) {
      weight = Number(weighted[1]);
      body = weighted[2];
      if (weighted[1] === '' || !Number.isFinite(weight) || weight <= 0) {
        return { rules: [], error: { line: i + 1, reason: 'weight' } };
      }
    }
    const existing = rules.find((rule) => rule.from === from);
    if (existing) {
      existing.to.push({ text: body, weight });
    } else {
      rules.push({ from, to: [{ text: body, weight }] });
    }
  }
  return { rules, error: null };
}
