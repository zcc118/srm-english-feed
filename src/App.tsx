import { useEffect, useMemo, useState } from 'react';
import { AnswerInput } from './components/AnswerInput';
import { FeedbackCard } from './components/FeedbackCard';
import { QuestionCard } from './components/QuestionCard';
import { getPresetFeedback, type Feedback } from './services/feedbackService';
import type { Question } from './types/question';

const CURRENT_QUESTION_KEY = 'srm-english-feed-current-question';
const ANSWER_KEY_PREFIX = 'srm-english-feed-answer-';

function getStoredIndex(questionCount: number) {
  const stored = Number(window.localStorage.getItem(CURRENT_QUESTION_KEY));
  if (!Number.isInteger(stored) || stored < 0 || stored >= questionCount) {
    return 0;
  }
  return stored;
}

export default function App() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [error, setError] = useState('');

  const currentQuestion = questions[currentIndex];
  const answerKey = useMemo(
    () => (currentQuestion ? `${ANSWER_KEY_PREFIX}${currentQuestion.id}` : ''),
    [currentQuestion]
  );

  useEffect(() => {
    fetch('/questions.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Questions could not be loaded.');
        }
        return response.json() as Promise<Question[]>;
      })
      .then((data) => {
        setQuestions(data);
        setCurrentIndex(getStoredIndex(data.length));
      })
      .catch(() => setError('Unable to load practice questions.'));
  }, []);

  useEffect(() => {
    if (!currentQuestion) {
      return;
    }

    window.localStorage.setItem(CURRENT_QUESTION_KEY, String(currentIndex));
    setAnswer(window.localStorage.getItem(answerKey) ?? '');
    setFeedback(null);
  }, [answerKey, currentIndex, currentQuestion]);

  useEffect(() => {
    if (answerKey) {
      window.localStorage.setItem(answerKey, answer);
    }
  }, [answer, answerKey]);

  function handleFeedback() {
    if (!currentQuestion || !answer.trim()) {
      return;
    }

    setFeedback(getPresetFeedback(currentQuestion, answer));
  }

  function handleNextQuestion() {
    if (!questions.length) {
      return;
    }

    setCurrentIndex((index) => (index + 1) % questions.length);
  }

  if (error) {
    return (
      <main className="app-shell">
        <section className="empty-state">{error}</section>
      </main>
    );
  }

  if (!currentQuestion) {
    return (
      <main className="app-shell">
        <section className="empty-state">Loading...</section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <QuestionCard question={currentQuestion} current={currentIndex + 1} total={questions.length} />
      <AnswerInput value={answer} onChange={setAnswer} onSubmit={handleFeedback} />
      {feedback ? <FeedbackCard feedback={feedback} /> : null}
      <button className="next-button" type="button" onClick={handleNextQuestion}>
        Next Question
      </button>
    </main>
  );
}
