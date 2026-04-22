-- packages/db/seeds/seed_data.sql

-- Clear existing data (in order of dependencies)
TRUNCATE audit_logs, review_queue_items, channel_drafts, content_briefs, content_opportunities, topic_scores, topic_cluster_items, topic_clusters, source_items, prompt_rules RESTART IDENTITY CASCADE;

-- 1. Source Items (수집된 원천 아이템)
INSERT INTO source_items (id, source_url, raw_payload, author, title, status)
VALUES 
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'https://news.example.com/trend1', '{"content": "AI Agents are the future", "tags": ["AI", "Tech"]}', 'TechReporter', 'AI Agent Trends 2026', 'analyzed'),
('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', 'https://blog.example.com/ai-future', '{"body": "How agentic AI will change coding", "views": 1500}', 'CodeMaster', 'Agentic AI in Coding', 'analyzed');

-- 2. Topic Cluster (상태: 기획 중)
INSERT INTO topic_clusters (id, cluster_name, summary, keywords, status)
VALUES 
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21', 'Agentic AI Revolution', 'Analysis of AI agents in development workflows', ARRAY['AI', 'Agent', 'Coding', 'Automation'], 'active');

-- 3. Topic Cluster Items (연결)
INSERT INTO topic_cluster_items (cluster_id, source_item_id)
VALUES 
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11'),
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21', 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12');

-- 4. Topic Score (점수화)
INSERT INTO topic_scores (topic_id, total_score, popularity_score, urgency_score, relevance_score, scoring_explanation)
VALUES 
('b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21', 85.5, 90.0, 80.0, 86.5, '{"reason": "High trend volume and relevance to our tech stack"}');

-- 5. Content Opportunity (제작 확정)
INSERT INTO content_opportunities (id, topic_id, opportunity_type, status)
VALUES 
('c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a31', 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21', 'Tech Educational Content', 'qualified');

-- 6. Content Brief (기획안)
INSERT INTO content_briefs (id, opportunity_id, title, outline, status)
VALUES 
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a41', 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a31', 'The Rise of Agentic AI', '1. Intro to AI agents\n2. Practical coding examples\n3. Future outlook', 'approved');

-- 7. Channel Drafts (플랫폼별 초안 - 3개)
INSERT INTO channel_drafts (id, brief_id, channel_type, content_body, draft_structure, status)
VALUES 
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a51', 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a41', 'Blog', 'Detailed blog post about AI agents...', '{"layout": "standard", "cta": "Subscribe"}', 'in_review'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a52', 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a41', 'YouTube', 'Script: Hello everyone, today we talk about AI...', '{"duration": "10min", "style": "explainervideo"}', 'ready'),
('e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a53', 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a41', 'Twitter', 'AI agents are here to stay! #AI #Tech', '{"thread": false}', 'published');

-- 8. Review Queue Item (검토 대기열)
INSERT INTO review_queue_items (brief_id, draft_id, assigned_to, ai_assist_notes, status)
VALUES 
('d0eebc99-9c0b-4ef8-bb6d-6bb9bd380a41', 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a51', 'Senior Editor', '{"grammar_check": "passed", "tone": "tech-friendly"}', 'pending');

-- 9. Prompt Rules (기초 규칙)
INSERT INTO prompt_rules (rule_name, stage_type, template_body, config)
VALUES 
('Standard Analysis Rule', 'Analysis', 'Analyze this content for trending tech keywords...', '{"temperature": 0.7}'),
('Blog Draft Rule', 'Generation', 'Write a professional blog post based on this brief...', '{"max_tokens": 2000}');

-- 10. Audit Log (이력)
INSERT INTO audit_logs (entity_type, entity_id, action, performed_by, audit_payload)
VALUES 
('content_briefs', 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a41', 'APPROVAL', 'AdminUser', '{"notes": "Brief approved for multi-channel production"}');
