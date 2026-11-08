import styles from './styles.module.css';

type Props = {
  label: string;
  value: string;
  /** Shows a box with several lines instead of one line */
  rows?: number;
  /** Message under the field. The field gets a red border while it is set */
  error?: string | null;
  /** Small note under the field */
  hint?: string;
  onChange: (value: string) => void;
};

/**
 * A text box with a label, for one line or several. Spell check is off because the text is code.
 *
 * @param props.label    Name above
 * @param props.value    Current text
 * @param props.rows     Number of lines. Leave out for one line
 * @param props.error    Message when the text is wrong
 * @param props.hint     Note under the field
 * @param props.onChange Called when the text changes
 */
export function TextField({ label, value, rows, error, hint, onChange }: Props) {
  const className = `${styles.text} ${error ? styles.invalid : ''}`;
  return (
    <label className={styles.textField}>
      <span className={styles.label}>{label}</span>
      {rows ? (
        <textarea
          className={className}
          value={value}
          rows={rows}
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          className={className}
          type="text"
          value={value}
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {error ? <span className={styles.error}>{error}</span> : null}
      {hint && !error ? <span className={styles.hint}>{hint}</span> : null}
    </label>
  );
}
