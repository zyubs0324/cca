// packages/prompt-templates/blog.prompt.ts
// Blog 채널 변환 규칙 정의

import type { PromptConfig } from '../../apps/api/src/lib/generation.types';

export const BLOG_PROMPT: PromptConfig = {
  tone: 'informative, authoritative, and SEO-optimized',

  structureConstraints: [
    'seo_title must be 50-60 characters with primary keyword',
    'meta_description must be 150-160 characters summarizing the article',
    'Single h1, multiple h2 sections, h3 for subsections',
    'Body must be structured in paragraphs of 2-3 sentences each',
    'Include FAQ section with question-answer pairs',
    'Provide alt_texts for potential images',
    'internal_links should reference related content placeholders',
  ],

  antiPatterns: [
    'Do not write clickbait titles',
    'Do not use conversational or casual tone',
    'Do not create single long paragraph blocks',
    'Do not skip heading hierarchy (h1 → h3 without h2)',
    'Avoid keyword stuffing',
  ],

  sourceGroundingRule:
    'All factual statements in body must be supported by source_references. FAQ answers must be derivable from the brief data.',

  maxLength: 1500, // words

  requiredSections: [
    'seo_title',
    'meta_description',
    'headings',
    'body',
    'faq',
    'internal_links',
    'alt_texts',
  ],
};
