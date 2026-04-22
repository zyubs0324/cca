// apps/api/src/lib/quality-gate.ts
// Step 8: 품질 검증 게이트
// 선언이 아닌 실행 가능한 검증 로직

import type { QualityCheckResult, TransformationDepth } from './generation.types';

export class QualityGate {

  // ─────────────────────────────────────────────
  // 1. Duplication Check
  // 원본과 생성물 간 토큰 겹침 비율 측정
  // threshold 초과 시 FAIL → risk_notes에 추가
  // ─────────────────────────────────────────────
  static checkDuplication(original: string, generated: string, threshold = 0.7): boolean {
    if (!original || !generated) return true; // 빈 입력은 통과
    const similarity = this.tokenSimilarity(original, generated);
    return similarity <= threshold;
  }

  // ─────────────────────────────────────────────
  // 2. Source Grounding Check
  // master_content의 references ⊆ brief.sources 검증
  // 매핑되지 않는 참조가 있으면 FAIL
  // ─────────────────────────────────────────────
  static checkSourceGrounding(
    masterRefs: string[],
    briefSources: string[]
  ): boolean {
    if (masterRefs.length === 0) return true; // 참조 없으면 통과
    const briefSet = new Set(briefSources.map(s => s.toLowerCase()));
    return masterRefs.every(ref => briefSet.has(ref.toLowerCase()));
  }

  // ─────────────────────────────────────────────
  // 3. Confidence Adjustment Rule
  // 변환 깊이에 따라 confidence 하향 조정
  // shallow: 변경 없음 (요약 수준)
  // medium: -0.5 (구조 재편)
  // deep: -1.0 (크게 변형)
  // ─────────────────────────────────────────────
  static adjustConfidence(
    originalConfidence: number,
    transformationDepth: TransformationDepth
  ): number {
    const deltas: Record<TransformationDepth, number> = {
      shallow: 0,
      medium: 0.5,
      deep: 1.0
    };
    return Math.max(0, Number((originalConfidence - deltas[transformationDepth]).toFixed(2)));
  }

  // ─────────────────────────────────────────────
  // 종합 검증: 위 3가지를 통합 실행
  // 파이프라인 내에서 한 번의 호출로 전체 품질 검증
  // ─────────────────────────────────────────────
  static validate(params: {
    originalText: string;
    generatedText: string;
    masterRefs: string[];
    briefSources: string[];
    originalConfidence: number;
    transformationDepth: TransformationDepth;
  }): QualityCheckResult {
    const violations: string[] = [];

    if (!this.checkDuplication(params.originalText, params.generatedText)) {
      violations.push('HIGH_DUPLICATION: Generated content too similar to original');
    }

    if (!this.checkSourceGrounding(params.masterRefs, params.briefSources)) {
      violations.push('UNGROUNDED_REFERENCE: References not traceable to brief sources');
    }

    const adjustedConfidence = this.adjustConfidence(
      params.originalConfidence,
      params.transformationDepth
    );

    return {
      passed: violations.length === 0,
      violations,
      adjustedConfidence
    };
  }

  // ─────────────────────────────────────────────
  // 내부: 토큰 유사도 계산
  // 단어 단위 Jaccard-like 겹침 비율
  // ─────────────────────────────────────────────
  private static tokenSimilarity(a: string, b: string): number {
    const tokensA = this.tokenize(a);
    const tokensB = this.tokenize(b);
    if (tokensA.size === 0 && tokensB.size === 0) return 0;

    const intersection = [...tokensA].filter(t => tokensB.has(t));
    return intersection.length / Math.max(tokensA.size, tokensB.size, 1);
  }

  private static tokenize(text: string): Set<string> {
    return new Set(
      text
        .toLowerCase()
        .replace(/[^\w\s\uAC00-\uD7AF]/g, '') // 영문 + 한글 보존
        .split(/\s+/)
        .filter(t => t.length > 1)
    );
  }
}
