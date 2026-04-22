// packages/prompt-templates/master.prompt.ts
// Brief → MasterContent 변환 규칙 정의
// 현재: 결정론적 규칙 엔진으로 사용
// 향후: LLM 프롬프트로 직접 전환 가능

import type { PromptConfig } from '../../apps/api/src/lib/generation.types';

export const MASTER_PROMPT: PromptConfig = {
  tone: 'analytical and objective',

  structureConstraints: [
    'Extract core_message as a single synthesized thesis from all brief sources',
    'Build narrative as a cohesive story arc, not a list of facts',
    'supporting_points must be derived from source titles and key findings',
    'counterpoints must present balanced alternative perspectives',
    'faq must address likely reader questions based on the topic',
  ],

  antiPatterns: [
    'Do not copy source text verbatim — restructure meaning',
    'Do not introduce claims not traceable to brief sources',
    'Do not use filler phrases or generic statements',
    'Do not mix multiple tones in a single narrative',
  ],

  sourceGroundingRule:
    'Every claim in core_message and supporting_points must be traceable to at least one source_reference from the content_brief. If a point cannot be grounded, it must be flagged in risk_notes as UNGROUNDED.',

  requiredSections: [
    'core_message',
    'narrative',
    'supporting_points',
    'counterpoints',
    'faq',
    'source_references',
    'risk_notes',
  ],
};
