package com.studymate.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PdfExtractionServiceTest {

    private PdfExtractionService service;

    @BeforeEach
    void setUp() {
        service = new PdfExtractionService();
    }

    @Test
    void cleanText_normalizesWhitespaceAndNewlines() {
        String dirty = "Operating   Systems \t Module 1\r\n\r\n\r\n\r\nProcess Scheduling algorithms.";
        String cleaned = service.cleanText(dirty);
        assertEquals("Operating Systems Module 1\n\nProcess Scheduling algorithms.", cleaned);
    }

    @Test
    void extractFromBytes_rejectsInvalidNonPdfBytes() {
        byte[] invalidBytes = "This is not a PDF file".getBytes();
        assertThrows(IllegalArgumentException.class, () -> service.extractFromBytes(invalidBytes));
    }

    @Test
    void extractFromBytes_rejectsEmptyBytes() {
        assertThrows(IllegalArgumentException.class, () -> service.extractFromBytes(new byte[0]));
    }
}
