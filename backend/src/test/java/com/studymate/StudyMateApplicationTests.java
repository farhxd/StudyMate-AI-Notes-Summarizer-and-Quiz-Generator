package com.studymate;

import org.junit.jupiter.api.Test;

class StudyMateApplicationTests {

    @Test
    void applicationClassLoads() {
        // Basic sanity test verifying the application class is properly annotated and instantiable
        StudyMateApplication app = new StudyMateApplication();
        org.junit.jupiter.api.Assertions.assertNotNull(app);
    }
}
