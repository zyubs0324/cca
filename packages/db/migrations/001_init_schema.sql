-- packages/db/migrations/001_init_schema.sql

-- 0. Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Enums
CREATE TYPE source_item_status AS ENUM ('new', 'analyzed', 'archived');
CREATE TYPE opportunity_status AS ENUM ('draft', 'qualified', 'rejected');
CREATE TYPE brief_status AS ENUM ('draft', 'pending_approval', 'approved', 'rejected');
CREATE TYPE draft_status AS ENUM ('draft', 'in_review', 'ready', 'published');
CREATE TYPE review_status AS ENUM ('pending', 'approved', 'rejected');

-- 2. Utility Functions
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 3. Tables

-- source_items
CREATE TABLE source_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_url TEXT NOT NULL,
    raw_payload JSONB NOT NULL,
    author TEXT,
    title TEXT,
    original_language VARCHAR(10),
    status source_item_status NOT NULL DEFAULT 'new',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- topic_clusters
CREATE TABLE topic_clusters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cluster_name TEXT NOT NULL,
    summary TEXT,
    keywords TEXT[],
    status VARCHAR(50) NOT NULL, -- active, archived 등 (유연성 위해 TEXT/VARCHAR)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- topic_cluster_items (M:N mapping)
CREATE TABLE topic_cluster_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    cluster_id UUID NOT NULL REFERENCES topic_clusters(id) ON DELETE CASCADE,
    source_item_id UUID NOT NULL REFERENCES source_items(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- topic_scores
CREATE TABLE topic_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID NOT NULL UNIQUE REFERENCES topic_clusters(id) ON DELETE CASCADE,
    total_score NUMERIC(5, 2) NOT NULL DEFAULT 0,
    popularity_score NUMERIC(5, 2),
    urgency_score NUMERIC(5, 2),
    relevance_score NUMERIC(5, 2),
    scoring_explanation JSONB,
    scored_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- content_opportunities
CREATE TABLE content_opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    topic_id UUID NOT NULL REFERENCES topic_clusters(id) ON DELETE CASCADE,
    opportunity_type TEXT NOT NULL,
    status opportunity_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- content_briefs
CREATE TABLE content_briefs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    opportunity_id UUID NOT NULL REFERENCES content_opportunities(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    outline TEXT NOT NULL,
    version_number INT NOT NULL DEFAULT 1,
    status brief_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- channel_drafts
CREATE TABLE channel_drafts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    brief_id UUID NOT NULL REFERENCES content_briefs(id) ON DELETE CASCADE,
    channel_type VARCHAR(50) NOT NULL,
    content_body TEXT NOT NULL,
    draft_structure JSONB,
    version_number INT NOT NULL DEFAULT 1,
    status draft_status NOT NULL DEFAULT 'draft',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- review_queue_items
CREATE TABLE review_queue_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    brief_id UUID NOT NULL REFERENCES content_briefs(id) ON DELETE CASCADE,
    draft_id UUID REFERENCES channel_drafts(id) ON DELETE CASCADE,
    assigned_to TEXT,
    ai_assist_notes JSONB,
    feedback TEXT,
    status review_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- prompt_rules
CREATE TABLE prompt_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rule_name TEXT NOT NULL UNIQUE,
    stage_type VARCHAR(50) NOT NULL,
    template_body TEXT NOT NULL,
    config JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- audit_logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    performed_by TEXT,
    previous_state JSONB,
    new_state JSONB,
    audit_payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Triggers (updated_at)
CREATE TRIGGER update_source_items_updated_at BEFORE UPDATE ON source_items FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_topic_clusters_updated_at BEFORE UPDATE ON topic_clusters FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_content_opportunities_updated_at BEFORE UPDATE ON content_opportunities FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_content_briefs_updated_at BEFORE UPDATE ON content_briefs FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_channel_drafts_updated_at BEFORE UPDATE ON channel_drafts FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_review_queue_items_updated_at BEFORE UPDATE ON review_queue_items FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_prompt_rules_updated_at BEFORE UPDATE ON prompt_rules FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();

-- 5. Indexes
-- Foreign Keys
CREATE INDEX idx_cluster_items_cluster ON topic_cluster_items(cluster_id);
CREATE INDEX idx_cluster_items_source ON topic_cluster_items(source_item_id);
CREATE INDEX idx_topic_scores_topic ON topic_scores(topic_id);
CREATE INDEX idx_opps_topic ON content_opportunities(topic_id);
CREATE INDEX idx_briefs_opp ON content_briefs(opportunity_id);
CREATE INDEX idx_drafts_brief ON channel_drafts(brief_id);
CREATE INDEX idx_review_brief ON review_queue_items(brief_id);
CREATE INDEX idx_review_draft ON review_queue_items(draft_id);

-- Status Fields
CREATE INDEX idx_source_items_status ON source_items(status);
CREATE INDEX idx_opps_status ON content_opportunities(status);
CREATE INDEX idx_briefs_status ON content_briefs(status);
CREATE INDEX idx_drafts_status ON channel_drafts(status);
CREATE INDEX idx_review_status ON review_queue_items(status);
