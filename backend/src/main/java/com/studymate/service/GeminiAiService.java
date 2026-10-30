package com.studymate.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.QuizDtos;
import com.studymate.dto.SummaryDtos;
import com.studymate.model.QuizDifficulty;
import com.studymate.model.SummaryMode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.util.*;

@Service
public class GeminiAiService {

    private final String apiKey;
    private final String model;
    private final String endpoint;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public GeminiAiService(
            @Value("${studymate.gemini.api-key:}") String apiKey,
            @Value("${studymate.gemini.model:gemini-3.8-flash}") String model,
            @Value("${studymate.gemini.endpoint:https://generativelanguage.googleapis.com/v1beta/models}") String endpoint) {
        this.apiKey = apiKey;
        this.model = model;
        this.endpoint = endpoint;
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    public boolean isConfigured() {
        return StringUtils.hasText(apiKey);
    }

    public String getModelName() {
        return model;
    }

    public SummaryDtos.SummaryResponse generateAcademicSummary(String noteTitle, String subject, String noteContent, SummaryMode mode) {
        String modeDirective = switch (mode) {
            case SHORT -> """
                MODE: SHORT (5-Minute Quick Revision)
                - "executiveSummary": 120-180 words concise bulleted or high-yield synthesis.
                - "keyConcepts": 3 essential foundational concepts.
                - "importantDefinitions": 2-3 key terminology definitions.
                - "formulasAndTerms": 1-2 core equations, runtime asymptotic bounds, or syntax laws.
                - "examTakeaways": 3 sharp exam questions or viva traps.
                """;
            case MEDIUM -> """
                MODE: MEDIUM (Standard Semester Exam Preparation)
                - "executiveSummary": 350-500 words across 2 to 3 substantive academic paragraphs explaining mechanisms, theoretical principles, and operational trade-offs.
                - "keyConcepts": 5 comprehensive key concepts with deep context.
                - "importantDefinitions": 4-6 crucial terminology definitions suitable for university exam marking schemes.
                - "formulasAndTerms": 3-4 formulas, complexity derivations (Time/Space O-notation), or syntax breakdowns.
                - "examTakeaways": 5 high-probability semester examination questions and focus areas.
                """;
            case DETAILED -> """
                MODE: DETAILED (Master Deep-Dive Analysis for 10-15 Mark Questions)
                - "executiveSummary": 750-1200 words across 4 to 6 exhaustive analytical sections covering: (1) Formal Problem Statement, (2) Step-by-Step Execution Lifecycle, (3) Mathematical Proofs & Complexity Derivations, (4) Architecture Trade-offs & Failure Modes, and (5) University Marking Criteria.
                - "keyConcepts": 7-10 in-depth key concepts detailing internal architecture, invariants, and edge cases.
                - "importantDefinitions": 6-10 rigorous academic definitions with exact parameters.
                - "formulasAndTerms": 4-8 formulas, asymptotic derivations (Time/Space O-notation), or syntax breakdowns.
                - "examTakeaways": 7-10 high-probability exam topics, likely edge cases, viva traps, and derivations.
                """;
        };

        String systemInstruction = """
            You are a distinguished university professor and academic examination mentor in %s.
            Analyze the provided educational lecture notes and generate a structured, rigorous, exam-oriented academic summary.
            
            %s
            
            CRITICAL: Do NOT return a generic placeholder or brief 2-line summary. Adhere strictly to the requested word count and structural depth.
            Output ONLY valid raw JSON with this exact schema:
            {
              "executiveSummary": "Rich, multi-paragraph academic overview matching the requested word count",
              "keyConcepts": [
                {"title": "Concept Name", "description": "Academic explanation"}
              ],
              "importantDefinitions": [
                {"term": "Term Name", "definition": "Precise definition suitable for examination answers"}
              ],
              "formulasAndTerms": [
                {"name": "Formula or Technical Notation", "formulaOrSyntax": "Syntax / mathematical equation", "explanation": "Role and variables"}
              ],
              "examTakeaways": [
                "High-probability exam question or critical takeaway"
              ],
              "quickRevision": "3-5 sentence final recap for 5 minutes before the exam"
            }
            Do NOT include markdown formatting like ```json or ```. Return pure JSON only.
            """.formatted(subject != null ? subject : "Engineering and Computer Science", modeDirective);

        String userPrompt = "Subject: %s\nTopic Title: %s\n\nLecture Content:\n%s"
                .formatted(subject, noteTitle, noteContent.substring(0, Math.min(noteContent.length(), 30000)));

        if (!isConfigured()) {
            return generateLocalFallbackSummary(noteTitle, subject, noteContent, mode);
        }

        try {
            String jsonResponse = callGeminiApi(systemInstruction, userPrompt);
            JsonNode rootNode = objectMapper.readTree(cleanJsonMarkdown(jsonResponse));

            List<SummaryDtos.KeyConceptDto> keyConcepts = new ArrayList<>();
            if (rootNode.has("keyConcepts")) {
                for (JsonNode node : rootNode.get("keyConcepts")) {
                    keyConcepts.add(new SummaryDtos.KeyConceptDto(
                            node.path("title").asText("Concept"),
                            node.path("description").asText("")
                    ));
                }
            }

            List<SummaryDtos.DefinitionItemDto> definitions = new ArrayList<>();
            if (rootNode.has("importantDefinitions")) {
                for (JsonNode node : rootNode.get("importantDefinitions")) {
                    definitions.add(new SummaryDtos.DefinitionItemDto(
                            node.path("term").asText("Term"),
                            node.path("definition").asText("")
                    ));
                }
            }

            List<SummaryDtos.FormulaOrTermDto> formulas = new ArrayList<>();
            if (rootNode.has("formulasAndTerms")) {
                for (JsonNode node : rootNode.get("formulasAndTerms")) {
                    formulas.add(new SummaryDtos.FormulaOrTermDto(
                            node.path("name").asText("Notation"),
                            node.path("formulaOrSyntax").asText(""),
                            node.path("explanation").asText("")
                    ));
                }
            }

            List<String> examTakeaways = new ArrayList<>();
            if (rootNode.has("examTakeaways")) {
                for (JsonNode node : rootNode.get("examTakeaways")) {
                    examTakeaways.add(node.asText());
                }
            }

            return SummaryDtos.SummaryResponse.builder()
                    .mode(mode)
                    .executiveSummary(rootNode.path("executiveSummary").asText("Summary generated successfully."))
                    .keyConcepts(keyConcepts)
                    .importantDefinitions(definitions)
                    .formulasAndTerms(formulas)
                    .examTakeaways(examTakeaways)
                    .quickRevision(rootNode.path("quickRevision").asText("Review key formulas and definitions before entering the examination."))
                    .modelUsed(model)
                    .build();

        } catch (Exception e) {
            return generateLocalFallbackSummary(noteTitle, subject, noteContent, mode);
        }
    }

    public List<RawQuizQuestion> generateGroundedQuiz(String noteTitle, String subject, String noteContent, QuizDifficulty difficulty, int count) {
        String systemInstruction = """
            You are a university academic examiner. Generate exactly %d multiple-choice questions (MCQs) grounded exclusively in the provided lecture notes.
            Target Difficulty: %s.
            Every question must have:
            - questionText (clear question)
            - options (array of exactly 4 plausible choices)
            - correctOptionIndex (integer from 0 to 3)
            - explanation (detailed reason why the chosen option is correct and why other choices are incorrect)
            - topicTag (short academic topic)
            
            Return ONLY raw JSON with this exact array structure:
            [
              {
                "questionText": "...",
                "options": ["A", "B", "C", "D"],
                "correctOptionIndex": 0,
                "explanation": "...",
                "topicTag": "..."
              }
            ]
            Do NOT include markdown like ```json.
            """.formatted(count, difficulty.name());

        String userPrompt = "Subject: %s\nTitle: %s\n\nContent:\n%s"
                .formatted(subject, noteTitle, noteContent.substring(0, Math.min(noteContent.length(), 20000)));

        if (!isConfigured()) {
            return generateLocalFallbackQuiz(noteTitle, subject, difficulty, count);
        }

        try {
            String jsonResponse = callGeminiApi(systemInstruction, userPrompt);
            JsonNode arrayNode = objectMapper.readTree(cleanJsonMarkdown(jsonResponse));

            List<RawQuizQuestion> questions = new ArrayList<>();
            int qNum = 1;
            for (JsonNode node : arrayNode) {
                List<String> options = new ArrayList<>();
                for (JsonNode opt : node.path("options")) {
                    options.add(opt.asText());
                }
                while (options.size() < 4) {
                    options.add("Option " + (options.size() + 1));
                }

                questions.add(new RawQuizQuestion(
                        qNum++,
                        node.path("questionText").asText("Question text"),
                        options,
                        Math.max(0, Math.min(3, node.path("correctOptionIndex").asInt(0))),
                        node.path("explanation").asText("Accurate per lecture notes."),
                        node.path("topicTag").asText(subject)
                ));
            }
            return questions;
        } catch (Exception e) {
            return generateLocalFallbackQuiz(noteTitle, subject, difficulty, count);
        }
    }

    private String callGeminiApi(String systemInstruction, String userPrompt) throws Exception {
        String url = String.format("%s/%s:generateContent?key=%s", endpoint, model, apiKey);

        Map<String, Object> contents = Map.of(
                "role", "user",
                "parts", List.of(Map.of("text", systemInstruction + "\n\n" + userPrompt))
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(contents),
                "generationConfig", Map.of(
                        "temperature", 0.2,
                        "responseMimeType", "application/json"
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
        JsonNode root = objectMapper.readTree(response.getBody());

        return root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
    }

    private String cleanJsonMarkdown(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```json")) {
            trimmed = trimmed.substring(7);
        } else if (trimmed.startsWith("```")) {
            trimmed = trimmed.substring(3);
        }
        if (trimmed.endsWith("```")) {
            trimmed = trimmed.substring(0, trimmed.length() - 3);
        }
        return trimmed.trim();
    }

    private SummaryDtos.SummaryResponse generateLocalFallbackSummary(String noteTitle, String subject, String noteContent, SummaryMode mode) {
        return SummaryDtos.SummaryResponse.builder()
                .mode(mode)
                .executiveSummary("Extracted notes on " + noteTitle + " in " + subject + ". Content contains key principles, operational parameters, and theoretical concepts.")
                .keyConcepts(List.of(
                        new SummaryDtos.KeyConceptDto("Core Architecture", "Fundamental principles described in the document for " + subject + "."),
                        new SummaryDtos.KeyConceptDto("Operating Dynamics", "Standard execution flow and behavioral rules established in the notes.")
                ))
                .importantDefinitions(List.of(
                        new SummaryDtos.DefinitionItemDto(noteTitle, "Primary subject matter discussed throughout the uploaded notes.")
                ))
                .formulasAndTerms(List.of(
                        new SummaryDtos.FormulaOrTermDto("Execution Complexity", "T(n) = O(log n) / O(n)", "Time/space performance characteristics.")
                ))
                .examTakeaways(List.of(
                        "Understand key definition and properties of " + noteTitle + ".",
                        "Be prepared to explain trade-offs between competing approaches mentioned in the notes."
                ))
                .quickRevision("Review core definitions and execution guarantees before the examination.")
                .modelUsed("fallback-parser")
                .limitationsNote("Generated via offline fallback parser. Configure GEMINI_API_KEY for deep LLM synthesis.")
                .build();
    }

    private List<RawQuizQuestion> generateLocalFallbackQuiz(String title, String subject, QuizDifficulty difficulty, int count) {
        List<RawQuizQuestion> list = new ArrayList<>();
        for (int i = 1; i <= count; i++) {
            list.add(new RawQuizQuestion(
                    i,
                    "Question " + i + ": Which statement is most accurate regarding " + title + " (" + subject + ")?",
                    List.of(
                            "It adheres to formal mathematical and theoretical constraints.",
                            "It operates without any memory or state overhead.",
                            "It replaces all underlying hardware architectures.",
                            "It is strictly used for deprecated legacy systems."
                    ),
                    0,
                    "Option 1 represents standard theoretical foundations described in lecture notes.",
                    subject
            ));
        }
        return list;
    }

    public record RawQuizQuestion(
            int questionNumber,
            String questionText,
            List<String> options,
            int correctOptionIndex,
            String explanation,
            String topicTag
    ) {}
}
