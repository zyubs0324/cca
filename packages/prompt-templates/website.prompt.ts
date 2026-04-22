// packages/prompt-templates/website.prompt.ts
// Website Landing Page 채널 변환 규칙 정의

import type { PromptConfig } from '../../apps/api/src/lib/generation.types';

export const WEBSITE_PROMPT: PromptConfig = {
  tone: 'structured, authoritative, and conversion-focused',

  structureConstraints: [
    'h1 must be a clear, benefit-driven headline',
    'h2 sections should break content into scannable blocks',
    'summary_box must be a 2-3 sentence executive summary',
    'Body must follow hero → evidence → CTA flow',
    'CTA must be a single clear action statement',
    'faq_schema must follow Schema.org FAQPage format',
    'json_ld must be valid JSON-LD for SEO structured data',
  ],

  antiPatterns: [
    'Do not use casual or social-media tone',
    'Do not write vague headlines',
    'Do not include multiple competing CTAs',
    'Do not omit structured data (json_ld)',
    'Avoid long paragraphs without visual breaks',
  ],

  sourceGroundingRule:
    'All claims in body and summary_box must be traceable to source_references. The CTA should be derived from the brief opportunity_reason.',

  maxLength: 1000, // words

  requiredSections: [
    'h1',
    'h2',
    'summary_box',
    'body',
    'cta',
    'faq_schema',
    'json_ld',
  ],
};
