import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Sparkles,
  HelpCircle,
  FileText,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  ArrowLeft,
  Trash2,
  AlertCircle,
  Share2,
  Zap,
  ListOrdered,
  Layers,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { Note, Summary, Quiz, SummaryMode } from '../types/client.ts';
import { useToast } from '../context/ToastContext.tsx';
import { MarkdownRenderer } from '../components/MarkdownRenderer.tsx';

interface NoteDetailPageProps {
  noteId: string;
  onNavigate: (view: string, param?: string) => void;
}

export const NoteDetailPage: React.FC<NoteDetailPageProps> = ({ noteId, onNavigate }) => {
  const { showToast } = useToast();
  const [note, setNote] = useState<Note | null>(null);
  const [summaries, setSummaries] = useState<Summary[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [activeTab, setActiveTab] = useState<'summary' | 'quizzes' | 'raw'>('summary');
  const [selectedSummaryIndex, setSelectedSummaryIndex] = useState(0);
  const [summaryMode, setSummaryMode] = useState<SummaryMode>('MEDIUM');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [rawViewMode, setRawViewMode] = useState<'preview' | 'source'>('preview');

  useEffect(() => {
    setIsLoading(true);
    api.getNoteById(noteId)
      .then((data) => {
        setNote(data.note || null);
        const loadedSummaries = Array.isArray(data.summaries) ? data.summaries : [];
        const loadedQuizzes = Array.isArray(data.quizzes) ? data.quizzes : [];
        setSummaries(loadedSummaries);
        setQuizzes(loadedQuizzes);
        if (loadedSummaries.length === 0) {
          // If no summary exists yet, default to summary tab so user can generate
          setActiveTab('summary');
        }
      })
      .catch((err) => {
        console.error('Failed to load note:', err);
        showToast('Could not load note details.', 'error');
      })
      .finally(() => setIsLoading(false));
  }, [noteId]);

  const handleGenerateSummary = async () => {
    if (!note) return;
    setIsGeneratingSummary(true);
    try {
      const res = await api.generateSummary(note.id, summaryMode);
      setSummaries((prev) => [res.summary, ...prev]);
      setSelectedSummaryIndex(0);
      showToast('AI academic summary generated successfully!', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Summarization failed';
      showToast(msg, 'error');
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  const currentSummary = summaries[selectedSummaryIndex] || null;

  const copySummaryText = () => {
    if (!currentSummary) return;
    const textToCopy = `EXECUTIVE SUMMARY:
${currentSummary.executiveSummary}

KEY CONCEPTS:
${currentSummary.keyConcepts.map((c) => `• ${c.title}: ${c.description}`).join('\n')}

IMPORTANT DEFINITIONS:
${currentSummary.importantDefinitions.map((d) => `• ${d.term}: ${d.definition}`).join('\n')}

FORMULAS & TERMS:
${currentSummary.formulasAndTerms.map((f) => `• ${f.name} [${f.formulaOrSyntax}]: ${f.explanation}`).join('\n')}

EXAM TAKEAWAYS:
${currentSummary.examTakeaways.map((t) => `• ${t}`).join('\n')}

QUICK REVISION:
${currentSummary.quickRevision}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    showToast('Summary copied to clipboard!', 'info');
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-slate-400">
        Loading study material...
      </div>
    );
  }

  if (!note) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-800">Note Not Found</h2>
        <p className="text-xs text-slate-500">
          The requested note does not exist or you do not have permission to access it.
        </p>
        <button
          onClick={() => onNavigate('notes')}
          className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl"
        >
          Return to Notes Library
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => onNavigate('notes')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Notes Library
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('quiz-config', note.id)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-sm shadow-violet-600/30 transition-all hover:scale-102"
          >
            <HelpCircle className="w-4 h-4" />
            Generate Quiz
          </button>
        </div>
      </div>

      {/* Note Header Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase tracking-wider">
            {note.subject}
          </span>
          <span className="text-xs font-mono text-slate-400 uppercase">
            {note.fileType}
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          {note.title}
        </h1>

        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500 flex-wrap">
          <span>{note.wordCount} words</span>
          <span>•</span>
          <span>Added {new Date(note.createdAt).toLocaleDateString()}</span>
          {note.fileName && (
            <>
              <span>•</span>
              <span className="font-mono text-slate-400 truncate max-w-xs">{note.fileName}</span>
            </>
          )}
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('summary')}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'summary'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          AI Summary ({summaries.length})
        </button>

        <button
          onClick={() => setActiveTab('quizzes')}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'quizzes'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          Practice Quizzes ({quizzes.length})
        </button>

        <button
          onClick={() => setActiveTab('raw')}
          className={`flex items-center gap-2 py-3 px-4 text-xs font-bold border-b-2 transition-all ${
            activeTab === 'raw'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          Extracted Notes
        </button>
      </div>

      {/* TAB 1: AI SUMMARY */}
      {activeTab === 'summary' && (
        <div className="space-y-6">
          {/* Summary Control Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-700">Detail Level:</span>
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {(['SHORT', 'MEDIUM', 'DETAILED'] as SummaryMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setSummaryMode(mode)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        summaryMode === mode
                          ? 'bg-white text-indigo-700 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {mode.charAt(0) + mode.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                {currentSummary && (
                  <button
                    onClick={copySummaryText}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Summary'}
                  </button>
                )}

                <button
                  onClick={handleGenerateSummary}
                  disabled={isGeneratingSummary}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm shadow-indigo-600/30 transition-all disabled:opacity-50 hover:scale-102"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isGeneratingSummary
                    ? 'Analyzing & Synthesizing...'
                    : summaries.length > 0
                    ? `Regenerate (${summaryMode.toLowerCase()})`
                    : `Generate (${summaryMode.toLowerCase()})`}
                </button>
              </div>
            </div>

            {/* Mode Description Banner */}
            <div className="text-[11px] px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-slate-600 flex items-center gap-2">
              <span className="font-bold text-indigo-700">
                {summaryMode === 'SHORT' && '⚡ High-Yield Cramming:'}
                {summaryMode === 'MEDIUM' && '📘 Curriculum Core:'}
                {summaryMode === 'DETAILED' && '🔬 Comprehensive Analytical:'}
              </span>
              <span>
                {summaryMode === 'SHORT' && '~150 words high-yield synopsis, 3 core axioms, formulas, and 60-second exam cramming card.'}
                {summaryMode === 'MEDIUM' && '350–500 words across 3 structured sections, 5 key concepts, definitions, and core formulas.'}
                {summaryMode === 'DETAILED' && '750–1200+ words deep analytical dive: formal proofs, architecture trade-offs, derivations, failure modes, and marking criteria.'}
              </span>
            </div>
          </div>

          {/* If Multiple Summaries Exist: Version History Selector */}
          {summaries.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
              <span className="font-bold text-slate-500 whitespace-nowrap">Versions:</span>
              {summaries.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSummaryIndex(idx)}
                  className={`px-3 py-1 rounded-lg font-bold border transition-colors whitespace-nowrap ${
                    selectedSummaryIndex === idx
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Version {summaries.length - idx} ({s.mode})
                </button>
              ))}
            </div>
          )}

          {/* Summary Content Display */}
          {currentSummary ? (
            <div className="space-y-6">
              {/* Executive Overview */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-indigo-600" />
                      Executive Academic Summary
                    </h3>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        currentSummary.mode === 'DETAILED'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : currentSummary.mode === 'SHORT'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}
                    >
                      {currentSummary.mode || 'MEDIUM'} MODE
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      ~{currentSummary.executiveSummary?.trim().split(/\s+/).length || 0} words
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">
                    Engine: {currentSummary.modelUsed || 'gemini-3.8-flash'}
                  </span>
                </div>
                <div className="pt-2">
                  <MarkdownRenderer content={currentSummary.executiveSummary} />
                </div>
              </div>

              {/* Key Concepts Grid */}
              {currentSummary.keyConcepts?.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-indigo-600" /> Key Concepts &amp; Core Mechanics
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {currentSummary.keyConcepts.map((kc, idx) => (
                      <div
                        key={idx}
                        className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-2"
                      >
                        <p className="text-xs font-bold text-indigo-900">{kc.title}</p>
                        <div className="text-xs text-slate-600 leading-relaxed">
                          <MarkdownRenderer content={kc.description} compact />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Important Definitions Glossary */}
              {currentSummary.importantDefinitions?.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-600" /> Important Definitions &amp; Academic Terms
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {currentSummary.importantDefinitions.map((def, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 space-y-1.5"
                      >
                        <span className="text-xs font-black text-slate-900 font-mono block">
                          {def.term}
                        </span>
                        <div className="text-xs text-slate-600 leading-relaxed">
                          <MarkdownRenderer content={def.definition} compact />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Formulas & Terms */}
              {currentSummary.formulasAndTerms?.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-600" /> Formulas, Syntax &amp; Equations
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentSummary.formulasAndTerms.map((f, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-amber-50/50 border border-amber-200/60 space-y-2"
                      >
                        <p className="text-xs font-bold text-amber-950">{f.name}</p>
                        <div className="p-2.5 rounded-lg bg-white border border-amber-200 overflow-x-auto text-amber-950">
                          <MarkdownRenderer content={f.formulaOrSyntax} compact className="font-mono text-xs font-bold text-amber-900" />
                        </div>
                        <div className="text-xs text-slate-600 leading-relaxed">
                          <MarkdownRenderer content={f.explanation} compact />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* High Probability Exam Takeaways */}
              {currentSummary.examTakeaways?.length > 0 && (
                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" /> High-Probability Exam Takeaways
                  </h3>
                  <ul className="space-y-2.5">
                    {currentSummary.examTakeaways.map((takeaway, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                        <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <div className="flex-1">
                          <MarkdownRenderer content={takeaway} compact />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quick Revision Cramming Card */}
              {currentSummary.quickRevision && (
                <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-900 to-slate-900 text-white shadow-md space-y-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-base font-bold tracking-tight">1-Minute Quick Revision</h3>
                  </div>
                  <div className="text-xs text-indigo-100 leading-relaxed">
                    <MarkdownRenderer
                      content={currentSummary.quickRevision}
                      className="text-indigo-100 [&_p]:text-indigo-100 [&_strong]:text-white [&_u]:text-white [&_em]:text-indigo-200 [&_h1]:text-white [&_h2]:text-white [&_h3]:text-white [&_li]:text-indigo-100"
                      compact
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
              <Sparkles className="w-12 h-12 text-indigo-300 mx-auto" />
              <div>
                <h3 className="text-base font-bold text-slate-800">No Summary Generated Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Click below to synthesize this lecture material into structured exam takeaways and definitions.
                </p>
              </div>
              <button
                onClick={handleGenerateSummary}
                disabled={isGeneratingSummary}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm"
              >
                {isGeneratingSummary ? 'Generating...' : 'Generate First Summary'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: QUIZZES */}
      {activeTab === 'quizzes' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">
              Quizzes Generated for This Note ({quizzes.length})
            </h3>
            <button
              onClick={() => onNavigate('quiz-config', note.id)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
              Create New Quiz
            </button>
          </div>

          {quizzes.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
              <HelpCircle className="w-12 h-12 text-violet-300 mx-auto" />
              <div>
                <h3 className="text-base font-bold text-slate-800">No Quizzes Created Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Test your mastery of this material with an AI-generated multiple-choice test.
                </p>
              </div>
              <button
                onClick={() => onNavigate('quiz-config', note.id)}
                className="px-5 py-2.5 bg-violet-600 text-white rounded-xl text-xs font-bold hover:bg-violet-700 transition-colors shadow-sm"
              >
                Configure &amp; Generate Quiz
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quizzes.map((q) => (
                <div
                  key={q.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 uppercase tracking-wider">
                      {q.difficulty} Difficulty
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-2">{q.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {q.questionCount} Questions • Grounded in Note Content
                    </p>
                  </div>

                  <button
                    onClick={() => onNavigate('quiz-take', q.id)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    Take Quiz
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: EXTRACTED RAW TEXT */}
      {activeTab === 'raw' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Extracted Lecture Notes</h3>
              <p className="text-xs text-slate-500">{note.wordCount} words total</p>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setRawViewMode('preview')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    rawViewMode === 'preview'
                      ? 'bg-white text-indigo-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Markdown View
                </button>
                <button
                  type="button"
                  onClick={() => setRawViewMode('source')}
                  className={`px-3 py-1 rounded-lg font-bold transition-all ${
                    rawViewMode === 'source'
                      ? 'bg-white text-indigo-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Raw Source
                </button>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(note.rawText);
                  showToast('Extracted text copied to clipboard.', 'info');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Text
              </button>
            </div>
          </div>

          {rawViewMode === 'preview' ? (
            <div className="p-6 rounded-2xl bg-slate-50/60 border border-slate-200 max-h-[650px] overflow-y-auto">
              <MarkdownRenderer content={note.rawText || 'No text extracted.'} />
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-800 whitespace-pre-wrap leading-relaxed max-h-[600px] overflow-y-auto">
              {note.rawText || 'No text extracted.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
