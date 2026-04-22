// apps/api/src/lib/draft-schema-validator.ts
// Step 8: channel_drafts.draft_structure JSON 스키마 검증기
// DB INSERT 전에 채널별 필수 키 존재 여부를 검증

import type { ChannelType } from './generation.types';

export class DraftSchemaValidator {
  // 채널별 draft_structure에 반드시 포함되어야 하는 최상위 키
  private static REQUIRED_KEYS: Record<ChannelType, string[]> = {
    youtube: ['title_options', 'thumbnail_text', 'scripts', 'scene_breakdown', 'narration_script', 'description', 'hashtags'],
    instagram: ['hook_1s', 'short_script', 'caption', 'subtitles', 'hashtags'],
    blog: ['seo_title', 'meta_description', 'headings', 'body', 'faq', 'internal_links', 'alt_texts'],
    website: ['h1', 'h2', 'summary_box', 'body', 'cta', 'faq_schema', 'json_ld'],
  };

  /**
   * INSERT 전에 structure가 해당 채널의 필수 키를 모두 포함하는지 검증.
   * @returns valid: 통과 여부, missing: 누락된 키 목록
   */
  static validate(channelType: ChannelType, structure: any): { valid: boolean; missing: string[] } {
    const required = this.REQUIRED_KEYS[channelType] || [];
    if (!structure || typeof structure !== 'object') {
      return { valid: false, missing: required };
    }
    const missing = required.filter(key => !(key in structure));
    return { valid: missing.length === 0, missing };
  }
}
