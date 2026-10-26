import { Response } from 'express';
import { dbStore } from '../db/store.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { extractTextFromPdf, cleanText } from '../services/pdfExtractor.ts';

export async function createNote(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user!.id;
    const { title, subject, fileType, rawText, fileName, fileBase64 } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'INVALID_TITLE',
        message: 'A note title is required.',
      });
      return;
    }

    const assignedSubject = subject?.trim() || 'General';

    // Handle PDF upload
    if (fileType === 'pdf') {
      if (!fileBase64 || typeof fileBase64 !== 'string') {
        res.status(400).json({
          timestamp: new Date().toISOString(),
          status: 400,
          errorCode: 'MISSING_FILE_DATA',
          message: 'Base64 PDF file content is required for PDF upload.',
        });
        return;
      }

      // Remove data URL prefix if present (e.g. data:application/pdf;base64,...)
      const base64Data = fileBase64.replace(/^data:application\/pdf;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');

      const maxSizeBytes = 10 * 1024 * 1024; // 10 MB limit
      if (buffer.length > maxSizeBytes) {
        res.status(413).json({
          timestamp: new Date().toISOString(),
          status: 413,
          errorCode: 'FILE_TOO_LARGE',
          message: 'The uploaded PDF exceeds the maximum allowed size of 10 MB.',
        });
        return;
      }

      try {
        const extraction = await extractTextFromPdf(buffer);

        if (extraction.isScannedOrEmpty) {
          const note = dbStore.createNote({
            userId,
            title: title.trim(),
            subject: assignedSubject,
            fileName: fileName || 'uploaded_document.pdf',
            fileType: 'pdf',
            fileSizeBytes: buffer.length,
            rawText: '',
            wordCount: 0,
            processingStatus: 'FAILED',
            statusMessage: extraction.warning || 'No extractable text found in PDF.',
          });

          res.status(201).json({
            note,
            warning: extraction.warning,
          });
          return;
        }

        const note = dbStore.createNote({
          userId,
          title: title.trim(),
          subject: assignedSubject,
          fileName: fileName || 'uploaded_document.pdf',
          fileType: 'pdf',
          fileSizeBytes: buffer.length,
          rawText: extraction.text,
          wordCount: extraction.wordCount,
          processingStatus: 'READY',
          statusMessage: `Successfully extracted ${extraction.wordCount} words across ${extraction.pageCount || 1} pages.`,
        });

        res.status(201).json({ note });
      } catch (pdfErr: unknown) {
        const msg = pdfErr instanceof Error ? pdfErr.message : String(pdfErr);
        const note = dbStore.createNote({
          userId,
          title: title.trim(),
          subject: assignedSubject,
          fileName: fileName || 'uploaded_document.pdf',
          fileType: 'pdf',
          fileSizeBytes: buffer.length,
          rawText: '',
          wordCount: 0,
          processingStatus: 'FAILED',
          statusMessage: `PDF processing error: ${msg}`,
        });

        res.status(201).json({ note, error: msg });
      }
      return;
    }

    // Handle Plain Text input
    if (!rawText || typeof rawText !== 'string' || rawText.trim().length === 0) {
      res.status(400).json({
        timestamp: new Date().toISOString(),
        status: 400,
        errorCode: 'EMPTY_NOTE_TEXT',
        message: 'Note content cannot be empty.',
      });
      return;
    }

    const cleaned = cleanText(rawText);
    const words = cleaned.split(/\s+/).filter(Boolean);

    const note = dbStore.createNote({
      userId,
      title: title.trim(),
      subject: assignedSubject,
      fileType: 'text',
      fileSizeBytes: Buffer.byteLength(cleaned, 'utf-8'),
      rawText: cleaned,
      wordCount: words.length,
      processingStatus: 'READY',
      statusMessage: `Successfully saved ${words.length} words of text notes.`,
    });

    res.status(201).json({ note });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'NOTE_CREATION_FAILED',
      message: errorMsg,
    });
  }
}

export function getNotes(req: AuthenticatedRequest, res: Response): void {
  try {
    const userId = req.user!.id;
    const { search, subject } = req.query;

    let notes = dbStore.findNotesByUserId(userId);

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      notes = notes.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.subject.toLowerCase().includes(q) ||
          n.rawText.toLowerCase().includes(q)
      );
    }

    if (subject && typeof subject === 'string' && subject !== 'ALL') {
      notes = notes.filter((n) => n.subject.toLowerCase() === subject.toLowerCase());
    }

    res.status(200).json({
      notes,
      total: notes.length,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'FETCH_NOTES_FAILED',
      message: errorMsg,
    });
  }
}

export function getNoteById(req: AuthenticatedRequest, res: Response): void {
  try {
    const { id } = req.params;
    const note = dbStore.findNoteById(id);

    if (!note) {
      res.status(404).json({
        timestamp: new Date().toISOString(),
        status: 404,
        errorCode: 'NOTE_NOT_FOUND',
        message: 'The requested note does not exist.',
      });
      return;
    }

    // Ownership check: User must own the note, or be an ADMIN
    if (note.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({
        timestamp: new Date().toISOString(),
        status: 403,
        errorCode: 'FORBIDDEN_RESOURCE',
        message: 'You do not have permission to view this note.',
      });
      return;
    }

    const summaries = dbStore.findSummariesByNoteId(note.id);
    const quizzes = dbStore.findQuizzesByNoteId(note.id);

    res.status(200).json({
      note,
      summaries,
      quizzes,
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'FETCH_NOTE_FAILED',
      message: errorMsg,
    });
  }
}

export function deleteNote(req: AuthenticatedRequest, res: Response): void {
  try {
    const { id } = req.params;
    const note = dbStore.findNoteById(id);

    if (!note) {
      res.status(404).json({
        timestamp: new Date().toISOString(),
        status: 404,
        errorCode: 'NOTE_NOT_FOUND',
        message: 'The requested note does not exist.',
      });
      return;
    }

    // Ownership check
    if (note.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({
        timestamp: new Date().toISOString(),
        status: 403,
        errorCode: 'FORBIDDEN_RESOURCE',
        message: 'You do not have permission to delete this note.',
      });
      return;
    }

    dbStore.deleteNote(note.id);

    res.status(200).json({
      success: true,
      message: 'Note and its associated study materials have been deleted.',
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      timestamp: new Date().toISOString(),
      status: 500,
      errorCode: 'DELETE_NOTE_FAILED',
      message: errorMsg,
    });
  }
}
