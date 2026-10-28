import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Plus,
  Trash2,
  FileText,
  Sparkles,
  HelpCircle,
  Clock,
  ArrowRight,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { Note } from '../types/client.ts';
import { useToast } from '../context/ToastContext.tsx';

interface NotesLibraryPageProps {
  onNavigate: (view: string, param?: string) => void;
}

export const NotesLibraryPage: React.FC<NotesLibraryPageProps> = ({ onNavigate }) => {
  const { showToast } = useToast();
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchNotes = () => {
    setIsLoading(true);
    api.getNotes({ search, subject: selectedSubject })
      .then((res) => setNotes(Array.isArray(res?.notes) ? res.notes : []))
      .catch((err) => {
        console.error('Error fetching notes:', err);
        showToast('Failed to load notes library.', 'error');
        setNotes([]);
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotes();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, selectedSubject]);

  const handleDelete = async (noteId: string, noteTitle: string) => {
    if (!window.confirm(`Are you sure you want to delete "${noteTitle}"? This will also remove any generated summaries and quizzes associated with it.`)) {
      return;
    }

    setDeletingId(noteId);
    try {
      await api.deleteNote(noteId);
      showToast(`Deleted note "${noteTitle}".`, 'info');
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Delete failed';
      showToast(msg, 'error');
    } finally {
      setDeletingId(null);
    }
  };

  // Distinct list of subjects for filter
  const subjects = ['ALL', ...Array.from(new Set(notes.map((n) => n.subject).filter(Boolean)))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Notes Library
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your uploaded course materials, review previous summaries, and trigger quizzes.
          </p>
        </div>

        <button
          onClick={() => onNavigate('upload')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm shadow-sm shadow-indigo-600/30 transition-all hover:scale-102 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Notes
        </button>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes by title, topic, or keyword..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-hidden focus:border-indigo-600 focus:bg-white text-slate-900 transition-colors"
          />
        </div>

        {/* Subject Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 focus:outline-hidden focus:border-indigo-600 focus:bg-white transition-colors"
          >
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub === 'ALL' ? 'All Subjects' : sub}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Notes Grid */}
      {isLoading ? (
        <div className="py-16 text-center text-xs text-slate-400">
          Loading your notes library...
        </div>
      ) : notes.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
          <div>
            <h3 className="text-base font-bold text-slate-800">No notes found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              {search || selectedSubject !== 'ALL'
                ? 'Try adjusting your search query or subject filter.'
                : 'Upload your first lecture slides or paste text notes to begin.'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('upload')}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-colors"
          >
            Upload Notes Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.map((note) => (
            <div
              key={note.id}
              className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-indigo-200 transition-all flex flex-col justify-between overflow-hidden group"
            >
              <div className="p-6">
                {/* Subject & Type Badge */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60 uppercase tracking-wider">
                    {note.subject}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 uppercase">
                    {note.fileType}
                  </span>
                </div>

                {/* Title */}
                <h3
                  onClick={() => onNavigate('note-detail', note.id)}
                  className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer line-clamp-2"
                >
                  {note.title}
                </h3>

                {/* Snippet */}
                <p className="mt-2 text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  {note.rawText || note.statusMessage || 'No preview available.'}
                </p>

                {/* Status Warning if failed */}
                {note.processingStatus === 'FAILED' && (
                  <div className="mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-[11px] flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                    <span>{note.statusMessage}</span>
                  </div>
                )}
              </div>

              {/* Card Footer Actions */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="text-[11px] text-slate-400 font-medium">
                  {note.wordCount} words
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onNavigate('note-detail', note.id)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-2xs"
                  >
                    Open <ArrowRight className="w-3 h-3" />
                  </button>

                  <button
                    onClick={() => handleDelete(note.id, note.title)}
                    disabled={deletingId === note.id}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
