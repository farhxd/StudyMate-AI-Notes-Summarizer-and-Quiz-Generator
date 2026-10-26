/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { LandingPage } from './pages/LandingPage.tsx';
import { LoginPage } from './pages/LoginPage.tsx';
import { RegisterPage } from './pages/RegisterPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import { UploadNotesPage } from './pages/UploadNotesPage.tsx';
import { NotesLibraryPage } from './pages/NotesLibraryPage.tsx';
import { NoteDetailPage } from './pages/NoteDetailPage.tsx';
import { QuizConfigPage } from './pages/QuizConfigPage.tsx';
import { QuizTakePage } from './pages/QuizTakePage.tsx';
import { QuizResultPage } from './pages/QuizResultPage.tsx';
import { AnalyticsPage } from './pages/AnalyticsPage.tsx';
import { ProfilePage } from './pages/ProfilePage.tsx';
import { NotFoundPage } from './pages/NotFoundPage.tsx';

function MainApp() {
  const { user, isLoading } = useAuth();
  const [currentView, setCurrentView] = useState<string>('landing');
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(null);

  const navigate = (view: string, param?: string) => {
    if (view === 'note-detail' && param) {
      setActiveNoteId(param);
    } else if (view === 'quiz-config' && param) {
      setActiveNoteId(param);
    } else if (view === 'quiz-take' && param) {
      setActiveQuizId(param);
    } else if (view === 'quiz-result' && param) {
      setActiveAttemptId(param);
    }

    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 font-semibold text-xs">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span>Starting StudyMate AI Engine...</span>
        </div>
      </div>
    );
  }

  // Auto-route authenticated users from landing to dashboard
  const effectiveView = (!user && ['dashboard', 'upload', 'notes', 'note-detail', 'quiz-config', 'quiz-take', 'quiz-result', 'analytics', 'profile'].includes(currentView))
    ? 'login'
    : (user && currentView === 'landing')
    ? 'dashboard'
    : currentView;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar currentView={effectiveView} onNavigate={navigate} />

      <main className="flex-1">
        {effectiveView === 'landing' && <LandingPage onNavigate={navigate} />}
        {effectiveView === 'login' && <LoginPage onNavigate={navigate} />}
        {effectiveView === 'register' && <RegisterPage onNavigate={navigate} />}
        {effectiveView === 'dashboard' && <DashboardPage onNavigate={navigate} />}
        {effectiveView === 'upload' && <UploadNotesPage onNavigate={navigate} />}
        {effectiveView === 'notes' && <NotesLibraryPage onNavigate={navigate} />}
        {effectiveView === 'note-detail' && activeNoteId && (
          <NoteDetailPage noteId={activeNoteId} onNavigate={navigate} />
        )}
        {effectiveView === 'quiz-config' && activeNoteId && (
          <QuizConfigPage noteId={activeNoteId} onNavigate={navigate} />
        )}
        {effectiveView === 'quiz-take' && activeQuizId && (
          <QuizTakePage quizId={activeQuizId} onNavigate={navigate} />
        )}
        {effectiveView === 'quiz-result' && activeAttemptId && (
          <QuizResultPage attemptId={activeAttemptId} onNavigate={navigate} />
        )}
        {effectiveView === 'analytics' && <AnalyticsPage onNavigate={navigate} />}
        {effectiveView === 'profile' && <ProfilePage onNavigate={navigate} />}
        {!['landing', 'login', 'register', 'dashboard', 'upload', 'notes', 'note-detail', 'quiz-config', 'quiz-take', 'quiz-result', 'analytics', 'profile'].includes(effectiveView) && (
          <NotFoundPage onNavigate={navigate} />
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </ToastProvider>
  );
}
