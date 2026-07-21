type AnswerInputProps = {
  value: string;
  isSubmitting: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function AnswerInput({ value, isSubmitting, onChange, onSubmit }: AnswerInputProps) {
  return (
    <section className="answer-panel" aria-label="Answer">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Type your answer in English..."
        rows={6}
        spellCheck
        disabled={isSubmitting}
      />
      <button className="primary-button" type="button" onClick={onSubmit} disabled={isSubmitting || !value.trim()}>
        {isSubmitting ? 'Getting Feedback...' : 'Get Feedback'}
      </button>
    </section>
  );
}
