import React from 'react';
import {
  GraduationCap,
  Sparkles,
  BookOpen,
  HelpCircle,
  BarChart3,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  FileText,
  Zap,
  Target,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

interface LandingPageProps {
  onNavigate: (view: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { loginDemoStudent, loginDemoAdmin } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28">
        {/* Subtle decorative background gradient */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-indigo-100/60 via-violet-50/40 to-transparent blur-3xl pointer-events-none -z-10" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/70 text-indigo-700 text-xs font-bold tracking-wide uppercase shadow-2xs mb-6">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            Grounded AI Study Companion for College Examinations
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15] max-w-4xl mx-auto">
            Turn Heavy Lecture Notes into{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-700 bg-clip-text text-transparent">
              Exam-Ready Summaries &amp; Quizzes
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Upload course PDFs or paste lecture slides. StudyMate AI extracts key formulas, generates structured exam summaries, and builds personalized practice tests grounded strictly in your syllabus.
          </p>

          {/* CTA Group */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-md mx-auto">
            <button
              onClick={() => onNavigate('register')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all hover:scale-102"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={loginDemoStudent}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-indigo-700 font-bold text-sm border border-indigo-200/80 shadow-xs flex items-center justify-center gap-2 transition-all"
            >
              <Sparkles className="w-4 h-4 text-indigo-600" />
              1-Click Student Demo
            </button>
          </div>

          {/* Secondary Fast Demo Link */}
          <div className="mt-4 text-xs text-slate-500 flex items-center justify-center gap-2">
            <span>Evaluating as Faculty?</span>
            <button
              onClick={loginDemoAdmin}
              className="text-indigo-600 hover:text-indigo-700 font-semibold underline underline-offset-2"
            >
              Log in as Faculty Reviewer (Admin)
            </button>
          </div>

          {/* Trust Highlights */}
          <div className="mt-12 pt-8 border-t border-slate-200/80 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white/70 border border-slate-200/60 shadow-2xs">
              <ShieldCheck className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-900">100% Grounded</p>
                <p className="text-[11px] text-slate-500">Zero hallucinations — tests only what you upload</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white/70 border border-slate-200/60 shadow-2xs">
              <Zap className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-900">Instant Revision</p>
                <p className="text-[11px] text-slate-500">Short, medium, &amp; in-depth summary modes</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white/70 border border-slate-200/60 shadow-2xs">
              <Target className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-900">Anti-Cheat Scoring</p>
                <p className="text-[11px] text-slate-500">Server-calculated scores with detailed explanations</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-white/70 border border-slate-200/60 shadow-2xs">
              <BarChart3 className="w-5 h-5 text-violet-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-900">Score Analytics</p>
                <p className="text-[11px] text-slate-500">Track quiz progress and performance</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
              Engineered for College Success
            </h2>
            <p className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight">
              Everything You Need for Mid-Terms &amp; Finals
            </p>
            <p className="mt-3 text-slate-600 text-sm">
              StudyMate AI solves the #1 challenge engineering students face: digesting 100+ pages of dense theoretical notes into retainable, testable knowledge.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-5 font-bold">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                1. Smart Document Ingestion
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                Upload course PDFs up to 10MB or paste raw notes directly. Features automated text extraction with built-in scanned image detection.
              </p>
              <ul className="space-y-2 text-xs font-medium text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  PDF &amp; text input support
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Organized by subject &amp; course tag
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Zero content loss or distortion
                </li>
              </ul>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center mb-5 font-bold">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                2. Academic Summarization
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                Powered by Gemini 3.8 Flash with structured JSON schemas. Generates key concepts, definition glossaries, mathematical formulas, and quick revision cards.
              </p>
              <ul className="space-y-2 text-xs font-medium text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Short, Medium, &amp; Detailed modes
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  High-probability exam takeaways
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Persistent storage — never regenerate twice
                </li>
              </ul>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200/80 shadow-2xs hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-5 font-bold">
                <HelpCircle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                3. Grounded Quiz Evaluation
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-4">
                Test yourself with 4-option MCQs calibrated to Easy, Medium, or Hard difficulty. Answers and explanations are validated and calculated securely on the server.
              </p>
              <ul className="space-y-2 text-xs font-medium text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Anti-cheat server scoring
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Full step-by-step explanations
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  History &amp; attempt tracking
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demonstration Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/60">
                  Sample Quiz Question
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1">
                  Operating Systems — CPU Scheduling &amp; Deadlocks
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">
                <Clock className="w-3.5 h-3.5" /> Medium Difficulty
              </span>
            </div>

            <div className="mt-6">
              <p className="text-sm sm:text-base font-semibold text-slate-800 leading-relaxed">
                Q. Which CPU scheduling algorithm is provably optimal for minimizing average waiting time in a ready queue?
              </p>

              <div className="mt-4 space-y-2.5">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm flex items-center justify-between">
                  <span>A) First-Come, First-Served (FCFS)</span>
                  <span className="text-xs text-slate-400 font-mono">Option 1</span>
                </div>
                <div className="p-3.5 rounded-xl border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold text-sm flex items-center justify-between">
                  <span>B) Shortest-Job-First (SJF)</span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    Correct Choice
                  </span>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm flex items-center justify-between">
                  <span>C) Round Robin (RR) with 10ms Quantum</span>
                  <span className="text-xs text-slate-400 font-mono">Option 3</span>
                </div>
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 text-sm flex items-center justify-between">
                  <span>D) Priority Scheduling without Aging</span>
                  <span className="text-xs text-slate-400 font-mono">Option 4</span>
                </div>
              </div>

              <div className="mt-5 p-4 rounded-xl bg-indigo-50/70 border border-indigo-100 text-xs text-indigo-950 leading-relaxed">
                <p className="font-bold text-indigo-900 flex items-center gap-1.5 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Grounded Academic Explanation:
                </p>
                Shortest-Job-First (SJF) is mathematically optimal because placing shorter CPU bursts ahead of longer ones minimizes the waiting delay experienced by all subsequent processes in the queue.
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Ready to explore the complete interactive experience?
              </p>
              <button
                onClick={loginDemoStudent}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-all"
              >
                Launch Demo Dashboard
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
