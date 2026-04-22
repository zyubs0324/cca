-- packages/db/migrations/004_review_queue_enhancements.sql

-- 1. Convert feedback from TEXT to JSONB
-- Note: We use USING feedback::JSONB, assuming existing data is either null or valid JSON strings.
-- Since this is an early stage, we can likely safely cast or clear it.
ALTER TABLE review_queue_items 
ALTER COLUMN feedback TYPE JSONB 
USING (CASE WHEN feedback IS NULL THEN NULL ELSE feedback::JSONB END);

-- 2. Add reason_code for structured rejections
ALTER TABLE review_queue_items 
ADD COLUMN reason_code VARCHAR(50);

-- 3. Add index for reason_code
CREATE INDEX idx_review_reason ON review_queue_items(reason_code);
