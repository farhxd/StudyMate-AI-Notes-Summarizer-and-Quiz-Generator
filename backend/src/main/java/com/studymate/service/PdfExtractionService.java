package com.studymate.service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.encryption.InvalidPasswordException;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.Base64;

@Service
public class PdfExtractionService {

    public static class ExtractionResult {
        private final String text;
        private final int pageCount;
        private final String warning;

        public ExtractionResult(String text, int pageCount, String warning) {
            this.text = text;
            this.pageCount = pageCount;
            this.warning = warning;
        }

        public String getText() {
            return text;
        }

        public int getPageCount() {
            return pageCount;
        }

        public String getWarning() {
            return warning;
        }
    }

    public ExtractionResult extractFromBase64(String base64Data) throws IOException {
        String cleanBase64 = base64Data;
        if (base64Data.contains(",")) {
            cleanBase64 = base64Data.substring(base64Data.indexOf(",") + 1);
        }

        byte[] pdfBytes;
        try {
            pdfBytes = Base64.getDecoder().decode(cleanBase64);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid base64 encoding for PDF document.", e);
        }

        return extractFromBytes(pdfBytes);
    }

    public ExtractionResult extractFromBytes(byte[] pdfBytes) throws IOException {
        if (pdfBytes == null || pdfBytes.length == 0) {
            throw new IllegalArgumentException("Uploaded file is empty.");
        }

        // Validate PDF magic bytes: %PDF- (0x25 0x50 0x44 0x46 0x2D)
        if (pdfBytes.length < 5 || pdfBytes[0] != '%' || pdfBytes[1] != 'P' || pdfBytes[2] != 'D' || pdfBytes[3] != 'F') {
            throw new IllegalArgumentException("Invalid file format: File header does not match a valid PDF document.");
        }

        try (PDDocument document = Loader.loadPDF(pdfBytes)) {
            if (document.isEncrypted()) {
                throw new IllegalArgumentException("Encrypted or password-protected PDFs cannot be processed.");
            }

            int pageCount = document.getNumberOfPages();
            if (pageCount > 100) {
                throw new IllegalArgumentException("PDF exceeds the maximum supported length of 100 pages.");
            }

            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String rawExtracted = stripper.getText(document);

            String cleanedText = cleanText(rawExtracted);

            String warning = null;
            if (cleanedText.length() < 100) {
                warning = "Notice: Very few characters were extracted. If this is a scanned document or contains only diagrams, text-based summarization may be limited.";
            }

            return new ExtractionResult(cleanedText, pageCount, warning);
        } catch (InvalidPasswordException e) {
            throw new IllegalArgumentException("Password-protected PDF files cannot be processed. Please unlock the file first.", e);
        }
    }

    public String cleanText(String input) {
        if (input == null) return "";
        return input
                .replaceAll("\\r\\n", "\n")
                .replaceAll("\\r", "\n")
                .replaceAll("[ \\t]+", " ")
                .replaceAll("\\n{3,}", "\n\n")
                .trim();
    }
}
