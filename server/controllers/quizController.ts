import { Response } from 'express';
import { dbStore } from '../db/store.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { generateQuizWithGemini, isGeminiConfigured } from '../services/gemini.ts';
import { QuizDifficulty, ClientQuestion } from '../types/index.ts';

export async function generateQuiz(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { noteId, difficulty = 'MEDIUM', questionCount = 5 } = req.body;

    if (!noteId) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'MISSING_NOTE_ID',
        message: 'A valid noteId is required to generate a quiz.',
      });
      return;
    }

    const validDifficulties: QuizDifficulty[] = ['EASY', 'MEDIUM', 'HARD'];
    if (!validDifficulties.includes(difficulty)) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'INVALID_DIFFICULTY',
        message: `Invalid difficulty. Must be one of: ${validDifficulties.join(', ')}.`,
      });
      return;
    }

    const note = dbStore.findNoteById(noteId);
    if (!note) {
      res.status(404).json({
        timestamp: new Date().toISOString(),
        status: 404,
        errorCode: 'NOTE_NOT_FOUND',
        message: 'Note not found.',
      });
      return;
    }

    if (note.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({
        timestamp: new Date().toISOString(),
        status: 403,
        errorCode: 'FORBIDDEN_RESOURCE',
        message: 'You do not have permission to access this note.',
      });
      return;
    }

    if (note.processingStatus === 'FAILED' || !note.rawText || note.rawText.trim().length === 0) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'EMPTY_NOTE_CONTENT',
        message: 'Cannot generate quiz: This note has no extractable text.',
      });
      return;
    }

    if (!isGeminiConfigured()) {
      res.status(503).json({
        timestamp: new Date().toISOString(),
        status: 503,
        errorCode: 'GEMINI_NOT_CONFIGURED',
        message:
          'Gemini AI API key is not configured. Please add GEMINI_API_KEY in the Secrets panel to generate quizzes.',
      });
      return;
    }

    const count = parseInt(String(questionCount), 10) || 5;

    const aiResult = await generateQuizWithGemini(
      note.title,
      note.subject,
      note.rawText,
      difficulty as QuizDifficulty,
      count
    );

    const { quiz, questions } = dbStore.createQuiz(
      {
        noteId: note.id,
        userId: req.user!.id,
        title: aiResult.title || `${note.title} Quiz`,
        difficulty: difficulty as QuizDifficulty,
        questionCount: aiResult.questions.length,
      },
      aiResult.questions.map((q) => ({
        questionNumber: 0, // Assigned inside createQuiz
        questionText: q.questionText,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        explanation: q.explanation,
        topicTag: q.topicTag || note.subject,
      }))
    );

    res.status(201).json({
      quiz,
      questionCount: questions.length,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'QUIZ_GENERATION_FAILED',
      message: errorMsg,
    });
  }
}

/**
 * Returns quiz details and question choices for the student to answer.
 * ANTI-CHEAT GUARANTEE: Never exposes correctOptionIndex or explanation to the client before submission.
 */
export function getQuizForTaking(req: AuthenticatedRequest, res: Response): void {
  try {
    const { id } = req.params;
    const quiz = dbStore.findQuizById(id);

    if (!quiz) {
      res.status(404).json({
        timestamp: new Date().toISOString(),
        status: 404,
        errorCode: 'QUIZ_NOT_FOUND',
        message: 'Quiz not found.',
      });
      return;
    }

    const note = dbStore.findNoteById(quiz.noteId);
    const questions = dbStore.findQuestionsByQuizId(quiz.id);

    // Redact answers and explanations
    const clientQuestions: ClientQuestion[] = questions.map((q) => ({
      id: q.id,
      questionNumber: q.questionNumber,
      questionText: q.questionText,
      options: q.options,
      topicTag: q.topicTag,
    }));

    res.status(200).json({
      quiz,
      noteTitle: note?.title || 'Unknown Note',
      subject: note?.subject || 'General',
      questions: clientQuestions,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'FETCH_QUIZ_FAILED',
      message: errorMsg,
    });
  }
}

/**
 * Evaluates student answers on the server and returns calculated score with full explanations.
 */
export function submitQuizAttempt(req: AuthenticatedRequest, res: Response): void {
  try {
    const userId = req.user!.id;
    const { quizId, timeSpentSeconds = 0, answers = [] } = req.body;

    if (!quizId) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'MISSING_QUIZ_ID',
        message: 'A valid quizId is required for submission.',
      });
      return;
    }

    const quiz = dbStore.findQuizById(quizId);
    if (!quiz) {
      res.status(404).json({
        timestamp: new Date().toISOString(),
        status: 404,
        errorCode: 'QUIZ_NOT_FOUND',
        message: 'Quiz not found.',
      });
      return;
    }

    const note = dbStore.findNoteById(quiz.noteId);
    const canonicalQuestions = dbStore.findQuestionsByQuizId(quiz.id);

    if (canonicalQuestions.length === 0) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'EMPTY_QUIZ',
        message: 'This quiz has no questions associated with it.',
      });
      return;
    }

    // Map user answers: questionId -> selectedOptionIndex
    const answerMap = new Map<string, number>();
    for (const ans of answers) {
      if (ans.questionId && typeof ans.selectedOptionIndex === 'number') {
        answerMap.set(ans.questionId, ans.selectedOptionIndex);
      }
    }

    let correctCount = 0;
    const detailedAnswers = canonicalQuestions.map((q) => {
      const selectedIndex = answerMap.has(q.id) ? answerMap.get(q.id)! : -1;
      const isCorrect = selectedIndex === q.correctOptionIndex;
      if (isCorrect) {
        correctCount += 1;
      }

      return {
        questionId: q.id,
        selectedOptionIndex: selectedIndex,
        isCorrect,
        questionText: q.questionText,
        options: q.options,
        correctOptionIndex: q.correctOptionIndex,
        explanation: q.explanation,
        topicTag: q.topicTag,
      };
    });

    const totalQuestions = canonicalQuestions.length;
    const scorePercentage = Math.round((correctCount / totalQuestions) * 100);

    const savedAttempt = dbStore.createQuizAttempt(
      {
        quizId: quiz.id,
        userId,
        quizTitle: quiz.title,
        subject: note?.subject || 'General',
        difficulty: quiz.difficulty,
        totalQuestions,
        correctAnswers: correctCount,
        scorePercentage,
        timeSpentSeconds: Math.max(0, parseInt(String(timeSpentSeconds), 10) || 0),
      },
      detailedAnswers
    );

    res.status(201).json({
      attempt: savedAttempt,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'SUBMIT_QUIZ_FAILED',
      message: errorMsg,
    });
  }
}

export function getUserQuizHistory(req: AuthenticatedRequest, res: Response): void {
  try {
    const userId = req.user!.id;
    const attempts = dbStore.findQuizAttemptsByUserId(userId);
    res.status(200).json(attempts);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'FETCH_ATTEMPTS_FAILED',
      message: errorMsg,
    });
  }
}

export function getQuizAttemptDetails(req: AuthenticatedRequest, res: Response): void {
  try {
    const { attemptId } = req.params;
    const attempt = dbStore.findQuizAttemptById(attemptId);

    if (!attempt) {
      res.status(404).json({
        timestamp: new Date().toISOString(),
        status: 404,
        errorCode: 'ATTEMPT_NOT_FOUND',
        message: 'Quiz attempt not found.',
      });
      return;
    }

    if (attempt.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({
        timestamp: new Date().toISOString(),
        status: 403,
        errorCode: 'FORBIDDEN_RESOURCE',
        message: 'Permission denied to view this quiz attempt.',
      });
      return;
    }

    res.status(200).json(attempt);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'FETCH_ATTEMPT_DETAILS_FAILED',
      message: errorMsg,
    });
  }
}
