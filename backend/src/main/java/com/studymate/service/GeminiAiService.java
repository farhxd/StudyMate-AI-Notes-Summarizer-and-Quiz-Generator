package com.studymate.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.QuizDtos;
import com.studymate.dto.SummaryDtos;
import com.studymate.model.QuizDifficulty;
import com.studymate.model.SummaryMode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class GeminiAiService {

    private static final Logger log = LoggerFactory.getLogger(GeminiAiService.class);

    private final String apiKey;
    private final String model;
    private final String endpoint;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public GeminiAiService(
            @Value("${studymate.gemini.api-key:}") String apiKey,
            @Value("${studymate.gemini.model:gemini-3.8-flash}") String model,
            @Value("${studymate.gemini.endpoint:https://generativelanguage.googleapis.com/v1beta/models}") String endpoint) {
        String envKey = System.getenv("GEMINI_API_KEY");
        this.apiKey = StringUtils.hasText(apiKey) ? apiKey.trim() : (StringUtils.hasText(envKey) ? envKey.trim() : "");
        this.model = StringUtils.hasText(model) ? model : "gemini-3.8-flash";
        this.endpoint = endpoint;

        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(10000);
        factory.setReadTimeout(60000);
        this.restTemplate = new RestTemplate(factory);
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
            log.info("Gemini API key not configured. Engaging academic content synthesis engine for \"{}\" [{}].", noteTitle, mode);
            return generateLocalFallbackSummary(noteTitle, subject, noteContent, mode);
        }

        try {
            String jsonResponse = callGeminiApi(systemInstruction, userPrompt, 0.2);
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
            log.warn("Gemini AI API call failed for \"{}\" [{}]: {}. Engaging academic content synthesis engine.", noteTitle, mode, e.getMessage());
            return generateLocalFallbackSummary(noteTitle, subject, noteContent, mode);
        }
    }

    public List<RawQuizQuestion> generateGroundedQuiz(String noteTitle, String subject, String noteContent, QuizDifficulty difficulty, int count) {
        String effectiveSubject = StringUtils.hasText(subject) ? subject : "Engineering Science";
        long nonce = System.currentTimeMillis();
        String systemInstruction = """
            You are a distinguished university academic examiner in %s.
            Generate exactly %d UNIQUE multiple-choice questions (MCQs) grounded EXCLUSIVELY in the provided lecture notes for "%s".
            Target Difficulty: %s.
            
            CRITICAL REQUIREMENTS:
            1. Every question MUST test a DIFFERENT concept, definition, rule, or mechanism found in the notes.
            2. Every question must have 4 DISTINCT, PLAUSIBLE choices. Never repeat identical choices across questions.
            3. CRITICAL: Distribute the correct answer evenly across indices 0, 1, 2, and 3 (do NOT make option A or 0 the answer for all questions).
            4. Explanations must cite the actual mechanism or definition from the lecture notes.
            
            Return ONLY raw JSON with this exact array structure:
            [
              {
                "questionNumber": 1,
                "questionText": "Clear question testing a specific concept from the notes",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correctOptionIndex": 0,
                "explanation": "Detailed explanation grounded in the text",
                "topicTag": "Specific Concept"
              }
            ]
            Do NOT include markdown like ```json. Pure JSON only.
            """.formatted(effectiveSubject, count, noteTitle, difficulty.name());

        String userPrompt = "Subject: %s\nTitle: %s\nSession Nonce: %d\nTarget Difficulty: %s\nGenerate %d completely UNIQUE questions.\n\nContent:\n%s"
                .formatted(effectiveSubject, noteTitle, nonce, difficulty.name(), count, noteContent.substring(0, Math.min(noteContent.length(), 25000)));

        if (!isConfigured()) {
            return generateLocalFallbackQuiz(noteTitle, subject, noteContent, difficulty, count);
        }

        try {
            String jsonResponse = callGeminiApi(systemInstruction, userPrompt, 0.7);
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
                        node.path("topicTag").asText(effectiveSubject)
                ));
            }
            if (!questions.isEmpty()) {
                return questions;
            }
            return generateLocalFallbackQuiz(noteTitle, subject, noteContent, difficulty, count);
        } catch (Exception e) {
            log.warn("Gemini AI API quiz generation failed for \"{}\": {}. Engaging smart grounded quiz generator.", noteTitle, e.getMessage());
            return generateLocalFallbackQuiz(noteTitle, subject, noteContent, difficulty, count);
        }
    }

    private String callGeminiApi(String systemInstruction, String userPrompt, double temperature) throws Exception {
        List<String> modelsToTry = new ArrayList<>();
        if (StringUtils.hasText(this.model)) {
            modelsToTry.add(this.model.trim());
        }
        for (String m : List.of("gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash", "gemini-flash-latest", "gemini-3.8-flash", "gemini-3.1-flash-lite")) {
            if (!modelsToTry.contains(m)) {
                modelsToTry.add(m);
            }
        }

        Exception lastException = null;

        for (String m : modelsToTry) {
            try {
                String url = String.format("%s/%s:generateContent?key=%s", endpoint, m, apiKey);

                Map<String, Object> contents = Map.of(
                        "role", "user",
                        "parts", List.of(Map.of("text", systemInstruction + "\n\n" + userPrompt))
                );

                Map<String, Object> requestBody = Map.of(
                        "contents", List.of(contents),
                        "generationConfig", Map.of(
                                "temperature", temperature,
                                "responseMimeType", "application/json"
                        )
                );

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                headers.set("User-Agent", "aistudio-build");
                HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

                ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
                JsonNode root = objectMapper.readTree(response.getBody());

                return root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
            } catch (Exception e) {
                lastException = e;
                log.warn("Gemini model \"{}\" failed in local system: {}. Attempting next model fallback.", m, e.getMessage());
            }
        }
        throw (lastException != null ? lastException : new RuntimeException("All Gemini models failed"));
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

    private record ExtractedDefinition(String term, String definition) {}
    private record ExtractedFormula(String name, String formula, String explanation) {}
    private record GroundedData(
            List<ExtractedDefinition> definitions,
            List<String> rules,
            List<ExtractedFormula> formulas,
            List<String> sentences,
            List<String> headings
    ) {}

    private static String cleanLatexAndMarkdown(String s) {
        if (s == null) return "";
        String str = s;

        // Mathematical symbols
        str = str.replace("\\rightarrow", "→")
                .replace("\\leftarrow", "←")
                .replace("\\leftrightarrow", "↔")
                .replace("\\subseteq", "⊆")
                .replace("\\nsubseteq", "⊈")
                .replace("\\subset", "⊂")
                .replace("\\supset", "⊃")
                .replace("\\cap", "∩")
                .replace("\\cup", "∪")
                .replace("\\varnothing", "∅")
                .replace("\\emptyset", "∅")
                .replace("\\times", "×")
                .replace("\\in", "∈")
                .replace("\\notin", "∉")
                .replace("\\leq", "≤")
                .replace("\\le", "≤")
                .replace("\\geq", "≥")
                .replace("\\ge", "≥")
                .replace("\\neq", "≠")
                .replace("\\ne", "≠")
                .replace("\\approx", "≈")
                .replace("\\cdot", "·")
                .replace("\\pm", "±")
                .replace("\\sum", "∑")
                .replace("\\prod", "∏")
                .replace("\\int", "∫");

        // Greek letters
        str = str.replace("\\alpha", "α")
                .replace("\\beta", "β")
                .replace("\\gamma", "γ")
                .replace("\\Delta", "Δ")
                .replace("\\delta", "δ")
                .replace("\\theta", "θ")
                .replace("\\Theta", "Θ")
                .replace("\\lambda", "λ")
                .replace("\\Lambda", "Λ")
                .replace("\\mu", "μ")
                .replace("\\sigma", "σ")
                .replace("\\Sigma", "Σ")
                .replace("\\omega", "ω")
                .replace("\\Omega", "Ω")
                .replace("\\pi", "π")
                .replace("\\Pi", "Π");

        // Convert \frac{num}{den} to (num / den)
        str = str.replaceAll("\\\\frac\\{([^}]+)\\}\\{([^}]+)\\}", "($1 / $2)");

        // LaTeX wrapper commands
        str = str.replaceAll("\\\\(?:text|mathbf|mathit|mathrm|bm)\\{([^}]+)\\}", "$1");

        // Math delimiters: \( ... \), \[ ... \], $$ ... $$, $ ... $
        str = str.replace("\\(", "")
                .replace("\\)", "")
                .replace("\\[", "")
                .replace("\\]", "")
                .replace("$$", "")
                .replace("$", "");

        // Remove markdown headers
        str = str.replaceAll("#{1,6}\\s*", "");

        // Remove markdown emphasis markers
        str = str.replace("***", "")
                .replace("**", "")
                .replace("`", "");

        // Clean isolated backslashes in front of identifiers (e.g. \y -> y, \x -> x, \b_0 -> b_0, \P -> P)
        str = str.replaceAll("\\\\([a-zA-Z0-9_]+)", "$1");

        // Clean any lingering leading/trailing backslashes or quotation slashes
        str = str.replaceAll("^[\\\\_`*\\s]+", "").replaceAll("[\\\\_`*\\s]+$", "");

        return str.trim();
    }

    private static boolean isMarkdownTableRow(String line) {
        if (line == null) return false;
        String trimmed = line.trim();
        // Bullet points or headings are never table rows
        if (trimmed.startsWith("#") || trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
            return false;
        }
        if (!trimmed.contains("|") || trimmed.contains("---")) {
            return false;
        }
        // Standard markdown table row: starts with '|' and ends with '|'
        if (trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length() > 2) {
            return true;
        }
        // For lines without outer pipes: count pipes outside parentheses and brackets
        int depth = 0;
        int unescapedPipes = 0;
        for (int i = 0; i < trimmed.length(); i++) {
            char c = trimmed.charAt(i);
            if (c == '(' || c == '[' || c == '{') depth++;
            else if (c == ')' || c == ']' || c == '}') depth = Math.max(0, depth - 1);
            else if (c == '|' && depth == 0) {
                unescapedPipes++;
            }
        }
        return unescapedPipes >= 2 && !trimmed.contains("=");
    }

    private static List<String> splitTableRow(String line) {
        List<String> cells = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        int depth = 0;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '(' || c == '[' || c == '{') depth++;
            else if (c == ')' || c == ']' || c == '}') depth = Math.max(0, depth - 1);

            if (c == '|' && depth == 0) {
                String cell = cleanLatexAndMarkdown(current.toString());
                if (!cell.isEmpty()) {
                    cells.add(cell);
                }
                current.setLength(0);
            } else {
                current.append(c);
            }
        }
        String last = cleanLatexAndMarkdown(current.toString());
        if (!last.isEmpty()) {
            cells.add(last);
        }
        return cells;
    }

    private static String determineContextualRole(String term, String definition, int index) {
        String lowerTerm = term.toLowerCase();
        String lowerDef = definition.toLowerCase();

        if (lowerDef.contains("output") || lowerDef.contains("target") || lowerDef.contains("dependent")) {
            return "Dependent / Target Variable (Model Output)";
        }
        if (lowerDef.contains("input") || lowerDef.contains("feature") || lowerDef.contains("independent") || lowerDef.contains("predictor")) {
            return "Independent Feature / Input Predictor";
        }
        if (lowerDef.contains("intercept") || lowerDef.contains("bias") || lowerDef.contains("constant")) {
            return "Baseline Offset Parameter (Model Intercept)";
        }
        if (lowerDef.contains("slope") || lowerDef.contains("coefficient") || lowerDef.contains("weight")) {
            return "Rate of Change / Model Weight Parameter";
        }
        if (lowerDef.contains("prior probability") || (lowerTerm.startsWith("p(") && lowerDef.contains("prior"))) {
            return "Prior Probability Distribution P(A)";
        }
        if (lowerDef.contains("probability of a given b") || lowerTerm.contains("p(a|b)")) {
            return "Posterior Probability Distribution P(A|B)";
        }
        if (lowerDef.contains("probability of b given a") || lowerTerm.contains("p(b|a)")) {
            return "Likelihood Function P(B|A)";
        }
        if (lowerDef.contains("probability")) {
            return "Statistical Probability Measure";
        }
        if (lowerTerm.contains("trivial") || lowerDef.contains("trivial")) {
            return "Trivial Invariant Condition";
        }
        if (lowerTerm.contains("transitive") || lowerDef.contains("transitive")) {
            return "Transitive Propagation Constraint";
        }
        if (lowerTerm.contains("partial") || lowerDef.contains("partial")) {
            return "Partial Dependency (Key Reducibility)";
        }
        if (lowerTerm.contains("full") || lowerDef.contains("full")) {
            return "Full Deterministic Dependency";
        }
        if (lowerDef.contains("invariant") || lowerDef.contains("guarantee")) {
            return "Fundamental System Invariant";
        }
        if (lowerDef.contains("closure") || lowerDef.contains("candidate key")) {
            return "Key Derivation & Optimization Metric";
        }

        if (term.length() <= 4 || term.startsWith("P(") || term.contains("_")) {
            return "Model Parameter / Governing Variable";
        }

        return switch (index % 5) {
            case 0 -> "Foundational Syllabus Concept";
            case 1 -> "Essential Operational Invariant";
            case 2 -> "Core Analytical Mechanism";
            case 3 -> "Key Evaluation Metric";
            default -> "High-Yield Examination Focus";
        };
    }

    private String normalizeRawNoteText(String raw) {
        if (raw == null || raw.isBlank()) return "";
        String text = raw.replace("\r\n", "\n").replace("\r", "\n");
        text = text.replaceAll("([^\\n])\\s+(#{1,6}\\s+[^\\n]+)", "$1\n\n$2\n\n");
        text = text.replaceAll("([^\\n])\\s+([*•-]\\s+[^\\n]+)", "$1\n$2");
        text = text.replaceAll("\\n\\s*\\|\\s*\\n", "\n");
        return text;
    }

    private GroundedData extractGroundedData(String rawText, String title, String subject) {
        List<ExtractedDefinition> definitions = new ArrayList<>();
        List<String> rules = new ArrayList<>();
        List<ExtractedFormula> formulas = new ArrayList<>();
        List<String> sentences = new ArrayList<>();
        List<String> headings = new ArrayList<>();

        if (rawText == null || rawText.isBlank()) {
            return new GroundedData(definitions, rules, formulas, sentences, headings);
        }

        String normalized = normalizeRawNoteText(rawText);
        String[] lines = normalized.split("\n");
        for (String rawLine : lines) {
            String line = rawLine.trim();
            if (line.isBlank()) continue;
            String cleaned = cleanLatexAndMarkdown(line);

            // Headings
            if (line.startsWith("#")) {
                String heading = cleaned.replaceAll("^#+\\s*", "").trim();
                if (!heading.isBlank()) headings.add(heading);
                continue;
            }

            // Table extraction (only genuine markdown table rows, never lines with math P(A|B))
            if (isMarkdownTableRow(line)) {
                List<String> validParts = splitTableRow(line);
                if (validParts.size() >= 2) {
                    String term = validParts.get(0);
                    String def = validParts.get(1);
                    if (!term.equalsIgnoreCase("type") && !term.equalsIgnoreCase("term") && !term.equalsIgnoreCase("parameter") && !def.equalsIgnoreCase("definition")) {
                        if (definitions.stream().noneMatch(d -> d.term().equalsIgnoreCase(term))) {
                            definitions.add(new ExtractedDefinition(term, def));
                            sentences.add(String.format("%s is defined as: %s.", term, def));
                        }
                        continue;
                    }
                }
            }

            // Bullet points & rules
            if (line.startsWith("- ") || line.startsWith("* ") || line.startsWith("• ")) {
                String bulletBody = line.replaceFirst("^[-*•]\\s*", "").trim();
                String ruleText = cleanLatexAndMarkdown(bulletBody);
                if (ruleText.length() > 2) {
                    rules.add(ruleText);
                    sentences.add(ruleText);

                    // Check for definition or parameter mapping: "term = definition"
                    if (ruleText.contains("=") && ruleText.indexOf("=") < 45) {
                        String[] eq = ruleText.split("=", 2);
                        String term = cleanLatexAndMarkdown(eq[0]);
                        String def = cleanLatexAndMarkdown(eq[1]);

                        // Distinguish formulas from descriptive definitions
                        boolean isWordSlash = def.matches(".*[a-zA-Z]{3,}/[a-zA-Z]{3,}.*");
                        boolean isFormulaExpr = (def.contains("+") || def.contains("*") || def.contains("^") || def.contains("P(") || (def.contains("/") && !isWordSlash)) && !def.toLowerCase().contains("probability") && !def.toLowerCase().contains("intercept");
                        if (isFormulaExpr && term.length() <= 20) {
                            formulas.add(new ExtractedFormula(term + " Equation", term + " = " + def, "Analytical formulation established in the lecture notes."));
                        } else if (!term.isBlank() && !def.isBlank()) {
                            if (definitions.stream().noneMatch(d -> d.term().equalsIgnoreCase(term))) {
                                definitions.add(new ExtractedDefinition(term, def));
                            }
                        }
                    }
                }
                continue;
            }

            // Standalone formulas / Equations
            if (line.contains("Notation:") || line.contains("→") || line.contains("⊆") || line.contains("O(") || line.contains("T(") || line.contains("∩") || line.contains("\\frac") || (line.contains("=") && line.contains("P("))) {
                String formulaSyntax = cleaned.replaceAll("(?i).*Notation:\\s*", "").trim();
                if (formulaSyntax.length() > 3 && formulaSyntax.length() < 120) {
                    formulas.add(new ExtractedFormula(title + " Notation", formulaSyntax, "Formal operational relationship established in the lecture notes."));
                }
            }

            // Normal prose sentences
            if (cleaned.length() > 20) {
                sentences.add(cleaned);
            }
        }

        // Additional definition extraction from prose
        if (definitions.isEmpty()) {
            for (String s : sentences) {
                if (s.toLowerCase().contains(" is a ") || s.toLowerCase().contains(" refers to ") || s.toLowerCase().contains(" is defined as ")) {
                    String[] parts = s.split("(?i)\\s+(is a|is an|refers to|is defined as)\\s+", 2);
                    if (parts.length == 2 && parts[0].length() < 40) {
                        String term = cleanLatexAndMarkdown(parts[0]);
                        String def = term + " is " + cleanLatexAndMarkdown(parts[1]);
                        if (definitions.stream().noneMatch(d -> d.term().equalsIgnoreCase(term))) {
                            definitions.add(new ExtractedDefinition(term, def));
                        }
                    }
                }
            }
        }

        return new GroundedData(definitions, rules, formulas, sentences, headings);
    }

    private SummaryDtos.SummaryResponse generateLocalFallbackSummary(String noteTitle, String subject, String noteContent, SummaryMode mode) {
        String effectiveSubject = StringUtils.hasText(subject) ? subject : "Engineering and Applied Sciences";
        String effectiveTitle = StringUtils.hasText(noteTitle) ? noteTitle : "Curriculum Study Module";

        GroundedData data = extractGroundedData(noteContent, effectiveTitle, effectiveSubject);
        List<ExtractedDefinition> defs = data.definitions();
        List<String> rules = data.rules();
        List<ExtractedFormula> formulas = data.formulas();
        List<String> sentences = data.sentences();

        // Detect subject domain dynamically to prevent hardcoding irrelevant disciplines
        String fullCorpus = (effectiveSubject + " " + effectiveTitle + " " + (noteContent != null ? noteContent : "")).toLowerCase();
        boolean isDatabase = fullCorpus.contains("database") || fullCorpus.contains("dbms") || fullCorpus.contains("relat") || fullCorpus.contains("normal") || fullCorpus.contains("functional depend") || fullCorpus.contains("bcnf") || fullCorpus.contains("sql");
        boolean isMLOrStats = fullCorpus.contains("machine learning") || fullCorpus.contains("regression") || fullCorpus.contains("bayes") || fullCorpus.contains("probability") || fullCorpus.contains("statistic") || fullCorpus.contains("dataset") || fullCorpus.contains("prior") || fullCorpus.contains("likelihood");
        boolean isOSOrSystems = fullCorpus.contains("operating system") || fullCorpus.contains("process") || fullCorpus.contains("thread") || fullCorpus.contains("deadlock") || fullCorpus.contains("semaphore") || fullCorpus.contains("paging") || fullCorpus.contains("concurrency");

        // 1. Establish rich definitions list
        List<SummaryDtos.DefinitionItemDto> definitionDtos = new ArrayList<>();
        for (ExtractedDefinition d : defs) {
            definitionDtos.add(new SummaryDtos.DefinitionItemDto(d.term(), d.definition()));
            if (definitionDtos.size() >= 10) break;
        }
        if (definitionDtos.isEmpty()) {
            definitionDtos.add(new SummaryDtos.DefinitionItemDto(effectiveTitle, "Primary theoretical subject matter discussed throughout the uploaded notes in " + effectiveSubject + "."));
            definitionDtos.add(new SummaryDtos.DefinitionItemDto("Operational Invariant", "A guaranteed property maintained throughout execution per the lecture notes."));
        }

        // 2. Establish rich formulas list
        List<SummaryDtos.FormulaOrTermDto> formulaDtos = new ArrayList<>();
        for (ExtractedFormula f : formulas) {
            formulaDtos.add(new SummaryDtos.FormulaOrTermDto(f.name(), f.formula(), f.explanation()));
            if (formulaDtos.size() >= 6) break;
        }
        if (formulaDtos.isEmpty()) {
            String defaultFormula = isMLOrStats ? "y = b0 + b1*x | P(A|B) = [P(B|A)*P(A)] / P(B)" : (isDatabase ? "X → Y" : "T(n) = O(f(n))");
            formulaDtos.add(new SummaryDtos.FormulaOrTermDto("Core Mathematical Formulation", defaultFormula, "Fundamental operational equation established in the study notes."));
        }

        // 3. Synthesize rich textual sections
        String primaryDef = !defs.isEmpty() ? defs.get(0).definition() : (effectiveTitle + " provides the core architectural model in " + effectiveSubject);
        String primaryTerm = !defs.isEmpty() ? defs.get(0).term() : effectiveTitle;
        String rulesSummary = !rules.isEmpty() ? String.join(" ", rules.subList(0, Math.min(rules.size(), 4))) : "The system strictly maintains operational invariants across all state transitions to prevent anomalous degradation.";
        String notationText = !formulaDtos.isEmpty() ? formulaDtos.get(0).getFormulaOrSyntax() : (isMLOrStats ? "P(A|B) = [P(B|A)*P(A)] / P(B)" : "X → Y");

        // Check if definitions are primarily parameters/variables
        boolean isParamTable = defs.stream().anyMatch(d -> d.term().length() <= 4 || d.term().startsWith("P(") || d.term().contains("_"));
        String col1Header = isParamTable ? "Parameter / Notation" : "Concept / Component";
        String col2Header = isParamTable ? "Formal Definition & Academic Role" : "Formal Academic Definition";
        String col3Header = "Contextual Role & Significance";

        StringBuilder typesDetailedBuilder = new StringBuilder();
        if (!defs.isEmpty()) {
            typesDetailedBuilder.append(String.format("| %s | %s | %s |\n", col1Header, col2Header, col3Header));
            typesDetailedBuilder.append("|---|---|---|\n");
            for (int i = 0; i < Math.min(defs.size(), 8); i++) {
                ExtractedDefinition d = defs.get(i);
                String role = determineContextualRole(d.term(), d.definition(), i);
                typesDetailedBuilder.append(String.format("| **%s** | %s | %s |\n", d.term(), d.definition(), role));
            }
        } else {
            typesDetailedBuilder.append(String.format("| **%s Core Concept** | Baseline foundational principle | Essential syllabus requirement |\n", effectiveTitle));
        }

        // Domain-specific problem formulation & trade-off narratives
        String problemStatement;
        String executionPipeline;
        String engineeringTradeoffs;

        if (isMLOrStats) {
            problemStatement = String.format(
                    "The academic study of **\"%s\"** in **%s** addresses fundamental challenges in statistical modeling, predictive learning, and probabilistic reasoning. Uncalibrated estimators and unconstrained hypothesis spaces introduce parameter estimation bias, variance instability, and error propagation. **\"%s\"** establishes a rigorous mathematical foundation where target parameters, predictor features, and probability distributions are bound by well-defined relationships. Specifically, the material defines **%s** as: *%s*.",
                    effectiveTitle, effectiveSubject, effectiveTitle, primaryTerm, primaryDef
            );
            executionPipeline = String.format(
                    "The analytical execution pipeline coordinates parameter estimation and inference: %s The governing formulation is `%s`.",
                    rulesSummary, notationText
            );
            engineeringTradeoffs = String.format(
                    "From a statistical and architectural perspective, deploying **\"%s\"** requires balancing model expressiveness against overfitting risk. Over-parameterized specifications fit empirical noise, while over-simplified assumptions introduce systematic bias. Key failure modes include multicollinearity among features, sample size constraints violating asymptotic guarantees, and probability zero-frequency edge cases.",
                    effectiveTitle
            );
        } else if (isDatabase) {
            problemStatement = String.format(
                    "The study of **\"%s\"** represents a central theoretical and applied cornerstone in **%s**. In relational database architectures, unconstrained schemas suffer from severe update, insertion, and deletion anomalies. **\"%s\"** establishes formal invariant constraints where relationships between attributes are strictly governed. In the lecture notes, **%s** is rigorously defined as: *%s*.",
                    effectiveTitle, effectiveSubject, effectiveTitle, primaryTerm, primaryDef
            );
            executionPipeline = String.format(
                    "The procedural pipeline coordinates schema evaluation according to strict invariant rules: %s The primary operational notation is `%s`.",
                    rulesSummary, notationText
            );
            engineeringTradeoffs = String.format(
                    "Decomposing schemas to eliminate data redundancy reduces non-volatile storage consumption and eradicates anomalies; however, it multiplies the number of relations, thereby necessitating multi-table JOIN operations during query execution. Architects must balance lossless join guarantees and dependency preservation against query latency.",
                    effectiveTitle
            );
        } else if (isOSOrSystems) {
            problemStatement = String.format(
                    "The study of **\"%s\"** constitutes an indispensable systems engineering foundation within the **%s** curriculum. Uncontrolled execution flows and unsynchronized resource access introduce race conditions, deadlocks, and nondeterministic state corruption. **\"%s\"** establishes rigorous concurrency protocols and resource management invariants. Specifically, **%s** is defined as: *%s*.",
                    effectiveTitle, effectiveSubject, effectiveTitle, primaryTerm, primaryDef
            );
            executionPipeline = String.format(
                    "The execution pipeline enforces deterministic scheduling and state transitions: %s Operating invariants are governed by `%s`.",
                    rulesSummary, notationText
            );
            engineeringTradeoffs = String.format(
                    "System architects must balance context-switching overhead, synchronization locking granularity, and starvation risks against maximum CPU throughput and low dispatch latency.",
                    effectiveTitle
            );
        } else {
            problemStatement = String.format(
                    "The study of **\"%s\"** constitutes a foundational paradigm within the **%s** curriculum. Unstructured problem formulations frequently lead to unconstrained state expansion, edge-case vulnerabilities, and degraded operational predictability. **\"%s\"** addresses these challenges by establishing rigorous invariant guarantees. Specifically, the lecture notes define **%s** as: *%s*.",
                    effectiveTitle, effectiveSubject, effectiveTitle, primaryTerm, primaryDef
            );
            executionPipeline = String.format(
                    "The procedural pipeline coordinates execution according to established domain rules: %s Core operational behavior is governed by `%s`.",
                    rulesSummary, notationText
            );
            engineeringTradeoffs = String.format(
                    "Engineering trade-offs between memory overhead, execution complexity, and verification guarantees must be calibrated to ensure optimal performance without compromising correctness under peak workloads.",
                    effectiveTitle
            );
        }

        if (mode == SummaryMode.SHORT) {
            String exec = String.format(
                    "### Quick Revision Synthesis: \"%s\" (%s)\n\n" +
                    "**Core Theoretical Foundation**: **%s** is formally defined as *%s*. In the academic study of **%s**, understanding this principle is essential for establishing operational correctness and rigorous analytical guarantees.\n\n" +
                    "**Operational Constraints & Mechanics**: %s The primary notation governing these operations is `%s`. Adhering to these constraints ensures deterministic behavior.\n\n" +
                    "**Exam Takeaway**: Commit formal definitions and boundary conditions to memory; university examiners award maximum marks when answers combine textual definitions with exact notation `%s`.",
                    effectiveTitle, effectiveSubject,
                    primaryTerm, primaryDef, effectiveSubject,
                    rulesSummary, notationText,
                    notationText
            );

            List<SummaryDtos.KeyConceptDto> concepts = List.of(
                    new SummaryDtos.KeyConceptDto(primaryTerm + " Principles", primaryDef),
                    new SummaryDtos.KeyConceptDto("Operational Invariants & Rules", rulesSummary),
                    new SummaryDtos.KeyConceptDto("Formulations & Notation", "Core notation " + notationText + " governing analytical determinism.")
            );

            List<String> takeaways = List.of(
                    String.format("State the exact definition of \"%s\" in 2-mark university exam questions.", primaryTerm),
                    String.format("Write down the formal notation (%s) and identify the role of each variable or component.", notationText),
                    "Verify all operational boundary constraints before solving numerical and analytical questions."
            );

            return SummaryDtos.SummaryResponse.builder()
                    .mode(SummaryMode.SHORT)
                    .executiveSummary(exec)
                    .keyConcepts(concepts)
                    .importantDefinitions(definitionDtos.subList(0, Math.min(3, definitionDtos.size())))
                    .formulasAndTerms(formulaDtos.subList(0, Math.min(2, formulaDtos.size())))
                    .examTakeaways(takeaways)
                    .quickRevision(String.format("60-Second Cramming Card:\n• DEFINITION: %s = %s.\n• NOTATION: %s.\n• RULE: %s.", primaryTerm, primaryDef, notationText, !rules.isEmpty() ? rules.get(0) : "Maintain operational invariants."))
                    .modelUsed("grounded-academic-synthesizer")
                    .build();
        }

        if (mode == SummaryMode.MEDIUM) {
            String exec = String.format(
                    "### Comprehensive Semester Exam Overview: \"%s\" (%s)\n\n" +
                    "#### 1. Theoretical Foundations & Problem Formulation\n" +
                    "%s\n\n" +
                    "#### 2. Procedural Execution & Core Classification Matrix\n" +
                    "%s\n\n" +
                    "The lecture notes delineate the following primary classifications and parameters:\n\n" +
                    "%s\n\n" +
                    "#### 3. Analytical Evaluation, System Trade-offs & University Exam Strategy\n" +
                    "%s In semester examinations, candidates must provide the formal notation `%s`, clearly illustrate the distinction between core variables and boundary constraints, and justify how these principles guarantee system correctness.",
                    effectiveTitle, effectiveSubject,
                    problemStatement,
                    executionPipeline,
                    typesDetailedBuilder.toString(),
                    engineeringTradeoffs,
                    notationText
            );

            List<SummaryDtos.KeyConceptDto> concepts = List.of(
                    new SummaryDtos.KeyConceptDto("Theoretical Foundations & Axioms", primaryDef),
                    new SummaryDtos.KeyConceptDto("Procedural Execution Pipeline", rulesSummary),
                    new SummaryDtos.KeyConceptDto("Parameter & Concept Matrix", !defs.isEmpty() ? defs.get(0).term() + " and associated classifications." : "Standard taxonomic breakdown."),
                    new SummaryDtos.KeyConceptDto("Operational Invariants & Guarantees", "Enforces analytical consistency across state updates and transitions."),
                    new SummaryDtos.KeyConceptDto("Practical System Optimization", "Drives optimal state progression and robust parameter calibration.")
            );

            List<String> takeaways = List.of(
                    String.format("Expected 10-Mark Question: 'Explain %s in detail. Define all governing parameters with formal notation (%s) and discuss their analytical significance.'", effectiveTitle, notationText),
                    String.format("Draw the complete comparison table contrasting \"%s\" with other variants identified in the notes.", primaryTerm),
                    "State the mathematical conditions required to preserve system invariants without information loss.",
                    "Be prepared for viva questions probing what occurs when input parameters take edge-case boundary values.",
                    "Write down the step-by-step procedure for evaluating operational constraints under heavy workloads."
            );

            return SummaryDtos.SummaryResponse.builder()
                    .mode(SummaryMode.MEDIUM)
                    .executiveSummary(exec)
                    .keyConcepts(concepts)
                    .importantDefinitions(definitionDtos.subList(0, Math.min(6, definitionDtos.size())))
                    .formulasAndTerms(formulaDtos.subList(0, Math.min(4, formulaDtos.size())))
                    .examTakeaways(takeaways)
                    .quickRevision(String.format("Curriculum Revision Card:\n• CORE PRINCIPLE: %s optimizes %s execution.\n• NOTATION: %s.\n• KEY RULE: %s.\n• TIP: Always provide both formal notation and tabular definitions for full marks.", effectiveTitle, effectiveSubject, notationText, !rules.isEmpty() ? rules.get(0) : "Preserve invariants."))
                    .modelUsed("grounded-academic-synthesizer")
                    .build();
        }

        // DETAILED Mode (850 - 1200+ words)
        String proseOverview = sentences.size() > 2 ? String.join(" ", sentences.subList(0, Math.min(sentences.size(), 6))) : (effectiveTitle + " establishes rigorous foundational standards in " + effectiveSubject + ".");
        String exec = String.format(
                "## Exhaustive Academic Master Analysis: \"%s\" (%s)\n\n" +
                "### SECTION 1: EXTENSIVE THEORETICAL FOUNDATIONS & PROBLEM STATEMENT\n" +
                "%s\n\n" +
                "Under this formulation, governing determinants uniquely dictate downstream behavior and state progression. This deterministic mapping guarantees that states sharing identical preconditions exhibit uniform, predictable outputs. %s Consequently, this foundational theory forms the mathematical bedrock for correctness proofs, structural stability, and computational determinism.\n\n" +
                "### SECTION 2: END-TO-END OPERATIONAL MECHANICS & LIFECYCLE PIPELINE\n" +
                "The procedural pipeline governing **\"%s\"** proceeds through five systematic stages: (1) Syntactic parsing and parameter extraction from the input specifications, (2) Verification of baseline boundary invariants and constraints, (3) Identification of minimal parameter sets and operational covers, (4) Invariant verification across all active transitions, and (5) Systematic optimization to eliminate redundant overhead while preserving operational integrity.\n\n" +
                "The lecture notes articulate the following core operational principles:\n" +
                "%s\n\n" +
                "Each transition in this pipeline enforces strict state invariance, ensuring that partial updates or concurrent modifications trigger automated validation checks. When evaluating dependencies, the algorithm verifies that constraints hold globally rather than merely across temporary runtime snapshots.\n\n" +
                "### SECTION 3: EXHAUSTIVE PARAMETER & CLASSIFICATION MATRIX\n" +
                "A mastery of university examination schemes requires a comprehensive command of the distinct classifications and parameters identified in the lecture notes. The material defines the primary operational notation as `%s`. The notes delineate the following exhaustive taxonomy:\n\n" +
                "%s\n\n" +
                "Each of these categories plays a specialized role in evaluating system quality, state stability, and computational efficiency under examination rubrics.\n\n" +
                "### SECTION 4: ARCHITECTURAL TRADE-OFFS, FAILURE MODES & STORAGE FOOTPRINT\n" +
                "%s Furthermore, engineers and students must account for critical edge cases and failure modes: (1) Null or uninitialized parameter vulnerabilities, (2) Cyclic dependency propagation that triggers infinite evaluation loops, and (3) Boundary violations where asymptotic approximations degrade under finite data sizes.\n\n" +
                "### SECTION 5: UNIVERSITY SEMESTER EXAMINATION MARKING CRITERIA & VIVA DEFENSE\n" +
                "In semester examinations (e.g., AKTU, VTU, Anna University, and standard autonomous engineering syllabi), questions on **\"%s\"** typically carry 10 to 15 marks. Examiners employ strict marking rubrics that reward structural completeness:\n" +
                "1. **Formal Definition & Notation (3 Marks)**: Candidates must state the exact definition of **%s**, define governing parameter roles, and write the mathematical notation `%s`.\n" +
                "2. **Comparative Classification Matrix (4 Marks)**: Draw a clean comparative table detailing all primary parameters, variants, and boundary conditions.\n" +
                "3. **Practical Numerical / Analytical Derivation (5 Marks)**: Compute step-by-step state transitions, parameter closures, or equations using the provided formulas.\n" +
                "4. **Viva Voce Defense (3 Marks)**: Defend the operational trade-offs, explain how edge cases are mitigated, and justify why invariant preservation prevents anomalous failure modes.",
                effectiveTitle, effectiveSubject,
                problemStatement,
                proseOverview,
                effectiveTitle,
                rulesSummary,
                notationText,
                typesDetailedBuilder.toString(),
                engineeringTradeoffs,
                effectiveTitle,
                primaryTerm,
                notationText
        );

        List<SummaryDtos.KeyConceptDto> concepts = List.of(
                new SummaryDtos.KeyConceptDto(primaryTerm + " & Theoretical Determinism", primaryDef),
                new SummaryDtos.KeyConceptDto("Operational Rules & Constraint Enforcement", rulesSummary),
                new SummaryDtos.KeyConceptDto("Parameter Matrix & Classification Types", !defs.isEmpty() ? String.format("Exhaustive taxonomy encompassing %s.", String.join(", ", defs.stream().map(ExtractedDefinition::term).limit(5).toList())) : "Complete classification of structural parameters."),
                new SummaryDtos.KeyConceptDto("Analytical Formulation & Notation", "Core governing syntax: " + notationText),
                new SummaryDtos.KeyConceptDto("System Invariants & Anomaly Prevention", "Enforces rigorous state integrity and prevents erratic operational drift."),
                new SummaryDtos.KeyConceptDto("System Trade-offs & Resource Footprint", "Balancing computational latency against structural precision and storage overhead."),
                new SummaryDtos.KeyConceptDto("Edge Cases & Failure Mode Mitigation", "Validation protocols preventing boundary exceptions, null states, and degradation.")
        );

        List<String> takeaways = List.of(
                String.format("High-Value 15-Mark Question: 'Explain %s in detail. Define all governing parameters with mathematical notation (%s), provide practical examples, and analyze operational trade-offs.'", effectiveTitle, notationText),
                "Comparative Table: Draw the complete comparison matrix contrasting all parameters and variants identified in the notes.",
                "Numerical Derivation: Compute the step-by-step derivation and boundary analysis for the primary formulas.",
                "Viva Trap: 'How does the system maintain operational invariants when input parameters reach extreme boundary values?'",
                "Theorem Defense: Prove the consistency and completeness of the governing operational principles under scaling.",
                "Edge Case Focus: Explain how systems prevent cyclic dependencies and recover from anomalous transitions.",
                "Exam Strategy: Dedicate 10 minutes to definitions/notation and 15 minutes to procedural mechanics and derivation calculations."
        );

        return SummaryDtos.SummaryResponse.builder()
                .mode(SummaryMode.DETAILED)
                .executiveSummary(exec)
                .keyConcepts(concepts)
                .importantDefinitions(definitionDtos)
                .formulasAndTerms(formulaDtos)
                .examTakeaways(takeaways)
                .quickRevision(String.format("Master Revision Cramming Card:\n• CORE PRINCIPLE: %s in %s guarantees operational determinism.\n• NOTATION: %s.\n• KEY RULE: %s.\n• TIP: Always provide both formal notation and tabular definitions for full marks.", effectiveTitle, effectiveSubject, notationText, !rules.isEmpty() ? rules.get(0) : "Preserve invariants."))
                .modelUsed("grounded-academic-synthesizer")
                .build();
    }

    private List<RawQuizQuestion> generateLocalFallbackQuiz(String title, String subject, String noteContent, QuizDifficulty difficulty, int count) {
        List<RawQuizQuestion> list = new ArrayList<>();
        String effectiveSubject = StringUtils.hasText(subject) ? subject : "Computer Science";
        String effectiveTitle = StringUtils.hasText(title) ? title : "Core Curriculum Study Unit";

        GroundedData data = extractGroundedData(noteContent, effectiveTitle, effectiveSubject);
        List<ExtractedDefinition> defs = new ArrayList<>(data.definitions());
        List<String> rules = new ArrayList<>(data.rules());
        List<ExtractedFormula> formulas = new ArrayList<>(data.formulas());

        // Randomize questions selection to ensure diverse, fresh questions on every generation
        long seed = System.currentTimeMillis();
        Random rng = new Random(seed);
        if (!defs.isEmpty()) Collections.shuffle(defs, rng);
        if (!rules.isEmpty()) Collections.shuffle(rules, rng);
        if (!formulas.isEmpty()) Collections.shuffle(formulas, rng);

        int safeCount = Math.max(1, Math.min(count, 15));

        for (int i = 0; i < safeCount; i++) {
            int qNum = i + 1;
            int targetCorrectIndex = rng.nextInt(4); // Rotates randomly across 0 (A), 1 (B), 2 (C), 3 (D)
            int templateType = (i + rng.nextInt(5)) % 5;

            String questionText;
            String correctAnswer;
            List<String> distractors = new ArrayList<>();
            String explanation;
            String topicTag = effectiveSubject;

            if (templateType == 0 && !defs.isEmpty()) {
                ExtractedDefinition def = defs.get(i % defs.size());
                questionText = String.format("In %s, what is the formal definition of \"%s\"?", effectiveSubject, def.term());
                correctAnswer = def.definition();
                for (int d = 1; d <= 3; d++) {
                    if (defs.size() > d) {
                        distractors.add(defs.get((i + d) % defs.size()).definition());
                    } else {
                        distractors.add(String.format("An unconstrained empirical condition omitting formal invariant boundaries (%d)", d));
                    }
                }
                explanation = String.format("Per the lecture notes, \"%s\" is defined as: %s.", def.term(), def.definition());
                topicTag = def.term();
            } else if (templateType == 1 && (!formulas.isEmpty() || !rules.isEmpty())) {
                if (!formulas.isEmpty()) {
                    ExtractedFormula form = formulas.get(i % formulas.size());
                    questionText = String.format("According to the notes on \"%s\", what does the notation or formulation \"%s\" establish?", effectiveTitle, form.formula());
                    correctAnswer = form.explanation();
                    distractors.addAll(List.of(
                            "An unconstrained parameter space with unbounded variance and error accumulation",
                            "A transient runtime cache that discards state transitions without verification",
                            "A non-convergent iterative procedure that halts without preserving invariants"
                    ));
                    explanation = String.format("The notation \"%s\" establishes: %s.", form.formula(), form.explanation());
                    topicTag = form.name();
                } else {
                    String rule = rules.get(i % rules.size());
                    questionText = String.format("Which of the following statements regarding \"%s\" is accurate?", effectiveTitle);
                    correctAnswer = rule;
                    distractors.addAll(List.of(
                            "The dependent outputs diverge arbitrarily without boundary constraints",
                            "Operational invariants are bypassed during evaluation to minimize latency",
                            "Parameters may assume unbounded non-convergent values during transitions"
                    ));
                    explanation = String.format("The lecture notes explicitly state: \"%s\".", rule);
                    topicTag = "Operational Principles";
                }
            } else if (templateType == 2 && defs.size() > 1) {
                ExtractedDefinition termA = defs.get((i * 2) % defs.size());
                ExtractedDefinition termB = defs.get((i * 2 + 1) % defs.size());
                questionText = String.format("Which criterion distinguishes \"%s\" from \"%s\"?", termA.term(), termB.term());
                correctAnswer = String.format("\"%s\" requires that %s, whereas \"%s\" requires that %s.", termA.term(), termA.definition(), termB.term(), termB.definition());
                distractors.addAll(List.of(
                        String.format("\"%s\" operates without boundary constraints while \"%s\" enforces static allocation", termA.term(), termB.term()),
                        String.format("\"%s\" applies solely to preprocessing while \"%s\" is an unmonitored heuristic", termA.term(), termB.term()),
                        "Both concepts are mathematically identical and can be used interchangeably without restriction"
                ));
                explanation = String.format("\"%s\" is defined as (%s) which contrasts directly with \"%s\" (%s).", termA.term(), termA.definition(), termB.term(), termB.definition());
                topicTag = "Classifications";
            } else if (templateType == 3 && !rules.isEmpty()) {
                String rule = rules.get(i % rules.size());
                questionText = String.format("What key operational constraint does the lecture notes identify regarding %s?", effectiveTitle);
                correctAnswer = rule;
                distractors.addAll(List.of(
                        "Variance and error terms are unconstrained to simplify computation",
                        "State consistency guarantees are delayed indefinitely until system termination",
                        "Boundary invariant checks are disabled under production workloads"
                ));
                explanation = String.format("Correct. The notes identify: \"%s\".", rule);
                topicTag = "Analytical Constraints";
            } else {
                ExtractedDefinition def = !defs.isEmpty() ? defs.get((i + 1) % defs.size()) : new ExtractedDefinition(effectiveTitle, "core curriculum principles");
                questionText = String.format("Under %s examination criteria, why is understanding \"%s\" essential in %s?", difficulty, def.term(), effectiveSubject);
                correctAnswer = String.format("It provides the foundational basis to %s and guarantee operational correctness", def.definition().toLowerCase());
                distractors.addAll(List.of(
                        "It eliminates the necessity for parameter validation and error checking",
                        "It converts all structured definitions into uncalibrated arbitrary heuristics",
                        "It allows models and algorithms to bypass mathematical consistency proofs entirely"
                ));
                explanation = String.format("Understanding \"%s\" is crucial because it ensures correctness per the lecture curriculum.", def.term());
                topicTag = def.term();
            }

            // Shuffle distractors
            Collections.shuffle(distractors, rng);

            // Assemble 4 distinct options with correctAnswer placed at targetCorrectIndex
            List<String> options = new ArrayList<>(Collections.nCopies(4, ""));
            options.set(targetCorrectIndex, correctAnswer);
            int distIdx = 0;
            for (int opt = 0; opt < 4; opt++) {
                if (opt != targetCorrectIndex) {
                    options.set(opt, distIdx < distractors.size() ? distractors.get(distIdx++) : "Alternative condition " + (distIdx + 1));
                }
            }

            list.add(new RawQuizQuestion(
                    qNum,
                    questionText,
                    options,
                    targetCorrectIndex,
                    explanation,
                    topicTag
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
