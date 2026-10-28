import React, { useEffect, useState, useRef } from 'react';
import {
  HelpCircle,
  Clock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Send,
  Flag,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { Quiz, ClientQuestion } from '../types/client.ts';
import { useToast } from '../context/ToastContext.tsx';

interface QuizTakePageProps {
  quizId: string;
  onNavigate: (view: string, param?: string) => void;
}

export const QuizTakePage: React.FC<QuizTakePageProps> = ({ quizId, onNavigate }) => {
  const { showToast } = useToast();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [questions, setQuestions] = useState<ClientQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeSpentSeconds, setTimeSpentSeconds] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Timer interval
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeSpentSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setIsLoading(true);
    api.getQuizForTaking(quizId)
      .then((data) => {
        setQuiz(data.quiz || null);
        setNoteTitle(data.noteTitle || 'Practice Quiz');
        setSubject(data.subject || '');
        setQuestions(Array.isArray(data?.questions) ? data.questions : []);
      })
      .catch((err) => {
        console.error('Failed to load quiz:', err);
        showToast('Unable to start quiz.', 'error');
        setQuestions([]);
      })
      .finally(() => setIsLoading(false));
  }, [quizId]);

  const selectOption = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    const answeredCount = Object.keys(answers).length;
    const unansweredCount = questions.length - answeredCount;

    if (unansweredCount > 0) {
      const confirmSubmit = window.confirm(
        `You have ${unansweredCount} unanswered questions remaining. Are you sure you want to submit?`
      );
      if (!confirmSubmit) return;
    }

    setIsSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptionIndex]) => ({
        questionId,
        selectedOptionIndex,
      }));

      const res = await api.submitQuiz({
        quizId,
        timeSpentSeconds,
        answers: formattedAnswers,
      });

      showToast(`Quiz completed! You scored ${res.attempt.scorePercentage}%.`, 'success');
      onNavigate('quiz-result', res.attempt.id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Submission failed';
      showToast(msg, 'error');
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-xs text-slate-400">
        Preparing examination session...
      </div>
    );
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Quiz Unavailable</h2>
        <p className="text-xs text-slate-500">
          This quiz has no questions or was removed.
        </p>
        <button
          onClick={() => onNavigate('dashboard')}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);
  const minutes = Math.floor(timeSpentSeconds / 60);
  const seconds = timeSpentSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Quiz Top Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase tracking-wider">
            {subject} • {quiz.difficulty} Difficulty
          </span>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 mt-1 truncate max-w-sm sm:max-w-md">
            {quiz.title}
          </h1>
        </div>

        {/* Live Timer */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs font-bold text-slate-700 shrink-0">
          <Clock className="w-4 h-4 text-indigo-600" />
          <span>{formattedTime}</span>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <span>{progressPercent}% Complete</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div>
          {currentQ.topicTag && (
            <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
              Topic: {currentQ.topicTag}
            </span>
          )}
          <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-2 leading-relaxed">
            {currentQ.questionText}
          </h2>
        </div>

        {/* 4 Options Grid */}
        <div className="space-y-3">
          {currentQ.options.map((optionText, optIdx) => {
            const isSelected = answers[currentQ.id] === optIdx;
            return (
              <div
                key={optIdx}
                onClick={() => selectOption(currentQ.id, optIdx)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center gap-3.5 ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/60 shadow-xs ring-2 ring-indigo-600/20'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white border border-slate-300 text-slate-700'
                  }`}
                >
                  {optionLabels[optIdx]}
                </div>
                <span className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed">
                  {optionText}
                </span>
              </div>
            );
          })}
        </div>

        {/* Navigation & Submission Controls */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            Previous
          </button>

          <div className="flex items-center gap-2">
            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/30 flex items-center gap-2 transition-all hover:scale-102 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? 'Scoring on Server...' : 'Submit Final Answers'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Quick Question Palette */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
          Question Navigator
        </p>
        <div className="flex flex-wrap gap-2">
          {questions.map((q, idx) => {
            const isAnswered = answers[q.id] !== undefined;
            const isCurrent = currentIndex === idx;
            return (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                  isCurrent
                    ? 'ring-2 ring-indigo-600 bg-indigo-600 text-white shadow-2xs'
                    : isAnswered
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
