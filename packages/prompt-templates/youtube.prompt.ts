// packages/prompt-templates/youtube.prompt.ts
// YouTube 채널 변환 규칙 정의

import type { PromptConfig } from '../../apps/api/src/lib/generation.types';

export const YOUTUBE_PROMPT: PromptConfig = {
  tone: 'conversational, energetic, and engaging',

  structureConstraints: [
    'Open with a strong hook question or surprising statement within the first 5 seconds',
    'Provide 5 title options optimized for YouTube CTR',
    'Generate 3 thumbnail text options (short, punchy phrases)',
    'Create 3 script versions: short (~60s), medium (~3min), long (~8min)',
    'Include scene_breakdown with visual cues for each segment',
    'Write narration_script in spoken-word style with natural pauses',
    'Description must include key timestamps and relevant links',
  ],

  antiPatterns: [
    'Do not use blog-style paragraphs',
    'Do not use academic or formal tone',
    'Do not use passive voice',
    'Do not write walls of text without visual breaks',
    'Avoid jargon without immediate explanation',
  ],

  sourceGroundingRule:
    'All factual claims in scripts must originate from source_references. Opinions must be clearly labeled as analysis.',

  maxLength: 2000, // words for long script

  requiredSections: [
    'title_options',
    'thumbnail_text',
    'scripts',
    'scene_breakdown',
    'narration_script',
    'description',
    'hashtags',
  ],
};
