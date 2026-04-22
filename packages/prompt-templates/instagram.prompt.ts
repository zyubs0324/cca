// packages/prompt-templates/instagram.prompt.ts
// Instagram Short-form 채널 변환 규칙 정의

import type { PromptConfig } from '../../apps/api/src/lib/generation.types';

export const INSTAGRAM_PROMPT: PromptConfig = {
  tone: 'ultra concise, high-impact, trendy',

  structureConstraints: [
    'hook_1s must be a single impactful sentence that stops scrolling',
    'short_script must be 15-45 seconds when spoken aloud',
    'caption must be under 150 characters for maximum engagement',
    'subtitles must be short rhythm sentences (max 8 words each)',
    'Include 15-20 relevant hashtags mixing popular and niche',
  ],

  antiPatterns: [
    'Do not write long sentences',
    'Do not use formal or corporate language',
    'Do not explain context — imply it',
    'Do not use more than one emoji per subtitle line',
    'Avoid passive constructions',
  ],

  sourceGroundingRule:
    'Key claims in short_script must be traceable to source_references. Simplification is allowed but fabrication is not.',

  maxLength: 150, // characters for caption

  requiredSections: [
    'hook_1s',
    'short_script',
    'caption',
    'subtitles',
    'hashtags',
  ],
};
