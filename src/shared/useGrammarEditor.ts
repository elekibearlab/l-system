import { useState } from 'react';
import { formatRules, parseRules } from '@/core/grammarText';
import type { Grammar, Rule } from '@/core/lsystem';
import { t } from './i18n';

/** Message for a line that could not be read */
function describe(error: { line: number; reason: 'arrow' | 'symbol' | 'weight' }): string {
  const line = error.line;
  if (error.reason === 'arrow') {
    return t({ ja: `${line} 行目: 「->」がありません`, en: `Line ${line}: "->" is missing` });
  }
  if (error.reason === 'symbol') {
    return t({
      ja: `${line} 行目: 左側は 1 文字にしてください`,
      en: `Line ${line}: the left side must be one symbol`,
    });
  }
  return t({
    ja: `${line} 行目: 重みは 0 より大きい数にしてください`,
    en: `Line ${line}: the weight must be a number above 0`,
  });
}

/**
 * Keeps the parts of a grammar that the user can edit on screen: the axiom, the rules and the shrink.
 * The rules are edited as text. While the text has a mistake, the last rules that could be read stay in use
 * and `error` says what is wrong, so the drawing does not disappear while typing.
 *
 * @param initial Grammar to start from
 */
export function useGrammarEditor(initial: Grammar) {
  const [axiom, setAxiom] = useState(initial.axiom);
  const [rulesText, setRulesText] = useState(() => formatRules(initial.rules));
  const [rules, setRules] = useState<Rule[]>(initial.rules);
  const [error, setError] = useState<string | null>(null);
  const [shrink, setShrink] = useState(initial.shrink);

  return {
    axiom,
    rulesText,
    rules,
    shrink,
    error,
    setAxiom,
    setShrink,
    editRules: (text: string) => {
      setRulesText(text);
      const result = parseRules(text);
      setError(result.error ? describe(result.error) : null);
      if (!result.error) {
        setRules(result.rules);
      }
    },
    /** Goes back to the rules of a preset */
    reset: (grammar: Grammar) => {
      setAxiom(grammar.axiom);
      setRulesText(formatRules(grammar.rules));
      setRules(grammar.rules);
      setError(null);
      setShrink(grammar.shrink);
    },
  };
}
