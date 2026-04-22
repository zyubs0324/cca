// apps/api/src/lib/generation.types.ts
// Step 8: Content Generation Stage — Core Type Definitions

// ─────────────────────────────────────────────
// MasterContent: Brief → 중간 표현 (2단계 파이프라인의 Step 1 출력)
// ─────────────────────────────────────────────
export interface MasterContent {
  topic_id: string;
  core_message: string;
  narrative: string;
  supporting_points: string[];
  counterpoints: string[];
  faq: string[];
  tone: string;
  target_audience: string;
  source_references: string[];
  confidence_score: number;
  risk_notes: string[];
}

// ─────────────────────────────────────────────
// EstimatedLength: 구조화된 길이 표현
// ─────────────────────────────────────────────
export interface EstimatedLength {
  seconds?: number;   // 영상/오디오 채널용
  words?: number;     // 텍스트 채널용
  label: string;      // 사람이 읽을 수 있는 레이블 ("~3분", "1200 words" 등)
}

// ─────────────────────────────────────────────
// ChannelDraft: 채널별 최종 출력 (2단계 파이프라인의 Step 2 출력)
// ─────────────────────────────────────────────
export type ChannelType = 'youtube' | 'instagram' | 'blog' | 'website';

export interface ChannelDraft {
  channel_type: ChannelType;
  title: string;
  hook: string;
  body: string;
  structure: any;
  metadata: {
    hashtags?: string[];
    cta?: string;
    additional?: Record<string, any>;
  };
  estimated_length: EstimatedLength;
  tone_style: string;
  confidence_score: number;
  source_references: string[];
  risk_notes: string[];
}

// ─────────────────────────────────────────────
// ChannelTransformer: 모든 변환기의 계약
// ─────────────────────────────────────────────
export interface ChannelTransformer {
  readonly channelType: ChannelType;
  transform(master: MasterContent): ChannelDraft;
}

// ─────────────────────────────────────────────
// Quality Gate Types
// ─────────────────────────────────────────────
export type TransformationDepth = 'shallow' | 'medium' | 'deep';

export interface QualityCheckResult {
  passed: boolean;
  violations: string[];
  adjustedConfidence: number;
}

// ─────────────────────────────────────────────
// Prompt Config: 모든 프롬프트 템플릿의 공통 구조
// ─────────────────────────────────────────────
export interface PromptConfig {
  tone: string;
  structureConstraints: string[];
  antiPatterns: string[];
  sourceGroundingRule: string;
  maxLength?: number;
  requiredSections: string[];
}

// ─────────────────────────────────────────────
// Channel-Specific Structure Types
// ─────────────────────────────────────────────
export interface YouTubeStructure {
  title_options: string[];
  thumbnail_text: string[];
  scripts: {
    short: string;
    medium: string;
    long: string;
  };
  scene_breakdown: string[];
  narration_script: string;
  description: string;
  hashtags: string[];
}

export interface InstagramStructure {
  hook_1s: string;
  short_script: string;
  caption: string;
  subtitles: string[];
  hashtags: string[];
}

export interface BlogStructure {
  seo_title: string;
  meta_description: string;
  headings: {
    h1: string;
    h2: string[];
    h3: string[];
  };
  body: string;
  faq: { question: string; answer: string }[];
  internal_links: string[];
  alt_texts: string[];
}

export interface WebsiteStructure {
  h1: string;
  h2: string[];
  summary_box: string;
  body: string;
  cta: string;
  faq_schema: { question: string; answer: string }[];
  json_ld: string;
}
