# State Transitions Specification

본 문서는 시스템 내 주요 엔티티의 생명주기(Lifecycle)와 상태 전이 규칙을 정의합니다.

## 1. 엔티티별 상태 및 전이 규칙

### 1.1 `source_items` (원천 아이템)
- **Allowed Statuses**: `new`, `analyzed`, `archived`
- **Transitions**:
  - `new` ➔ `analyzed`: 분석 단계에서 클러스터링이 완료된 경우.
  - `new` ➔ `archived`: 수집 데이터가 불필요하다고 판단된 경우.
- **Forbidden Transitions**: `analyzed` ➔ `new` (이미 분석된 데이터를 초기화할 수 없음)

### 1.2 `content_opportunities` (콘텐츠 기회)
- **Allowed Statuses**: `draft`, `qualified`, `rejected`
- **Transitions**:
  - `draft` ➔ `qualified`: 분석 단계에서 콘텐츠 제작 가치가 충분하다고 확정된 경우.
  - `draft` ➔ `rejected`: 후보에 올랐으나 최종 기획에서 탈락한 경우.
  - `qualified` ➔ `draft`: 기획안 작성 전 추가 분석이 필요한 경우.
- **Forbidden Transitions**: `rejected` ➔ `qualified` (명시적으로 거절된 기회를 승인할 수 없음. 필요 시 새로운 기회로 생성)

### 1.3 `content_briefs` (콘텐츠 기획안)
- **Allowed Statuses**: `draft`, `pending_approval`, `approved`, `rejected`
- **Transitions**:
  - `draft` ➔ `pending_approval`: 기획안 작성이 완료되어 검토를 요청한 경우.
  - `pending_approval` ➔ `approved`: 인간 운영자가 기획안을 최종 승인한 경우.
  - `pending_approval` ➔ `rejected`: 기획안이 부적절하다고 판단된 경우.
  - `approved` ➔ `draft`: 승인 후 수정 사항이 발생하여 버전을 올리는 경우.
- **Versioning**: 상태가 `approved`에서 `draft`로 변경될 때 `version_number`가 1 증가함.

### 1.4 `channel_drafts` (채널별 초안)
- **Allowed Statuses**: `draft`, `in_review`, `ready`, `published`
- **Transitions**:
  - `draft` ➔ `in_review`: 콘텐츠 생성이 완료되어 검토 대기열에 등록된 경우.
  - `in_review` ➔ `ready`: 검토 단계에서 인간 운영자의 승인을 받은 경우.
  - `in_review` ➔ `draft`: 검토 단계에서 반려되어 수 정이 필요한 경우.
  - `ready` ➔ `published`: 시스템 외부에서 발행이 완료되었음을 인간이 확인해 준 경우.
- **Forbidden Transitions**: `published` ➔ `draft` (이미 발행된 콘텐츠는 수정 불가. 필요 시 새로운 초안 생성)
- **Versioning**: `in_review` ➔ `draft` 전이 시 `version_number` 증가.

### 1.5 `review_queue_items` (검토 대기 항목)
- **Allowed Statuses**: `pending`, `approved`, `rejected`
- **Transitions**:
  - `pending` ➔ `approved`: 인간 운영자가 승인 버튼을 누른 경우.
  - `pending` ➔ `rejected`: 인간 운영자가 반려 버튼을 누르고 사유를 입력한 경우.
- **Forbidden Transitions**: 
  - `approved` ➔ `rejected`
  - `rejected` ➔ `approved`
  - (한번 결정된 검토 결과는 변경 불가. 새로운 Review Item을 생성해야 함)

## 2. 공통 전이 규칙

1.  **연쇄 중단**: 이전 엔티티의 상태가 승인(`qualified`, `approved`, `ready`) 상태가 아니면 다음 단계의 엔티티를 생성하거나 전이할 수 없습니다.
2.  **감사 로그**: 모든 상태 전이(Transition)는 `audit_logs`에 기록되어야 합니다.
3.  **불변성**: `archived`, `published`, `rejected` (최종) 상태가 된 엔티티는 원칙적으로 상태를 되돌릴 수 없습니다.
