# Generation Stage Documentation (Step 8)

This document describes the Content Generation stage implemented in Step 8 of the CCA system.

## 1. Assumptions

1. This implementation is a **deterministic baseline**. No LLM/AI API calls are used.
2. **Future upgrade MUST include LLM-based generation layer.** Current prompt templates are used as rule engines and will directly convert to LLM prompts.
3. Previous layers (DB schema, Analysis, Planning) are treated as fixed constraints — no changes made.
4. `content_briefs.brief_data` JSONB contains structured data from `BriefBuilder`.
5. `channel_drafts` table schema is used as-is with no migrations.

### Known Limitations (Deterministic Baseline)

- Expression repetition across generated content
- Limited content diversity
- Channel outputs differ in format but shared content core is similar
- These limitations are architectural trade-offs for stability and are resolved by LLM integration

## 2. Architecture: 2-Step Pipeline

```
content_brief
  → generateMasterContent()       [Step 1: master.prompt.ts rules]
  → QualityGate.validate()        [Grounding + Duplication check]
  → transformers[]                [Step 2: channel prompt rules]
  → QualityGate.checkDuplication() [Per-channel verification]  
  → DraftSchemaValidator          [JSON structure validation]
  → channel_drafts[] (DB INSERT)
  → audit_logs (CREATE_DRAFT)
```

### MasterContent (Intermediate Layer)

All briefs are first converted to a `MasterContent` representation that:
- Preserves all source references
- Restructures meaning (no verbatim copy)
- Applies analytical tone per `master.prompt.ts`
- Propagates confidence scores and risk notes

### Channel Transformers (4 independent files)

| Transformer | Channel | Key Output |
|-------------|---------|------------|
| `youtube.transformer.ts` | YouTube | 5 titles, 3 scripts, scene breakdown, narration |
| `instagram.transformer.ts` | Instagram | 1s hook, 30s script, caption, subtitles |
| `blog.transformer.ts` | Blog | SEO title, h1/h2/h3, body, FAQ |
| `website.transformer.ts` | Website | Summary box, CTA, FAQ schema, JSON-LD |

Each transformer imports and references its prompt template as a rule engine.

## 3. Quality & Safety Rules (Implemented)

| Rule | Implementation | Module |
|------|---------------|--------|
| Duplication Check | Token similarity (Jaccard-like, threshold 0.7) | `quality-gate.ts` |
| Source Grounding | masterRefs ⊆ briefSources subset check | `quality-gate.ts` |
| Confidence Adjustment | shallow: 0, medium: -0.5, deep: -1.0 | `quality-gate.ts` |
| Schema Validation | Channel-specific required keys check | `draft-schema-validator.ts` |

## 4. API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/generation/run` | Batch generation for all pending briefs |
| POST | `/api/generation/brief/:briefId` | Generate drafts for specific brief |
| GET | `/api/generation/brief/:briefId/drafts` | List drafts for a brief |
| GET | `/api/generation/drafts/:id` | Get draft detail |

## 5. Changed Files

| Status | File |
|--------|------|
| NEW | `apps/api/src/lib/generation.types.ts` |
| NEW | `apps/api/src/lib/quality-gate.ts` |
| NEW | `apps/api/src/lib/draft-schema-validator.ts` |
| NEW | `packages/prompt-templates/master.prompt.ts` |
| NEW | `packages/prompt-templates/youtube.prompt.ts` |
| NEW | `packages/prompt-templates/instagram.prompt.ts` |
| NEW | `packages/prompt-templates/blog.prompt.ts` |
| NEW | `packages/prompt-templates/website.prompt.ts` |
| NEW | `apps/api/src/services/generation/transformers/youtube.transformer.ts` |
| NEW | `apps/api/src/services/generation/transformers/instagram.transformer.ts` |
| NEW | `apps/api/src/services/generation/transformers/blog.transformer.ts` |
| NEW | `apps/api/src/services/generation/transformers/website.transformer.ts` |
| NEW | `apps/api/src/services/generation/generation.service.ts` |
| NEW | `apps/api/src/controllers/generation.controller.ts` |
| NEW | `apps/api/src/routes/generation.routes.ts` |
| MODIFY | `apps/api/src/routes/index.ts` |
| NEW | `apps/api/src/services/generation/generation.test.ts` |
| NEW | `apps/api/src/services/GENERATION_DOC.md` (this file) |

## 6. Tests Added

| Category | Count | What is verified |
|----------|-------|-----------------|
| Contract Tests | 44 | ChannelDraft required field presence for all 4 channels |
| Transformation Tests | 9 | MasterContent generation + 4-channel coverage |
| Propagation Tests | 12 | source_references, confidence_score, risk_notes preserved |
| Channel Compliance | 20 | YouTube scripts, Instagram hook, Blog headings, Website json_ld |
| Quality Gate Tests | 13 | Duplication, grounding, confidence, schema validation |

## 7. Manual Verification Steps

1. Run `POST /api/generation/run` → verify `processedCount > 0`
2. Run `GET /api/generation/brief/{briefId}/drafts` → verify 4 channel drafts
3. Check each draft's `draft_structure` for channel-specific keys
4. Verify `source_references`, `confidence_score`, `risk_notes` in `_metadata`
5. Verify `estimated_length` is structured `{ seconds?, words?, label }`
6. Check `audit_logs` for `CREATE_DRAFT` entries
7. Verify no verbatim copy of original brief text in generated content

## 8. Pass/Fail Checklist

- [ ] MasterContent intermediate layer generated
- [ ] YouTube: scripts (short/med/long), scene_breakdown, 5 titles
- [ ] Instagram: hook_1s, short_script, hashtags (15-20)
- [ ] Blog: seo_title, headings (h1/h2/h3), faq
- [ ] Website: summary_box, cta, json_ld, faq_schema
- [ ] source_references propagation
- [ ] confidence_score propagation with adjustment
- [ ] risk_notes propagation with expansion
- [ ] QualityGate duplication check operational
- [ ] QualityGate source grounding check operational
- [ ] DraftSchemaValidator JSON check operational
- [ ] estimated_length as structured object
- [ ] Transformers reference prompt templates
- [ ] Audit logs recorded
- [ ] Batch and individual APIs respond correctly
- [ ] 4 transformers in separate files

## 9. What is Intentionally NOT Implemented

1. **Review Queue Workflow**: No auto-injection into `review_queue_items`
2. **Publishing**: No `published` state transitions or external deployment
3. **LLM Integration**: No OpenAI/Gemini API calls (deterministic templates only)
4. **Prompt Rules DB**: `prompt_rules` table not queried (future stage)
5. **Admin UI Changes**: No frontend modifications
6. **NLP-based Similarity**: Token overlap only; semantic embedding deferred

## 10. LLM Upgrade Path

When LLM integration is added:

1. Each `*.prompt.ts` file's `PROMPT_CONFIG` becomes the actual system/user prompt
2. `GenerationService.generateMasterContent()` calls LLM with `master.prompt.ts`
3. Each transformer's `transform()` calls LLM with its channel prompt
4. `QualityGate` rules continue to enforce post-generation safety
5. `DraftSchemaValidator` continues to validate output structure
6. Minimal code change required: only the generation functions, not the pipeline
