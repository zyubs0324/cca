# Data Model Specification

본 문서는 시스템 내 각 엔티티의 상세 데이터 규격과 관계를 정의합니다.

## 1. 엔티티 상세 명세

### 1.1 `source_items` (원천 아이템)
- **Purpose**: 수집 단계에서 가져온 원본 콘텐츠 조각 관리.
- **Required Fields**: `id`, `source_url`, `raw_content`, `collected_at`
- **Optional Fields**: `author`, `metadata` (JSON), `original_language`
- **Status Fields**: `processing_status` (new, analyzed, archived)
- **Relationships**: `topic_cluster_items`와 1:N 관계.
- **Producer Stage**: 수집 (Collection)
- **Consumer Stage**: 분석 (Analysis)

### 1.2 `topic_clusters` (주제 클러스터)
- **Purpose**: 유사한 `source_items`들을 그룹화한 주제 단위.
- **Required Fields**: `id`, `cluster_name`, `created_at`
- **Optional Fields**: `summary`, `keywords`
- **Status Fields**: `status` (active, planning_complete, archived)
- **Relationships**: `topic_cluster_items`를 통해 `source_items`와 관계 설정. `topic_scores`와 1:1 관계.
- **Producer Stage**: 분석 (Analysis)
- **Consumer Stage**: 분석 (Analysis), 콘텐츠 기획 (Content Planning)

### 1.3 `topic_cluster_items` (클러스터 항목)
- **Purpose**: `topic_clusters`와 `source_items` 사이의 다대다 관계를 관리하는 매핑 엔티티.
- **Required Fields**: `id`, `cluster_id`, `source_item_id`
- **Relationships**: `topic_clusters` (N:1), `source_items` (N:1)
- **Producer Stage**: 분석 (Analysis)
- **Consumer Stage**: 분석 (Analysis)

### 1.4 `topic_scores` (주제 점수)
- **Purpose**: 특정 주제(클러스터)의 채택 가치를 수치화. (로직은 추후 분석 단계에서 정의)
- **Required Fields**: `id`, `topic_id`, `total_score`, `scored_at`
- **Optional Fields**: `popularity_score`, `urgency_score`, `relevance_score`
- **Relationships**: `topic_clusters`와 1:1 관계.
- **Producer Stage**: 분석 (Analysis)
- **Consumer Stage**: 콘텐츠 기획 (Content Planning)

### 1.5 `content_opportunities` (콘텐츠 기회)
- **Purpose**: 높은 점수를 받은 주제 중 실제 콘텐츠 제작 대상으로 확정된 기회 관리.
- **Required Fields**: `id`, `topic_id`, `opportunity_type`, `created_at`
- **Status Fields**: `status` (draft, qualified, rejected)
- **Relationships**: `topic_clusters` (N:1), `content_briefs` (1:N)
- **Producer Stage**: 분석 (Analysis)
- **Consumer Stage**: 콘텐츠 기획 (Content Planning)

### 1.6 `content_briefs` (콘텐츠 기획안)
- **Purpose**: 특정 기회를 바탕으로 작성된 구체적인 콘텐츠 제작 지침서.
- **Required Fields**: `id`, `opportunity_id`, `title`, `outline`, `created_at`
- **Status Fields**: `status` (draft, pending_approval, approved, rejected)
- **Version Fields**: `version_number`
- **Relationships**: `content_opportunities` (N:1), `channel_drafts` (1:N)
- **Producer Stage**: 콘텐츠 기획 (Content Planning)
- **Consumer Stage**: 콘텐츠 생성 (Content Generation)

### 1.7 `channel_drafts` (채널별 초안)
- **Purpose**: 플랫폼별(YouTube, Blog 등) 특성에 맞게 생성된 실제 콘텐츠 본문.
- **Required Fields**: `id`, `brief_id`, `channel_type`, `content_body`, `created_at`
- **Status Fields**: `status` (draft, in_review, ready, published)
- **Version Fields**: `version_number`
- **Relationships**: `content_briefs` (N:1), `review_queue_items` (1:1)
- **Producer Stage**: 콘텐츠 생성 (Content Generation)
- **Consumer Stage**: 검토 (Review), 인간 확정

### 1.8 `review_queue_items` (검토 대기 항목)
- **Purpose**: 인간의 검토 및 승인을 기다리는 항목 관리.
- **Required Fields**: `id`, `draft_id`, `assigned_to` (human), `created_at`
- **Optional Fields**: `ai_assist_notes` (AI가 제공하는 보조 정보)
- **Status Fields**: `status` (pending, approved, rejected)
- **Relationships**: `channel_drafts`와 1:1 관계.
- **Producer Stage**: 콘텐츠 생성 (Content Generation)
- **Consumer Stage**: 검토 (Review)

### 1.9 `prompt_rules` (프롬프트 규칙)
- **Purpose**: AI 콘텐츠 생성 시 적용되는 프롬프트 템플릿 및 규칙 관리.
- **Required Fields**: `id`, `rule_name`, `template_body`, `stage_type`
- **Relationships**: `content_briefs`, `channel_drafts` 생성 시 참조됨.
- **Producer Stage**: 관리자 설정
- **Consumer Stage**: 분석, 기획, 생성

### 1.10 `audit_logs` (감사 로그)
- **Purpose**: 시스템 내 모든 주요 상태 변경 및 인간의 작업 이력 기록.
- **Required Fields**: `id`, `entity_type`, `entity_id`, `action`, `performed_by`, `timestamp`
- **Optional Fields**: `previous_state`, `new_state`, `ip_address`
- **Producer Stage**: 전 단계 (All Stages)
- **Consumer Stage**: 시스템 관리 (Admin)
