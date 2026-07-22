import type { Question } from '../types/question';

export type FeedbackExpression = {
  phrase: string;
  meaning: string;
};

export type Feedback = {
  yourAnswer: string;
  grammarCorrection: string;
  naturalBusinessEnglish: string;
  consultantVersion: string;
  mainImprovement: string;
  expressions: FeedbackExpression[];
};

export function getPresetFeedback(question: Question, answer: string): Feedback {
  return {
    yourAnswer: answer.trim(),
    grammarCorrection: question.corrected,
    naturalBusinessEnglish: question.natural,
    consultantVersion: question.natural,
    mainImprovement: question.mainImprovement,
    expressions: [
      {
        phrase: question.expression,
        meaning: question.meaning
      }
    ]
  };
}

type ApiFeedbackResponse = {
  grammarCorrection: string;
  naturalBusinessEnglish: string;
  consultantVersion: string;
  mainImprovement: string;
  expressions: FeedbackExpression[];
  source?: 'gemini';
  model?: string;
};

export function getFeedbackMode() {
  return import.meta.env.VITE_FEEDBACK_MODE === 'mock' ? 'mock' : 'api';
}

export async function requestApiFeedback(question: Question, answer: string): Promise<Feedback> {
  const response = await fetch('/api/feedback', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      question: question.question,
      answer: answer.trim(),
      module: question.module
    })
  });

  const payload = (await response.json().catch(() => null)) as ApiFeedbackResponse | { error?: string } | null;

  if (!response.ok) {
    throw new Error(payload && 'error' in payload && payload.error ? payload.error : 'Unable to get feedback.');
  }

  if (!payload || !('grammarCorrection' in payload)) {
    throw new Error('The feedback response was invalid.');
  }

  return {
    yourAnswer: answer.trim(),
    grammarCorrection: payload.grammarCorrection,
    naturalBusinessEnglish: payload.naturalBusinessEnglish,
    consultantVersion: payload.consultantVersion,
    mainImprovement: payload.mainImprovement,
    expressions: payload.expressions
  };
}

export async function getFeedback(question: Question, answer: string): Promise<Feedback> {
  if (getFeedbackMode() === 'api') {
    return requestApiFeedback(question, answer);
  }

  return getPresetFeedback(question, answer);
}
