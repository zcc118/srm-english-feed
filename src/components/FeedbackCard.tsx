import type { Feedback } from '../services/feedbackService';

type FeedbackCardProps = {
  feedback: Feedback;
};

export function FeedbackCard({ feedback }: FeedbackCardProps) {
  return (
    <section className="feedback-panel" aria-label="Feedback">
      <div className="feedback-block">
        <h2>Your Answer</h2>
        <p>{feedback.yourAnswer}</p>
      </div>
      <div className="feedback-block">
        <h2>Corrected Version</h2>
        <p>{feedback.corrected}</p>
      </div>
      <div className="feedback-block featured">
        <h2>Natural Business Version</h2>
        <p>{feedback.natural}</p>
      </div>
      <div className="feedback-block">
        <h2>Main Improvement</h2>
        <p>{feedback.mainImprovement}</p>
      </div>
      <div className="feedback-block expression">
        <h2>Useful Expression</h2>
        {feedback.expressions.map((expression) => (
          <div className="expression-row" key={expression.phrase}>
            <p>{expression.phrase}</p>
            <span>{expression.meaning}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
