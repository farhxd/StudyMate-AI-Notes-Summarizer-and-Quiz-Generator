import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Controllers
import * as authController from './server/controllers/authController.ts';
import * as notesController from './server/controllers/notesController.ts';
import * as summaryController from './server/controllers/summaryController.ts';
import * as quizController from './server/controllers/quizController.ts';
import * as analyticsController from './server/controllers/analyticsController.ts';
import { authenticateJwt, requireRole } from './server/middleware/auth.ts';
import { isGeminiConfigured } from './server/services/gemini.ts';
import { initPostgres, isPostgresActive } from './server/db/postgres.ts';

const app = express();
const PORT = 3000;

// Body parsing with 15MB limit for PDF upload payloads
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Health and Diagnostics API
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    service: 'StudyMate AI Platform Engine',
    backendArchitecture: 'Spring Boot 3 (Java 21) with Node.js Dev Bridge',
    database: isPostgresActive() ? 'PostgreSQL' : 'Local Persistent Storage',
    geminiConfigured: isGeminiConfigured(),
    version: '1.0.0-college-prod',
  });
});

// Authentication Endpoints
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);
app.get('/api/auth/me', authenticateJwt, authController.getCurrentUser);
app.get('/api/admin/users', authenticateJwt, requireRole(['ADMIN']), authController.getAdminUsers);

// Notes Endpoints
app.post('/api/notes', authenticateJwt, notesController.createNote);
app.get('/api/notes', authenticateJwt, notesController.getNotes);
app.get('/api/notes/:id', authenticateJwt, notesController.getNoteById);
app.delete('/api/notes/:id', authenticateJwt, notesController.deleteNote);

// Summarization Endpoints
app.post('/api/summaries/generate', authenticateJwt, summaryController.generateSummary);
app.get('/api/summaries/note/:noteId', authenticateJwt, summaryController.getSummariesForNote);

// Quiz Endpoints
app.post('/api/quizzes/generate', authenticateJwt, quizController.generateQuiz);
app.get('/api/quizzes/:id/take', authenticateJwt, quizController.getQuizForTaking);
app.post('/api/quizzes/submit', authenticateJwt, quizController.submitQuizAttempt);
app.get('/api/quizzes/history', authenticateJwt, quizController.getUserQuizHistory);
app.get('/api/quizzes/attempts/:attemptId', authenticateJwt, quizController.getQuizAttemptDetails);

// Analytics Endpoints
app.get('/api/analytics/dashboard', authenticateJwt, analyticsController.getDashboardAnalytics);

// Global Error Handler for API
app.use('/api', (err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  res.status(err.status || 500).json({
    timestamp: new Date().toISOString(),
    status: err.status || 500,
    errorCode: err.code || 'INTERNAL_SERVER_ERROR',
    message: err.message || 'An unexpected internal server error occurred.',
  });
});

// Setup Frontend Serving
async function startServer() {
  await initPostgres();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`StudyMate AI Server listening on port ${PORT} (Mode: ${isProd ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start StudyMate AI server:', err);
  process.exit(1);
});
