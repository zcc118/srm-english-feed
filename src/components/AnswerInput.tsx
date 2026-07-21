type AnswerInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function AnswerInput({ value, onChange, onSubmit }: AnswerInputProps) {
  return (
    <section className="answer-panel" aria-label="Answer">
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Type your answer in English..."
        rows={6}
        spellCheck
      />
      <button className="primary-button" type="button" onClick={onSubmit}>
        Get Feedback
      </button>
    </section>
  );
}
