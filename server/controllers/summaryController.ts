import { Response } from 'express';
import { dbStore } from '../db/store.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { generateSummaryWithGemini, isGeminiConfigured } from '../services/gemini.ts';
import { SummaryMode } from '../types/index.ts';

export async function generateSummary(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { noteId, mode = 'MEDIUM' } = req.body;

    if (!noteId) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'MISSING_NOTE_ID',
        message: 'A valid noteId is required to generate a summary.',
      });
      return;
    }

    const validModes: SummaryMode[] = ['SHORT', 'MEDIUM', 'DETAILED'];
    if (!validModes.includes(mode)) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'INVALID_SUMMARY_MODE',
        message: `Invalid mode "${mode}". Supported modes are: ${validModes.join(', ')}.`,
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

    // Ownership check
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
        message:
          'Cannot generate summary: This note has no extractable text. Please edit or re-upload the note.',
      });
      return;
    }

    if (!isGeminiConfigured()) {
      res.status(503).json({
        timestamp: new Date().toISOString(),
        status: 503,
        errorCode: 'GEMINI_NOT_CONFIGURED',
        message:
          'Gemini AI API key is not configured. Please add GEMINI_API_KEY in the Secrets panel to enable AI summarization.',
      });
      return;
    }

    const aiResult = await generateSummaryWithGemini(
      note.title,
      note.subject,
      note.rawText,
      mode as SummaryMode
    );

    const savedSummary = dbStore.createSummary({
      noteId: note.id,
      userId: req.user!.id,
      mode: mode as SummaryMode,
      executiveSummary: aiResult.executiveSummary,
      keyConcepts: aiResult.keyConcepts,
      importantDefinitions: aiResult.importantDefinitions,
      formulasAndTerms: aiResult.formulasAndTerms,
      examTakeaways: aiResult.examTakeaways,
      quickRevision: aiResult.quickRevision,
      limitationsNote: aiResult.limitationsNote,
      modelUsed: aiResult.modelUsed,
    });

    res.status(201).json({
      summary: savedSummary,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'SUMMARY_GENERATION_FAILED',
      message: errorMsg,
    });
  }
}

export function getSummariesForNote(req: AuthenticatedRequest, res: Response): void {
  try {
    const { noteId } = req.params;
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
        message: 'Permission denied.',
      });
      return;
    }

    const summaries = dbStore.findSummariesByNoteId(noteId);
    res.status(200).json(summaries);
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'FETCH_SUMMARIES_FAILED',
      message: errorMsg,
    });
  }
}
