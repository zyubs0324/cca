-- packages/db/migrations/002_explicit_analysis_scores.sql

-- Add explicit score columns to topic_scores
ALTER TABLE topic_scores 
ADD COLUMN IF NOT EXISTS freshness_score NUMERIC(5, 2),
ADD COLUMN IF NOT EXISTS question_intent_score NUMERIC(5, 2),
ADD COLUMN IF NOT EXISTS business_fit_score NUMERIC(5, 2),
ADD COLUMN IF NOT EXISTS confidence_score NUMERIC(5, 2),
ADD COLUMN IF NOT EXISTS final_score NUMERIC(5, 2);

-- Note: popularity_score already exists from 001_init_schema.sql
-- We keep total_score, urgency_score, and relevance_score for legacy compatibility if needed,
-- but the Analysis phase will primarily use the new explicit columns.
