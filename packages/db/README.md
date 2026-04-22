# Database Layer: Content Operations System

본 패키지는 시스템의 데이터 영속성 계층을 관리하며 PostgreSQL을 기반으로 합니다.

## 디렉토리 구조
- `migrations/`: 스키마 변경 이력을 관리하는 SQL 마이그레이션 파일.
- `seeds/`: 초기 개발 및 환경 구축을 위한 기초 데이터 세트.

## 스키마 개요
본 시스템은 콘텐츠 수집부터 기획, 생성, 검토까지의 흐름을 10개의 핵심 테이블로 관리합니다.
1. **수집/분석**: `source_items`, `topic_clusters`, `topic_cluster_items`, `topic_scores`
2. **기획/생성**: `content_opportunities`, `content_briefs`, `channel_drafts`
3. **검토/로그**: `review_queue_items`, `prompt_rules`, `audit_logs`

## 워크플로우 체인 (Workflow Chain)
데이터는 다음과 같은 순서로 연결되어 관리됩니다:
`source_items` ➔ `topic_clusters` ➔ `topic_scores` ➔ `content_opportunities` ➔ `content_briefs` ➔ `channel_drafts` ➔ `review_queue_items`

## 사용 방법 (How to use)

### 1. 마이그레이션 실행
PostgreSQL 클라이언트나 터미널을 사용하여 마이그레이션을 적용합니다.
```bash
psql -h localhost -U user -d db_name -f migrations/001_init_schema.sql
```

### 2. 초기 데이터 주입 (Seed)
마이그레이션 완료 후 연결된 데이터 흐름을 테스트하기 위해 시드 데이터를 주입합니다.
```bash
psql -h localhost -U user -d db_name -f seeds/seed_data.sql
```

## 데이터 검증 방법
- `topic_cluster_items` 테이블을 조회하여 원천 데이터와 클러스터가 정상적으로 맵핑되어 있는지 확인합니다.
- `review_queue_items`에서 참조하는 `draft_id`와 `brief_id`가 실제 데이터와 일치하는지 확인합니다.
- `audit_logs`에 기록된 `entity_id`가 추적 가능한지 확인합니다.
