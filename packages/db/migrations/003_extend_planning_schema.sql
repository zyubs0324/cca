-- packages/db/migrations/003_extend_planning_schema.sql

-- 1. Extend content_opportunities to store structured input data for planning
ALTER TABLE content_opportunities 
ADD COLUMN IF NOT EXISTS opportunity_data JSONB;

-- 2. Extend content_briefs to store structured briefing sections (FAQ, Counterpoints, etc.)
ALTER TABLE content_briefs 
ADD COLUMN IF NOT EXISTS brief_data JSONB,
ADD COLUMN IF NOT EXISTS confidence_context JSONB;

-- 3. Add descriptive comments for the new columns
COMMENT ON COLUMN content_opportunities.opportunity_data IS 'Structured inputs for planning (reason, audience hint, content angle)';
COMMENT ON COLUMN content_briefs.brief_data IS 'Deterministic structured content (FAQ, Supporting Points, Counterpoints, Risk Notes)';
COMMENT ON COLUMN content_briefs.confidence_context IS 'Propagated confidence scores and data coverage metrics from the analysis stage';
