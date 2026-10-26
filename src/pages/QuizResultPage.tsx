import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  BookOpen,
  BarChart3,
  AlertCircle,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { QuizAttempt } from '../types/client.ts';

interface QuizResultPageProps {
  attemptId: string;
  onNavigate: (view: string, param?: string) => void;
}

export const QuizResultPage: React.FC<QuizResultPageProps> = ({ attemptId, onNavigate }) => {
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api.getQuizAttemptDetails(attemptId)
      .then((data) => {
        setAttempt(data);
        if (data.scorePercentage >= 70) {
          // Trigger celebratory confetti
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      })
      .catch((err) => console.error('Error loading attempt results:', err))
      .finally(() => setIsLoading(false));
  }, [attemptId]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-xs text-slate-400">
        Loading test evaluation and explanations...
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Result Not Found</h2>
        <p className="text-xs text-slate-500">
          We could not locate this examination attempt record.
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

  const minutes = Math.floor(attempt.timeSpentSeconds / 60);
  const seconds = attempt.timeSpentSeconds % 60;
  const timeFormatted = `${minutes}m ${seconds}s`;

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold uppercase tracking-wider">
          <Award className="w-4 h-4 text-indigo-600" /> Assessment Report
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          {attempt.quizTitle}
        </h1>
        <p className="text-xs text-slate-500">
          Subject: <span className="font-bold text-slate-700">{attempt.subject}</span> • Difficulty: {attempt.difficulty}
        </p>

        {/* Score Circle & Metrics */}
        <div className="py-4 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12">
          {/* Main Score Badge */}
          <div className="flex flex-col items-center">
            <div
              className={`w-28 h-28 rounded-3xl flex flex-col items-center justify-center border-4 shadow-md ${
                attempt.scorePercentage >= 80
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                  : attempt.scorePercentage >= 60
                  ? 'border-amber-500 bg-amber-50 text-amber-900'
                  : 'border-rose-500 bg-rose-50 text-rose-900'
              }`}
            >
              <span className="text-3xl font-black">{Math.round(attempt.scorePercentage)}%</span>
              <span className="text-[10px] uppercase font-bold tracking-wider mt-0.5 opacity-80">
                Final Score
              </span>
            </div>
          </div>

          {/* Stat Breakdown Grid */}
          <div className="grid grid-cols-3 gap-4 text-left">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Correct</span>
              <p className="text-xl font-black text-emerald-600 mt-0.5">
                {attempt.correctAnswers} / {attempt.totalQuestions}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Incorrect</span>
              <p className="text-xl font-black text-rose-600 mt-0.5">
                {attempt.totalQuestions - attempt.correctAnswers}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Time Spent</span>
              <p className="text-xl font-black text-slate-900 mt-0.5 font-mono">
                {timeFormatted}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Action Navigation */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => onNavigate('quiz-take', attempt.quizId)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retake Quiz
          </button>

          <button
            onClick={() => onNavigate('analytics')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5" /> View Analytics
          </button>

          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
          >
            Dashboard
          </button>
        </div>
      </div>

      {/* Question-by-Question Deep Review */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-indigo-600" />
          Detailed Question Explanations &amp; Review
        </h2>

        {attempt.answers?.map((ans, idx) => (
          <div
            key={ans.id}
            className={`p-6 rounded-3xl border bg-white shadow-xs space-y-4 transition-all ${
              ans.isCorrect ? 'border-emerald-200/80' : 'border-rose-200/80'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Question {idx + 1} • {ans.topicTag || attempt.subject}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                  {ans.questionText}
                </h3>
              </div>

              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                  ans.isCorrect
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {ans.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Correct
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5 text-rose-600" /> Incorrect
                  </>
                )}
              </span>
            </div>

            {/* Options List */}
            <div className="space-y-2">
              {ans.options.map((optText, optIdx) => {
                const isUserChoice = ans.selectedOptionIndex === optIdx;
                const isCorrectChoice = ans.correctOptionIndex === optIdx;

                let optionStyle = 'border-slate-200 bg-slate-50/50 text-slate-700';
                if (isCorrectChoice) {
                  optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold ring-1 ring-emerald-500/30';
                } else if (isUserChoice && !ans.isCorrect) {
                  optionStyle = 'border-rose-500 bg-rose-50 text-rose-950 font-semibold ring-1 ring-rose-500/30';
                }

                return (
                  <div
                    key={optIdx}
                    className={`p-3 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-3 ${optionStyle}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-white/80 border border-slate-200 flex items-center justify-center font-bold text-xs shrink-0">
                        {optionLabels[optIdx]}
                      </span>
                      <span>{optText}</span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 text-xs font-bold">
                      {isUserChoice && !isCorrectChoice && (
                        <span className="text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                          Your Choice (Incorrect)
                        </span>
                      )}
                      {isCorrectChoice && (
                        <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                          Correct Answer
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Academic Explanation */}
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 space-y-1">
              <p className="font-bold text-indigo-900 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Academic Justification:
              </p>
              <p className="text-indigo-900/90 leading-relaxed">{ans.explanation}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
