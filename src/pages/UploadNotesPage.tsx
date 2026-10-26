import React, { useState, useRef } from 'react';
import {
  Upload,
  FileText,
  FileUp,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  X,
  File,
} from 'lucide-react';
import { api } from '../api/client.ts';
import { useToast } from '../context/ToastContext.tsx';

interface UploadNotesPageProps {
  onNavigate: (view: string, param?: string) => void;
}

export const UploadNotesPage: React.FC<UploadNotesPageProps> = ({ onNavigate }) => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'pdf' | 'text'>('pdf');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (selectedFile: File) => {
    setErrorMessage(null);
    if (!selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setErrorMessage('Only PDF files are supported for file upload. For other formats, please paste text directly.');
      return;
    }

    const maxSizeBytes = 10 * 1024 * 1024;
    if (selectedFile.size > maxSizeBytes) {
      setErrorMessage('File size exceeds the 10 MB limit. Please select a smaller PDF or compress it.');
      return;
    }

    setFile(selectedFile);
    if (!title) {
      // Auto-populate title from file name
      const cleanName = selectedFile.name.replace(/\.pdf$/i, '').replace(/[_-]/g, ' ');
      setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
  };

  const loadSampleNotes = () => {
    setTitle('Database Transactions & ACID Properties');
    setSubject('Database Management Systems');
    setActiveTab('text');
    setRawText(`Module 4: Transaction Processing, ACID Properties, and Concurrency Control.
A transaction is a single logical unit of work that accesses and possibly modifies the contents of a database.
Transactions access data using two operations: read(X) and write(X).

The ACID Properties:
1. Atomicity: "All or nothing". Either all operations of the transaction are executed safely in the database, or none are. Handled by the Recovery Management component using Write-Ahead Logging (WAL) and rollback procedures.
2. Consistency: Execution of a transaction in isolation preserves the consistency of the database. If the database was consistent before the transaction starts, it remains consistent after completion.
3. Isolation: Even if multiple transactions execute concurrently, the system guarantees that for every pair of transactions Ti and Tj, it appears to Ti that either Tj finished execution before Ti started, or Tj started execution after Ti finished. Handled by the Concurrency Control component (e.g. 2PL, Lock Managers).
4. Durability: After a transaction completes successfully (commits), the changes it has made to the database persist, even if there are system crashes. Handled by recovery management with persistent non-volatile storage checkpointing.

Concurrency Control Anomalies:
- Dirty Read (Write-Read Conflict): Transaction Ti modifies data item A, and Tj reads A before Ti commits. If Ti aborts, Tj has read uncommitted data.
- Non-Repeatable Read (Read-Write Conflict): Transaction Ti reads data item A. Tj then modifies or deletes A and commits. If Ti re-reads A, it observes a different value.
- Phantom Read: Ti executes a query searching for rows satisfying a search condition. Tj inserts new rows satisfying the condition and commits. When Ti repeats the search, it sees rows that were not previously present.

Serializability & Two-Phase Locking (2PL):
A schedule is serializable if it is equivalent to a serial schedule.
Conflict Serializability is tested using a Precedence Graph (Serialization Graph). A schedule is conflict serializable if and only if its precedence graph has no cycles.
Two-Phase Locking (2PL) Protocol:
- Phase 1: Growing Phase. A transaction may obtain locks, but cannot release any lock.
- Phase 2: Shrinking Phase. A transaction may release locks, but cannot obtain any new locks.
Theorem: 2PL guarantees conflict serializability, but it does NOT prevent deadlocks.`);
    showToast('Loaded sample DBMS lecture notes!', 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const finalSubject = subject.trim() || 'General';

    if (!title.trim()) {
      setErrorMessage('Please provide a title for this note.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (activeTab === 'pdf') {
        if (!file) {
          setErrorMessage('Please drag-and-drop or select a PDF file.');
          setIsSubmitting(false);
          return;
        }

        // Convert file to base64
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const base64String = reader.result as string;
            const res = await api.createNote({
              title: title.trim(),
              subject: finalSubject,
              fileType: 'pdf',
              fileName: file.name,
              fileBase64: base64String,
            });

            if (res.warning) {
              showToast(res.warning, 'warning');
            } else {
              showToast('PDF uploaded and text successfully extracted!', 'success');
            }

            onNavigate('note-detail', res.note.id);
          } catch (uploadErr: unknown) {
            const msg = uploadErr instanceof Error ? uploadErr.message : 'Upload failed';
            setErrorMessage(msg);
            showToast(msg, 'error');
            setIsSubmitting(false);
          }
        };
        reader.onerror = () => {
          setErrorMessage('Failed to read PDF file.');
          setIsSubmitting(false);
        };
        reader.readAsDataURL(file);
      } else {
        // Plain text submission
        if (!rawText.trim()) {
          setErrorMessage('Please enter or paste your note content.');
          setIsSubmitting(false);
          return;
        }

        const res = await api.createNote({
          title: title.trim(),
          subject: finalSubject,
          fileType: 'text',
          rawText: rawText.trim(),
        });

        showToast('Text notes successfully saved!', 'success');
        onNavigate('note-detail', res.note.id);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save note';
      setErrorMessage(msg);
      showToast(msg, 'error');
      setIsSubmitting(false);
    }
  };

  const wordCount = rawText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Add Lecture Notes
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Upload course PDFs or paste raw text to generate grounded summaries &amp; practice quizzes.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSampleNotes}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200/80 transition-colors shadow-2xs self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          Load Sample DBMS Note
        </button>
      </div>

      {/* Main Upload Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
        {errorMessage && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Metadata: Title & Subject */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Note Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Unit 3: Normalization & ACID Properties"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/20 text-slate-900 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Subject Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Operating Systems, DBMS, Machine Learning"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:outline-hidden focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/20 text-slate-900 transition-colors"
              />
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex border-b border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('pdf')}
              className={`flex items-center gap-2 pb-3 px-4 text-xs font-bold border-b-2 transition-all ${
                activeTab === 'pdf'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileUp className="w-4 h-4" />
              Upload PDF Document
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('text')}
              className={`flex items-center gap-2 pb-3 px-4 text-xs font-bold border-b-2 transition-all ${
                activeTab === 'text'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              <FileText className="w-4 h-4" />
              Paste Raw Lecture Text
            </button>
          </div>

          {/* Tab 1: PDF Upload */}
          {activeTab === 'pdf' && (
            <div className="space-y-4">
              <input
                type="file"
                ref={fileInputRef}
                accept=".pdf,application/pdf"
                onChange={handleFileInputChange}
                className="hidden"
              />

              {!file ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-indigo-600 bg-indigo-50/50 scale-101'
                      : 'border-slate-300 bg-slate-50 hover:bg-slate-100/70 hover:border-indigo-300'
                  }`}
                >
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
                    <Upload className="w-7 h-7" />
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Click to browse or drag and drop your course PDF here
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Text-based PDFs supported up to 10 MB. Scanned raster documents will be flagged.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl border border-indigo-200 bg-indigo-50/40 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                      <File className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 truncate max-w-xs sm:max-w-md">
                        {file.name}
                      </p>
                      <p className="text-xs text-slate-500 font-mono">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Remove file"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Text Paste */}
          {activeTab === 'text' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                <label className="font-bold text-slate-700">Lecture Notes Content</label>
                <span>{wordCount} words ({rawText.length} characters)</span>
              </div>
              <textarea
                rows={12}
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                placeholder="Paste lecture slides, module transcripts, textbook excerpts, or handwritten class notes here..."
                className="w-full p-4 bg-slate-50 border border-slate-300 rounded-2xl text-sm font-mono focus:outline-hidden focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/20 text-slate-900 transition-colors leading-relaxed"
              />
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 flex items-center gap-2 transition-all disabled:opacity-50 hover:scale-102"
            >
              {isSubmitting ? 'Processing & Extracting...' : 'Save & Analyze Note'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
