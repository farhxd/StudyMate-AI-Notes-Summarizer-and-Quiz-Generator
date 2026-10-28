import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  HelpCircle,
  Award,
  Clock,
  Upload,
  ArrowRight,
  Sparkles,
  FileText,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { api } from '../api/client.ts';
import { DashboardAnalytics } from '../types/client.ts';

interface DashboardPageProps {
  onNavigate: (view: string, param?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    api.getDashboardAnalytics()
      .then((data) => setAnalytics(data))
      .catch((err) => console.error('Error fetching analytics:', err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome & Quick Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Welcome back, {user?.fullName}!
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
              {user?.role === 'ADMIN' ? 'Faculty Admin' : 'B.Tech CSE'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Track your semester preparation, generate grounded quizzes, and master weak topics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('upload')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-sm shadow-indigo-600/30 transition-all hover:scale-102"
          >
            <Upload className="w-4 h-4" />
            Upload New Note
          </button>
          <button
            onClick={() => onNavigate('notes')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Browse Library
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Notes */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Notes Saved
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">
            {isLoading ? '...' : analytics?.totalNotes ?? 0}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Available for summarization</p>
        </div>

        {/* Quizzes Taken */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Quizzes Taken
            </span>
            <div className="w-8 h-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
              <HelpCircle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">
            {isLoading ? '...' : analytics?.totalQuizzesTaken ?? 0}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Completed self-assessments</p>
        </div>

        {/* Average Score */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Average Score
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <p className="text-3xl font-black text-slate-900">
              {isLoading ? '...' : analytics?.averageScorePercentage ?? 0}%
            </p>
            {analytics && analytics.averageScorePercentage >= 75 && (
              <span className="text-xs text-emerald-600 font-bold">Good Standing</span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all quiz attempts</p>
        </div>

        {/* Study Time */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Active Practice
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-black text-slate-900">
            {isLoading ? '...' : analytics?.studyTimeMinutes ?? 0}
            <span className="text-sm font-semibold text-slate-500 ml-1">min</span>
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Time spent taking quizzes</p>
        </div>
      </div>

      {/* Main Content 2-Column Split: Recent Notes & Recent Quiz Attempts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Notes */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">Recent Notes</h2>
            </div>
            <button
              onClick={() => onNavigate('notes')}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1"
            >
              View All ({analytics?.totalNotes ?? 0}) <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <p className="text-xs text-slate-400 py-6 text-center">Loading your notes...</p>
          ) : (analytics?.recentNotes?.length ?? 0) === 0 ? (
            <div className="py-8 text-center space-y-3">
              <FileText className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-medium">You haven't uploaded any notes yet.</p>
              <button
                onClick={() => onNavigate('upload')}
                className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-colors"
              >
                Upload First Note
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {(analytics?.recentNotes || []).map((note) => (
                <div
                  key={note.id}
                  onClick={() => onNavigate('note-detail', note.id)}
                  className="p-3.5 rounded-xl border border-slate-100 hover:border-indigo-200 bg-slate-50/50 hover:bg-indigo-50/30 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-xs font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                      {note.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-600">{note.subject}</span>
                      <span>•</span>
                      <span>{note.wordCount} words</span>
                      <span>•</span>
                      <span className="capitalize">{note.fileType}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {note.processingStatus === 'READY' ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/60 flex items-center gap-1">
                        <CheckCircle2 className="w-2.5 h-2.5" /> Ready
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200/60">
                        Pending
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Quiz Attempts */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">Recent Quiz Results</h2>
            </div>
            <button
              onClick={() => onNavigate('analytics')}
              className="text-xs text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1"
            >
              Analytics <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {isLoading ? (
            <p className="text-xs text-slate-400 py-6 text-center">Loading attempts...</p>
          ) : (analytics?.recentAttempts?.length ?? 0) === 0 ? (
            <div className="py-8 text-center space-y-3">
              <HelpCircle className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-medium">No quizzes taken yet.</p>
              <button
                onClick={() => onNavigate('notes')}
                className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition-colors"
              >
                Choose a Note to Test
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {(analytics?.recentAttempts || []).map((att) => (
                <div
                  key={att.id}
                  onClick={() => onNavigate('quiz-result', att.id)}
                  className="p-3.5 rounded-xl border border-slate-100 hover:border-indigo-200 bg-slate-50/50 hover:bg-indigo-50/30 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-xs font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                      {att.quizTitle}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                      <span className="font-semibold text-slate-600">{att.subject}</span>
                      <span>•</span>
                      <span>{att.correctAnswers}/{att.totalQuestions} correct</span>
                      <span>•</span>
                      <span>{att.timeSpentSeconds}s</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`text-xs font-black px-2.5 py-1 rounded-lg border ${
                        att.scorePercentage >= 80
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : att.scorePercentage >= 60
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {Math.round(att.scorePercentage)}%
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
