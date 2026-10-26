// PDF text extraction and document validation service
export interface ExtractedDocument {
  text: string;
  wordCount: number;
  characterCount: number;
  pageCount?: number;
  isScannedOrEmpty: boolean;
  warning?: string;
}

export async function extractTextFromPdf(buffer: Buffer): Promise<ExtractedDocument> {
  try {
    // Dynamic import to handle ESM/CommonJS compatibility smoothly
    const pdfParseModule = await import('pdf-parse');
    const pdfParse = ((pdfParseModule as any).default || pdfParseModule) as (buf: Buffer) => Promise<{ text: string; numpages: number }>;

    const parsed = await pdfParse(buffer);
    const rawText = parsed.text || '';
    const cleanedText = cleanText(rawText);

    const words = cleanedText.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const characterCount = cleanedText.length;

    // Check if the PDF has very little text (likely scanned images or empty)
    if (characterCount < 30 || wordCount < 5) {
      return {
        text: '',
        wordCount: 0,
        characterCount: 0,
        pageCount: parsed.numpages || 1,
        isScannedOrEmpty: true,
        warning:
          'This PDF appears to contain scanned raster images or has no extractable text layer. OCR for scanned images is an optional enhancement; please copy-paste the text directly or upload a digitally rendered PDF.',
      };
    }

    return {
      text: cleanedText,
      wordCount,
      characterCount,
      pageCount: parsed.numpages,
      isScannedOrEmpty: false,
    };
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.error('PDF parsing error:', errorMsg);
    throw new Error(`Failed to extract text from PDF: ${errorMsg}`);
  }
}

export function cleanText(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
