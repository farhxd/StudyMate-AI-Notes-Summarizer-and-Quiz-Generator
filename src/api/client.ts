import {
  User,
  Note,
  Summary,
  Quiz,
  ClientQuestion,
  QuizAttempt,
  DashboardAnalytics,
  SummaryMode,
  QuizDifficulty,
} from '../types/client.ts';

const TOKEN_KEY = 'studymate_auth_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (netErr: unknown) {
    const msg = netErr instanceof Error ? netErr.message : String(netErr);
    const error = new Error(
      `Cannot connect to Spring Boot backend at http://localhost:8080. Please ensure the backend is running ('cd backend && ./mvnw spring-boot:run' or 'docker compose up'). (${msg})`
    );
    (error as any).status = 0;
    (error as any).code = 'BACKEND_OFFLINE';
    throw error;
  }

  const isJson = response.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const errorMsg = data?.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    (error as any).status = response.status;
    (error as any).code = data?.errorCode;
    throw error;
  }

  return data as T;
}

export const api = {
  // Health
  getHealth: () => request<{ status: string; geminiConfigured: boolean; service: string }>('/api/health'),

  // Auth
  register: (body: { email: string; password: string; fullName: string }) =>
    request<{ token: string; user: User }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  getCurrentUser: () => request<User>('/api/auth/me'),

  getAdminUsers: () => request<User[]>('/api/admin/users'),

  // Notes
  getNotes: (params?: { search?: string; subject?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.append('search', params.search);
    if (params?.subject) searchParams.append('subject', params.subject);
    const qs = searchParams.toString();
    return request<{ notes: Note[]; total: number }>(`/api/notes${qs ? `?${qs}` : ''}`);
  },

  getNoteById: (id: string) =>
    request<{ note: Note; summaries: Summary[]; quizzes: Quiz[] }>(`/api/notes/${id}`),

  createNote: (payload: {
    title: string;
    subject: string;
    fileType: 'pdf' | 'text';
    rawText?: string;
    fileName?: string;
    fileBase64?: string;
  }) =>
    request<{ note: Note; warning?: string }>('/api/notes', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteNote: (id: string) =>
    request<{ success: boolean; message: string }>(`/api/notes/${id}`, {
      method: 'DELETE',
    }),

  // Summaries
  generateSummary: (noteId: string, mode: SummaryMode = 'MEDIUM') =>
    request<{ summary: Summary }>('/api/summaries/generate', {
      method: 'POST',
      body: JSON.stringify({ noteId, mode }),
    }),

  getSummariesForNote: (noteId: string) =>
    request<Summary[]>(`/api/summaries/note/${noteId}`),

  // Quizzes
  generateQuiz: (noteId: string, difficulty: QuizDifficulty = 'MEDIUM', questionCount: number = 5) =>
    request<{ quiz: Quiz; questionCount: number }>('/api/quizzes/generate', {
      method: 'POST',
      body: JSON.stringify({ noteId, difficulty, questionCount }),
    }),

  getQuizForTaking: (quizId: string) =>
    request<{
      quiz: Quiz;
      noteTitle: string;
      subject: string;
      questions: ClientQuestion[];
    }>(`/api/quizzes/${quizId}/take`),

  submitQuiz: (payload: {
    quizId: string;
    timeSpentSeconds: number;
    answers: { questionId: string; selectedOptionIndex: number }[];
  }) =>
    request<{ attempt: QuizAttempt }>('/api/quizzes/submit', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getQuizHistory: () => request<QuizAttempt[]>('/api/quizzes/history'),

  getQuizAttemptDetails: (attemptId: string) =>
    request<QuizAttempt>(`/api/quizzes/attempts/${attemptId}`),

  // Analytics
  getDashboardAnalytics: () => request<DashboardAnalytics>('/api/analytics/dashboard'),
};
