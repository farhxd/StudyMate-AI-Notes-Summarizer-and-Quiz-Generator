import React, { useEffect, useState } from 'react';
import {
  HelpCircle,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Zap,
  Target,
  Flame,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { Note, QuizDifficulty } from '../types/client.ts';
import { useToast } from '../context/ToastContext.tsx';

interface QuizConfigPageProps {
  noteId: string;
  onNavigate: (view: string, param?: string) => void;
}

export const QuizConfigPage: React.FC<QuizConfigPageProps> = ({ noteId, onNavigate }) => {
  const { showToast } = useToast();
  const [note, setNote] = useState<Note | null>(null);
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('MEDIUM');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    api.getNoteById(noteId)
      .then((data) => setNote(data.note))
      .catch((err) => {
        console.error('Error fetching note for quiz config:', err);
        setErrorMessage('Failed to load note.');
      });
  }, [noteId]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note) return;

    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const res = await api.generateQuiz(note.id, difficulty, questionCount);
      showToast('Practice quiz generated successfully!', 'success');
      onNavigate('quiz-take', res.quiz.id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Quiz generation failed';
      setErrorMessage(msg);
      showToast(msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const difficultyOptions = [
    {
      id: 'EASY' as QuizDifficulty,
      title: 'Easy',
      desc: 'Direct recall of definitions, terminology, and core facts directly in the notes.',
      icon: Target,
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    },
    {
      id: 'MEDIUM' as QuizDifficulty,
      title: 'Medium',
      desc: 'Conceptual understanding, algorithm trade-offs, and formula applications.',
      icon: Zap,
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    },
    {
      id: 'HARD' as QuizDifficulty,
      title: 'Hard',
      desc: 'Complex edge cases, multi-step execution tracing, and critical evaluation.',
      icon: Flame,
      color: 'text-rose-700 bg-rose-50 border-rose-200',
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        onClick={() => onNavigate('note-detail', noteId)}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Note Details
      </button>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 uppercase tracking-wider">
              AI Quiz Generator
            </span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Configure Practice Quiz
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Grounded strictly in: <span className="font-bold text-slate-700">{note?.title || 'Loading...'}</span>
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleGenerate} className="space-y-6">
          {/* Difficulty Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Select Question Difficulty
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {difficultyOptions.map((opt) => {
                const Icon = opt.icon;
                const isSelected = difficulty === opt.id;
                return (
                  <div
                    key={opt.id}
                    onClick={() => setDifficulty(opt.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? `border-indigo-600 bg-indigo-50/50 shadow-xs ring-2 ring-indigo-600/20`
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-slate-900">{opt.title}</span>
                      <Icon className="w-4 h-4 text-slate-400" />
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{opt.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Question Count Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              Number of Questions
            </label>
            <div className="flex items-center gap-3">
              {[5, 10, 15].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setQuestionCount(count)}
                  className={`flex-1 py-3 rounded-2xl text-xs font-bold border transition-all ${
                    questionCount === count
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {count} Questions
                </button>
              ))}
            </div>
          </div>

          {/* Anti-Cheat & Grounding Guarantee */}
          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 text-xs text-indigo-950 space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-indigo-900">
              <CheckCircle2 className="w-4 h-4 text-indigo-600" /> Grounded Academic Examination Rules:
            </p>
            <p className="text-indigo-800 text-[11px] leading-relaxed">
              Every question will feature 4 distinct options. Answers and explanations are validated and stored on the server—they will be revealed only after you submit your test.
            </p>
          </div>

          {/* Submit */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('note-detail', noteId)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isGenerating}
              className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-violet-600/30 flex items-center gap-2 transition-all disabled:opacity-50 hover:scale-102"
            >
              {isGenerating ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  Generating Grounded Quiz with Gemini...
                </>
              ) : (
                <>
                  Generate &amp; Start Quiz
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
