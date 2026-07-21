import type { Question } from '../types/question';

export type Feedback = {
  yourAnswer: string;
  corrected: string;
  natural: string;
  mainImprovement: string;
  expression: string;
  meaning: string;
};

export function getPresetFeedback(question: Question, answer: string): Feedback {
  return {
    yourAnswer: answer.trim(),
    corrected: question.corrected,
    natural: question.natural,
    mainImprovement: question.mainImprovement,
    expression: question.expression,
    meaning: question.meaning
  };
}
