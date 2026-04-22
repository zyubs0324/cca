# Entity Map: Conceptual Data Objects

본 문서는 시스템 내에서 관리되는 주요 데이터 엔티티와 그들 간의 관계를 설계 도식으로 정의합니다. (DB 스키마가 아닌 개념적 엔티티 단계임)

## 1. 주요 엔티티 (Core Entities)

1.  **Source(데이터 소스)**: 수집의 대상이 되는 외부 플랫폼, 키워드, URL 정보.
2.  **RawContent(원시 데이터)**: 소스로부터 수집된 가공되지 않은 원본 데이터.
3.  **Insight(분석 인사이트)**: 분석 단계에서 도출된 요약 보고서 및 핵심 주제.
4.  **ContentPlan(콘텐츠 기획안)**: 특정 주제를 바탕으로 구성된 콘텐츠 구조 및 제작 가이드.
5.  **ContentDraft(콘텐츠 초안)**: 기획안에 따라 AI 또는 시스템이 생성한 실제 결과물 (텍스트, 이미지 경로 등).
6.  **ReviewRecord(검토 기록)**: 초안의 품질 및 적합성 판정 결과물 (Pass/Fail, 수정 의견).
7.  **FinalOutput(최종 결과물)**: 인간의 승인을 거쳐 발행 준비가 완료된 최종 콘텐츠 데이터.
8.  **PublishLog(발행 로그)**: 외부 발행이 완료된 후 기록되는 수동 발행 확인 이력.

## 2. 엔티티 관계도 (Entity Relationship Diagram - Conceptual)

```mermaid
erDiagram
    Source ||--o{ RawContent : "수집(Collects)"
    RawContent ||--|{ Insight : "분석(Analyzes)"
    Insight ||--o{ ContentPlan : "기획(Plans)"
    ContentPlan ||--o{ ContentDraft : "생성(Generates)"
    ContentDraft ||--o{ ReviewRecord : "검증(Validates)"
    ReviewRecord ||--o{ FinalOutput : "확정(Finalizes)"
    FinalOutput ||--o{ PublishLog : "확인(Logs)"
```

## 3. 엔티티 상태 전이 (State Transitions)

- **Draft**: 초안 생성 직후 상태 (ReviewRecord 생성 전)
- **Reviewing**: 검토 진행 중 상태
- **Rejected**: 검토 결과 불합격 (Fail) 상태 -> 필요시 Plan 또는 Draft 재작성
- **Approved**: 검토 결과 합격 (Pass) 상태 -> 인간의 최종 확정 대기
- **Finalized**: 인간의 최종 확정이 완료된 상태 -> 발행 가능
- **Published**: 시스템 외부 발행 확인 후 로그가 등록된 완료 상태
