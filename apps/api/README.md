# API Skeleton: Content Operations System

본 애플리케이션은 시스템의 백엔드 API 골격을 담당하며, 각 도메인간의 인터페이스와 데이터 규격을 정의합니다.

## 도메인 라우트 가이드
- **dashboard**: 시스템 현황 및 트렌드 요약
- **sources**: 원천 데이터 수집 관리
- **topics**: 분석된 주제 및 점수 관리
- **opportunities**: 제작 확정 기회 관리
- **briefs**: 콘텐츠 기획안 관리
- **drafts**: 플랫폼별 초안 관리
- **review-queue**: 인간 운영자 검토 대기열
- **prompt-rules**: AI 생성 규칙 및 프롬프트 관리
- **audit-logs**: 전체 작업 이료 감사 로그

## 실행 방법 (Local Run)
1. 의존성 설치: `npm install`
2. 개발 서버 로컬 시작: `npm run dev` (설계된 포트: 3000)
3. 건강 상태 확인: `GET http://localhost:3000/health`

## 유효성 검사 (Validation)
- Zod 스키마를 사용하여 모든 POST/PATCH 요청 바디와 URL 파라미터를 검증합니다.
- 유효하지 않은 요청은 `400 Bad Request`와 함께 상세 에러 메시지를 반환합니다.

## 주의 사항 (Intentionally NOT Implemented)
- **비즈니스 로직**: 주제 점수 산정, 클러스터링, AI 콘텐츠 생성 등 실제 알고리즘은 포함되어 있지 않습니다.
- **DB 연동**: 실제 DB 라이브러리 연동 대신 서비스 레이어의 인터페이스와 스텁 데이터로 대체되었습니다.
- **인증/인가**: 이번 단계에서는 보안 레이어가 포함되지 않았습니다.
