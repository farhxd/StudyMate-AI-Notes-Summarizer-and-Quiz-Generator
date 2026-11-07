// Source code is decompiled from a .class file using FernFlower decompiler (from Intellij IDEA).
package com.studymate.dto;

import com.studymate.model.SummaryMode;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.OffsetDateTime;
import java.util.List;
import lombok.Generated;

public class SummaryDtos {
   public SummaryDtos() {
   }

   public static class GenerateSummaryRequest {
      private @NotBlank(
   message = "Note ID is required"
) String noteId;
      private @NotNull(
   message = "Summary mode is required"
) SummaryMode mode;

      @Generated
      public String getNoteId() {
         return this.noteId;
      }

      @Generated
      public SummaryMode getMode() {
         return this.mode;
      }

      @Generated
      public void setNoteId(final String noteId) {
         this.noteId = noteId;
      }

      @Generated
      public void setMode(final SummaryMode mode) {
         this.mode = mode;
      }

      @Generated
      public boolean equals(final Object o) {
         if (o == this) {
            return true;
         } else if (!(o instanceof GenerateSummaryRequest)) {
            return false;
         } else {
            GenerateSummaryRequest other = (GenerateSummaryRequest)o;
            if (!other.canEqual(this)) {
               return false;
            } else {
               Object this$noteId = this.getNoteId();
               Object other$noteId = other.getNoteId();
               if (this$noteId == null) {
                  if (other$noteId != null) {
                     return false;
                  }
               } else if (!this$noteId.equals(other$noteId)) {
                  return false;
               }

               Object this$mode = this.getMode();
               Object other$mode = other.getMode();
               if (this$mode == null) {
                  if (other$mode != null) {
                     return false;
                  }
               } else if (!this$mode.equals(other$mode)) {
                  return false;
               }

               return true;
            }
         }
      }

      @Generated
      protected boolean canEqual(final Object other) {
         return other instanceof GenerateSummaryRequest;
      }

      @Generated
      public int hashCode() {
         int PRIME = 59;
         int result = 1;
         Object $noteId = this.getNoteId();
         result = result * 59 + ($noteId == null ? 43 : $noteId.hashCode());
         Object $mode = this.getMode();
         result = result * 59 + ($mode == null ? 43 : $mode.hashCode());
         return result;
      }

      @Generated
      public String toString() {
         String var10000 = this.getNoteId();
         return "SummaryDtos.GenerateSummaryRequest(noteId=" + var10000 + ", mode=" + String.valueOf(this.getMode()) + ")";
      }

      @Generated
      public GenerateSummaryRequest() {
      }

      @Generated
      public GenerateSummaryRequest(final String noteId, final SummaryMode mode) {
         this.noteId = noteId;
         this.mode = mode;
      }
   }

   public static class KeyConceptDto {
      private String title;
      private String description;

      @Generated
      public static KeyConceptDtoBuilder builder() {
         return new KeyConceptDtoBuilder();
      }

      @Generated
      public String getTitle() {
         return this.title;
      }

      @Generated
      public String getDescription() {
         return this.description;
      }

      @Generated
      public void setTitle(final String title) {
         this.title = title;
      }

      @Generated
      public void setDescription(final String description) {
         this.description = description;
      }

      @Generated
      public boolean equals(final Object o) {
         if (o == this) {
            return true;
         } else if (!(o instanceof KeyConceptDto)) {
            return false;
         } else {
            KeyConceptDto other = (KeyConceptDto)o;
            if (!other.canEqual(this)) {
               return false;
            } else {
               Object this$title = this.getTitle();
               Object other$title = other.getTitle();
               if (this$title == null) {
                  if (other$title != null) {
                     return false;
                  }
               } else if (!this$title.equals(other$title)) {
                  return false;
               }

               Object this$description = this.getDescription();
               Object other$description = other.getDescription();
               if (this$description == null) {
                  if (other$description != null) {
                     return false;
                  }
               } else if (!this$description.equals(other$description)) {
                  return false;
               }

               return true;
            }
         }
      }

      @Generated
      protected boolean canEqual(final Object other) {
         return other instanceof KeyConceptDto;
      }

      @Generated
      public int hashCode() {
         int PRIME = 59;
         int result = 1;
         Object $title = this.getTitle();
         result = result * 59 + ($title == null ? 43 : $title.hashCode());
         Object $description = this.getDescription();
         result = result * 59 + ($description == null ? 43 : $description.hashCode());
         return result;
      }

      @Generated
      public String toString() {
         String var10000 = this.getTitle();
         return "SummaryDtos.KeyConceptDto(title=" + var10000 + ", description=" + this.getDescription() + ")";
      }

      @Generated
      public KeyConceptDto() {
      }

      @Generated
      public KeyConceptDto(final String title, final String description) {
         this.title = title;
         this.description = description;
      }

      @Generated
      public static class KeyConceptDtoBuilder {
         @Generated
         private String title;
         @Generated
         private String description;

         @Generated
         KeyConceptDtoBuilder() {
         }

         @Generated
         public KeyConceptDtoBuilder title(final String title) {
            this.title = title;
            return this;
         }

         @Generated
         public KeyConceptDtoBuilder description(final String description) {
            this.description = description;
            return this;
         }

         @Generated
         public KeyConceptDto build() {
            return new KeyConceptDto(this.title, this.description);
         }

         @Generated
         public String toString() {
            return "SummaryDtos.KeyConceptDto.KeyConceptDtoBuilder(title=" + this.title + ", description=" + this.description + ")";
         }
      }
   }

   public static class DefinitionItemDto {
      private String term;
      private String definition;

      @Generated
      public static DefinitionItemDtoBuilder builder() {
         return new DefinitionItemDtoBuilder();
      }

      @Generated
      public String getTerm() {
         return this.term;
      }

      @Generated
      public String getDefinition() {
         return this.definition;
      }

      @Generated
      public void setTerm(final String term) {
         this.term = term;
      }

      @Generated
      public void setDefinition(final String definition) {
         this.definition = definition;
      }

      @Generated
      public boolean equals(final Object o) {
         if (o == this) {
            return true;
         } else if (!(o instanceof DefinitionItemDto)) {
            return false;
         } else {
            DefinitionItemDto other = (DefinitionItemDto)o;
            if (!other.canEqual(this)) {
               return false;
            } else {
               Object this$term = this.getTerm();
               Object other$term = other.getTerm();
               if (this$term == null) {
                  if (other$term != null) {
                     return false;
                  }
               } else if (!this$term.equals(other$term)) {
                  return false;
               }

               Object this$definition = this.getDefinition();
               Object other$definition = other.getDefinition();
               if (this$definition == null) {
                  if (other$definition != null) {
                     return false;
                  }
               } else if (!this$definition.equals(other$definition)) {
                  return false;
               }

               return true;
            }
         }
      }

      @Generated
      protected boolean canEqual(final Object other) {
         return other instanceof DefinitionItemDto;
      }

      @Generated
      public int hashCode() {
         int PRIME = 59;
         int result = 1;
         Object $term = this.getTerm();
         result = result * 59 + ($term == null ? 43 : $term.hashCode());
         Object $definition = this.getDefinition();
         result = result * 59 + ($definition == null ? 43 : $definition.hashCode());
         return result;
      }

      @Generated
      public String toString() {
         String var10000 = this.getTerm();
         return "SummaryDtos.DefinitionItemDto(term=" + var10000 + ", definition=" + this.getDefinition() + ")";
      }

      @Generated
      public DefinitionItemDto() {
      }

      @Generated
      public DefinitionItemDto(final String term, final String definition) {
         this.term = term;
         this.definition = definition;
      }

      @Generated
      public static class DefinitionItemDtoBuilder {
         @Generated
         private String term;
         @Generated
         private String definition;

         @Generated
         DefinitionItemDtoBuilder() {
         }

         @Generated
         public DefinitionItemDtoBuilder term(final String term) {
            this.term = term;
            return this;
         }

         @Generated
         public DefinitionItemDtoBuilder definition(final String definition) {
            this.definition = definition;
            return this;
         }

         @Generated
         public DefinitionItemDto build() {
            return new DefinitionItemDto(this.term, this.definition);
         }

         @Generated
         public String toString() {
            return "SummaryDtos.DefinitionItemDto.DefinitionItemDtoBuilder(term=" + this.term + ", definition=" + this.definition + ")";
         }
      }
   }

   public static class FormulaOrTermDto {
      private String name;
      private String formulaOrSyntax;
      private String explanation;

      @Generated
      public static FormulaOrTermDtoBuilder builder() {
         return new FormulaOrTermDtoBuilder();
      }

      @Generated
      public String getName() {
         return this.name;
      }

      @Generated
      public String getFormulaOrSyntax() {
         return this.formulaOrSyntax;
      }

      @Generated
      public String getExplanation() {
         return this.explanation;
      }

      @Generated
      public void setName(final String name) {
         this.name = name;
      }

      @Generated
      public void setFormulaOrSyntax(final String formulaOrSyntax) {
         this.formulaOrSyntax = formulaOrSyntax;
      }

      @Generated
      public void setExplanation(final String explanation) {
         this.explanation = explanation;
      }

      @Generated
      public boolean equals(final Object o) {
         if (o == this) {
            return true;
         } else if (!(o instanceof FormulaOrTermDto)) {
            return false;
         } else {
            FormulaOrTermDto other = (FormulaOrTermDto)o;
            if (!other.canEqual(this)) {
               return false;
            } else {
               Object this$name = this.getName();
               Object other$name = other.getName();
               if (this$name == null) {
                  if (other$name != null) {
                     return false;
                  }
               } else if (!this$name.equals(other$name)) {
                  return false;
               }

               Object this$formulaOrSyntax = this.getFormulaOrSyntax();
               Object other$formulaOrSyntax = other.getFormulaOrSyntax();
               if (this$formulaOrSyntax == null) {
                  if (other$formulaOrSyntax != null) {
                     return false;
                  }
               } else if (!this$formulaOrSyntax.equals(other$formulaOrSyntax)) {
                  return false;
               }

               Object this$explanation = this.getExplanation();
               Object other$explanation = other.getExplanation();
               if (this$explanation == null) {
                  if (other$explanation != null) {
                     return false;
                  }
               } else if (!this$explanation.equals(other$explanation)) {
                  return false;
               }

               return true;
            }
         }
      }

      @Generated
      protected boolean canEqual(final Object other) {
         return other instanceof FormulaOrTermDto;
      }

      @Generated
      public int hashCode() {
         int PRIME = 59;
         int result = 1;
         Object $name = this.getName();
         result = result * 59 + ($name == null ? 43 : $name.hashCode());
         Object $formulaOrSyntax = this.getFormulaOrSyntax();
         result = result * 59 + ($formulaOrSyntax == null ? 43 : $formulaOrSyntax.hashCode());
         Object $explanation = this.getExplanation();
         result = result * 59 + ($explanation == null ? 43 : $explanation.hashCode());
         return result;
      }

      @Generated
      public String toString() {
         String var10000 = this.getName();
         return "SummaryDtos.FormulaOrTermDto(name=" + var10000 + ", formulaOrSyntax=" + this.getFormulaOrSyntax() + ", explanation=" + this.getExplanation() + ")";
      }

      @Generated
      public FormulaOrTermDto() {
      }

      @Generated
      public FormulaOrTermDto(final String name, final String formulaOrSyntax, final String explanation) {
         this.name = name;
         this.formulaOrSyntax = formulaOrSyntax;
         this.explanation = explanation;
      }

      @Generated
      public static class FormulaOrTermDtoBuilder {
         @Generated
         private String name;
         @Generated
         private String formulaOrSyntax;
         @Generated
         private String explanation;

         @Generated
         FormulaOrTermDtoBuilder() {
         }

         @Generated
         public FormulaOrTermDtoBuilder name(final String name) {
            this.name = name;
            return this;
         }

         @Generated
         public FormulaOrTermDtoBuilder formulaOrSyntax(final String formulaOrSyntax) {
            this.formulaOrSyntax = formulaOrSyntax;
            return this;
         }

         @Generated
         public FormulaOrTermDtoBuilder explanation(final String explanation) {
            this.explanation = explanation;
            return this;
         }

         @Generated
         public FormulaOrTermDto build() {
            return new FormulaOrTermDto(this.name, this.formulaOrSyntax, this.explanation);
         }

         @Generated
         public String toString() {
            return "SummaryDtos.FormulaOrTermDto.FormulaOrTermDtoBuilder(name=" + this.name + ", formulaOrSyntax=" + this.formulaOrSyntax + ", explanation=" + this.explanation + ")";
         }
      }
   }

   public static class SummaryResponse {
      private String id;
      private String noteId;
      private String userId;
      private SummaryMode mode;
      private String executiveSummary;
      private List<KeyConceptDto> keyConcepts;
      private List<DefinitionItemDto> importantDefinitions;
      private List<FormulaOrTermDto> formulasAndTerms;
      private List<String> examTakeaways;
      private String quickRevision;
      private String limitationsNote;
      private String modelUsed;
      private OffsetDateTime createdAt;

      @Generated
      public static SummaryResponseBuilder builder() {
         return new SummaryResponseBuilder();
      }

      @Generated
      public String getId() {
         return this.id;
      }

      @Generated
      public String getNoteId() {
         return this.noteId;
      }

      @Generated
      public String getUserId() {
         return this.userId;
      }

      @Generated
      public SummaryMode getMode() {
         return this.mode;
      }

      @Generated
      public String getExecutiveSummary() {
         return this.executiveSummary;
      }

      @Generated
      public List<KeyConceptDto> getKeyConcepts() {
         return this.keyConcepts;
      }

      @Generated
      public List<DefinitionItemDto> getImportantDefinitions() {
         return this.importantDefinitions;
      }

      @Generated
      public List<FormulaOrTermDto> getFormulasAndTerms() {
         return this.formulasAndTerms;
      }

      @Generated
      public List<String> getExamTakeaways() {
         return this.examTakeaways;
      }

      @Generated
      public String getQuickRevision() {
         return this.quickRevision;
      }

      @Generated
      public String getLimitationsNote() {
         return this.limitationsNote;
      }

      @Generated
      public String getModelUsed() {
         return this.modelUsed;
      }

      @Generated
      public OffsetDateTime getCreatedAt() {
         return this.createdAt;
      }

      @Generated
      public void setId(final String id) {
         this.id = id;
      }

      @Generated
      public void setNoteId(final String noteId) {
         this.noteId = noteId;
      }

      @Generated
      public void setUserId(final String userId) {
         this.userId = userId;
      }

      @Generated
      public void setMode(final SummaryMode mode) {
         this.mode = mode;
      }

      @Generated
      public void setExecutiveSummary(final String executiveSummary) {
         this.executiveSummary = executiveSummary;
      }

      @Generated
      public void setKeyConcepts(final List<KeyConceptDto> keyConcepts) {
         this.keyConcepts = keyConcepts;
      }

      @Generated
      public void setImportantDefinitions(final List<DefinitionItemDto> importantDefinitions) {
         this.importantDefinitions = importantDefinitions;
      }

      @Generated
      public void setFormulasAndTerms(final List<FormulaOrTermDto> formulasAndTerms) {
         this.formulasAndTerms = formulasAndTerms;
      }

      @Generated
      public void setExamTakeaways(final List<String> examTakeaways) {
         this.examTakeaways = examTakeaways;
      }

      @Generated
      public void setQuickRevision(final String quickRevision) {
         this.quickRevision = quickRevision;
      }

      @Generated
      public void setLimitationsNote(final String limitationsNote) {
         this.limitationsNote = limitationsNote;
      }

      @Generated
      public void setModelUsed(final String modelUsed) {
         this.modelUsed = modelUsed;
      }

      @Generated
      public void setCreatedAt(final OffsetDateTime createdAt) {
         this.createdAt = createdAt;
      }

      @Generated
      public boolean equals(final Object o) {
         if (o == this) {
            return true;
         } else if (!(o instanceof SummaryResponse)) {
            return false;
         } else {
            SummaryResponse other = (SummaryResponse)o;
            if (!other.canEqual(this)) {
               return false;
            } else {
               Object this$id = this.getId();
               Object other$id = other.getId();
               if (this$id == null) {
                  if (other$id != null) {
                     return false;
                  }
               } else if (!this$id.equals(other$id)) {
                  return false;
               }

               Object this$noteId = this.getNoteId();
               Object other$noteId = other.getNoteId();
               if (this$noteId == null) {
                  if (other$noteId != null) {
                     return false;
                  }
               } else if (!this$noteId.equals(other$noteId)) {
                  return false;
               }

               Object this$userId = this.getUserId();
               Object other$userId = other.getUserId();
               if (this$userId == null) {
                  if (other$userId != null) {
                     return false;
                  }
               } else if (!this$userId.equals(other$userId)) {
                  return false;
               }

               Object this$mode = this.getMode();
               Object other$mode = other.getMode();
               if (this$mode == null) {
                  if (other$mode != null) {
                     return false;
                  }
               } else if (!this$mode.equals(other$mode)) {
                  return false;
               }

               Object this$executiveSummary = this.getExecutiveSummary();
               Object other$executiveSummary = other.getExecutiveSummary();
               if (this$executiveSummary == null) {
                  if (other$executiveSummary != null) {
                     return false;
                  }
               } else if (!this$executiveSummary.equals(other$executiveSummary)) {
                  return false;
               }

               Object this$keyConcepts = this.getKeyConcepts();
               Object other$keyConcepts = other.getKeyConcepts();
               if (this$keyConcepts == null) {
                  if (other$keyConcepts != null) {
                     return false;
                  }
               } else if (!this$keyConcepts.equals(other$keyConcepts)) {
                  return false;
               }

               Object this$importantDefinitions = this.getImportantDefinitions();
               Object other$importantDefinitions = other.getImportantDefinitions();
               if (this$importantDefinitions == null) {
                  if (other$importantDefinitions != null) {
                     return false;
                  }
               } else if (!this$importantDefinitions.equals(other$importantDefinitions)) {
                  return false;
               }

               Object this$formulasAndTerms = this.getFormulasAndTerms();
               Object other$formulasAndTerms = other.getFormulasAndTerms();
               if (this$formulasAndTerms == null) {
                  if (other$formulasAndTerms != null) {
                     return false;
                  }
               } else if (!this$formulasAndTerms.equals(other$formulasAndTerms)) {
                  return false;
               }

               Object this$examTakeaways = this.getExamTakeaways();
               Object other$examTakeaways = other.getExamTakeaways();
               if (this$examTakeaways == null) {
                  if (other$examTakeaways != null) {
                     return false;
                  }
               } else if (!this$examTakeaways.equals(other$examTakeaways)) {
                  return false;
               }

               Object this$quickRevision = this.getQuickRevision();
               Object other$quickRevision = other.getQuickRevision();
               if (this$quickRevision == null) {
                  if (other$quickRevision != null) {
                     return false;
                  }
               } else if (!this$quickRevision.equals(other$quickRevision)) {
                  return false;
               }

               Object this$limitationsNote = this.getLimitationsNote();
               Object other$limitationsNote = other.getLimitationsNote();
               if (this$limitationsNote == null) {
                  if (other$limitationsNote != null) {
                     return false;
                  }
               } else if (!this$limitationsNote.equals(other$limitationsNote)) {
                  return false;
               }

               Object this$modelUsed = this.getModelUsed();
               Object other$modelUsed = other.getModelUsed();
               if (this$modelUsed == null) {
                  if (other$modelUsed != null) {
                     return false;
                  }
               } else if (!this$modelUsed.equals(other$modelUsed)) {
                  return false;
               }

               Object this$createdAt = this.getCreatedAt();
               Object other$createdAt = other.getCreatedAt();
               if (this$createdAt == null) {
                  if (other$createdAt != null) {
                     return false;
                  }
               } else if (!this$createdAt.equals(other$createdAt)) {
                  return false;
               }

               return true;
            }
         }
      }

      @Generated
      protected boolean canEqual(final Object other) {
         return other instanceof SummaryResponse;
      }

      @Generated
      public int hashCode() {
         int PRIME = 59;
         int result = 1;
         Object $id = this.getId();
         result = result * 59 + ($id == null ? 43 : $id.hashCode());
         Object $noteId = this.getNoteId();
         result = result * 59 + ($noteId == null ? 43 : $noteId.hashCode());
         Object $userId = this.getUserId();
         result = result * 59 + ($userId == null ? 43 : $userId.hashCode());
         Object $mode = this.getMode();
         result = result * 59 + ($mode == null ? 43 : $mode.hashCode());
         Object $executiveSummary = this.getExecutiveSummary();
         result = result * 59 + ($executiveSummary == null ? 43 : $executiveSummary.hashCode());
         Object $keyConcepts = this.getKeyConcepts();
         result = result * 59 + ($keyConcepts == null ? 43 : $keyConcepts.hashCode());
         Object $importantDefinitions = this.getImportantDefinitions();
         result = result * 59 + ($importantDefinitions == null ? 43 : $importantDefinitions.hashCode());
         Object $formulasAndTerms = this.getFormulasAndTerms();
         result = result * 59 + ($formulasAndTerms == null ? 43 : $formulasAndTerms.hashCode());
         Object $examTakeaways = this.getExamTakeaways();
         result = result * 59 + ($examTakeaways == null ? 43 : $examTakeaways.hashCode());
         Object $quickRevision = this.getQuickRevision();
         result = result * 59 + ($quickRevision == null ? 43 : $quickRevision.hashCode());
         Object $limitationsNote = this.getLimitationsNote();
         result = result * 59 + ($limitationsNote == null ? 43 : $limitationsNote.hashCode());
         Object $modelUsed = this.getModelUsed();
         result = result * 59 + ($modelUsed == null ? 43 : $modelUsed.hashCode());
         Object $createdAt = this.getCreatedAt();
         result = result * 59 + ($createdAt == null ? 43 : $createdAt.hashCode());
         return result;
      }

      @Generated
      public String toString() {
         String var10000 = this.getId();
         return "SummaryDtos.SummaryResponse(id=" + var10000 + ", noteId=" + this.getNoteId() + ", userId=" + this.getUserId() + ", mode=" + String.valueOf(this.getMode()) + ", executiveSummary=" + this.getExecutiveSummary() + ", keyConcepts=" + String.valueOf(this.getKeyConcepts()) + ", importantDefinitions=" + String.valueOf(this.getImportantDefinitions()) + ", formulasAndTerms=" + String.valueOf(this.getFormulasAndTerms()) + ", examTakeaways=" + String.valueOf(this.getExamTakeaways()) + ", quickRevision=" + this.getQuickRevision() + ", limitationsNote=" + this.getLimitationsNote() + ", modelUsed=" + this.getModelUsed() + ", createdAt=" + String.valueOf(this.getCreatedAt()) + ")";
      }

      @Generated
      public SummaryResponse() {
      }

      @Generated
      public SummaryResponse(final String id, final String noteId, final String userId, final SummaryMode mode, final String executiveSummary, final List<KeyConceptDto> keyConcepts, final List<DefinitionItemDto> importantDefinitions, final List<FormulaOrTermDto> formulasAndTerms, final List<String> examTakeaways, final String quickRevision, final String limitationsNote, final String modelUsed, final OffsetDateTime createdAt) {
         this.id = id;
         this.noteId = noteId;
         this.userId = userId;
         this.mode = mode;
         this.executiveSummary = executiveSummary;
         this.keyConcepts = keyConcepts;
         this.importantDefinitions = importantDefinitions;
         this.formulasAndTerms = formulasAndTerms;
         this.examTakeaways = examTakeaways;
         this.quickRevision = quickRevision;
         this.limitationsNote = limitationsNote;
         this.modelUsed = modelUsed;
         this.createdAt = createdAt;
      }

      @Generated
      public static class SummaryResponseBuilder {
         @Generated
         private String id;
         @Generated
         private String noteId;
         @Generated
         private String userId;
         @Generated
         private SummaryMode mode;
         @Generated
         private String executiveSummary;
         @Generated
         private List<KeyConceptDto> keyConcepts;
         @Generated
         private List<DefinitionItemDto> importantDefinitions;
         @Generated
         private List<FormulaOrTermDto> formulasAndTerms;
         @Generated
         private List<String> examTakeaways;
         @Generated
         private String quickRevision;
         @Generated
         private String limitationsNote;
         @Generated
         private String modelUsed;
         @Generated
         private OffsetDateTime createdAt;

         @Generated
         SummaryResponseBuilder() {
         }

         @Generated
         public SummaryResponseBuilder id(final String id) {
            this.id = id;
            return this;
         }

         @Generated
         public SummaryResponseBuilder noteId(final String noteId) {
            this.noteId = noteId;
            return this;
         }

         @Generated
         public SummaryResponseBuilder userId(final String userId) {
            this.userId = userId;
            return this;
         }

         @Generated
         public SummaryResponseBuilder mode(final SummaryMode mode) {
            this.mode = mode;
            return this;
         }

         @Generated
         public SummaryResponseBuilder executiveSummary(final String executiveSummary) {
            this.executiveSummary = executiveSummary;
            return this;
         }

         @Generated
         public SummaryResponseBuilder keyConcepts(final List<KeyConceptDto> keyConcepts) {
            this.keyConcepts = keyConcepts;
            return this;
         }

         @Generated
         public SummaryResponseBuilder importantDefinitions(final List<DefinitionItemDto> importantDefinitions) {
            this.importantDefinitions = importantDefinitions;
            return this;
         }

         @Generated
         public SummaryResponseBuilder formulasAndTerms(final List<FormulaOrTermDto> formulasAndTerms) {
            this.formulasAndTerms = formulasAndTerms;
            return this;
         }

         @Generated
         public SummaryResponseBuilder examTakeaways(final List<String> examTakeaways) {
            this.examTakeaways = examTakeaways;
            return this;
         }

         @Generated
         public SummaryResponseBuilder quickRevision(final String quickRevision) {
            this.quickRevision = quickRevision;
            return this;
         }

         @Generated
         public SummaryResponseBuilder limitationsNote(final String limitationsNote) {
            this.limitationsNote = limitationsNote;
            return this;
         }

         @Generated
         public SummaryResponseBuilder modelUsed(final String modelUsed) {
            this.modelUsed = modelUsed;
            return this;
         }

         @Generated
         public SummaryResponseBuilder createdAt(final OffsetDateTime createdAt) {
            this.createdAt = createdAt;
            return this;
         }

         @Generated
         public SummaryResponse build() {
            return new SummaryResponse(this.id, this.noteId, this.userId, this.mode, this.executiveSummary, this.keyConcepts, this.importantDefinitions, this.formulasAndTerms, this.examTakeaways, this.quickRevision, this.limitationsNote, this.modelUsed, this.createdAt);
         }

         @Generated
         public String toString() {
            String var10000 = this.id;
            return "SummaryDtos.SummaryResponse.SummaryResponseBuilder(id=" + var10000 + ", noteId=" + this.noteId + ", userId=" + this.userId + ", mode=" + String.valueOf(this.mode) + ", executiveSummary=" + this.executiveSummary + ", keyConcepts=" + String.valueOf(this.keyConcepts) + ", importantDefinitions=" + String.valueOf(this.importantDefinitions) + ", formulasAndTerms=" + String.valueOf(this.formulasAndTerms) + ", examTakeaways=" + String.valueOf(this.examTakeaways) + ", quickRevision=" + this.quickRevision + ", limitationsNote=" + this.limitationsNote + ", modelUsed=" + this.modelUsed + ", createdAt=" + String.valueOf(this.createdAt) + ")";
         }
      }
   }
}
