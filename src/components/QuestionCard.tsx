import type { Question } from '../types/question';

type QuestionCardProps = {
  question: Question;
  current: number;
  total: number;
};

export function QuestionCard({ question, current, total }: QuestionCardProps) {
  return (
    <section className="question-card" aria-labelledby="question-title">
      <div className="question-meta">
        <span>{question.module}</span>
        <span>
          {current} / {total}
        </span>
      </div>
      <p className="prompt-label">{question.promptLabel}</p>
      <h1 id="question-title">{question.question}</h1>
    </section>
  );
}
