// apps/api/src/services/generation/transformers/instagram.transformer.ts
// Instagram Short-form 채널 변환기 — MasterContent → Instagram ChannelDraft

import type { ChannelTransformer, MasterContent, ChannelDraft, InstagramStructure } from '../../../lib/generation.types';
import { INSTAGRAM_PROMPT } from '../../../../../../packages/prompt-templates/instagram.prompt';
import { QualityGate } from '../../../lib/quality-gate';

export class InstagramTransformer implements ChannelTransformer {
  readonly channelType = 'instagram' as const;

  transform(master: MasterContent): ChannelDraft {
    const prompt = INSTAGRAM_PROMPT;

    // ── Hook 1s (prompt: "single impactful sentence that stops scrolling") ──
    const hook_1s = this.buildHook(master);

    // ── Short Script (15-45s when spoken aloud) ──
    const short_script = this.buildShortScript(master);

    // ── Caption (prompt: "under 150 characters") ──
    const caption = this.buildCaption(master);

    // ── Subtitles (prompt: "short rhythm sentences, max 8 words each") ──
    const subtitles = this.buildSubtitles(master);

    // ── Hashtags (prompt: "15-20 mixing popular and niche") ──
    const hashtags = this.generateHashtags(master);

    const structure: InstagramStructure = {
      hook_1s,
      short_script,
      caption,
      subtitles,
      hashtags,
    };

    // ── Confidence (deep: Instagram heavily transforms content) ──
    const adjustedConfidence = QualityGate.adjustConfidence(master.confidence_score, 'deep');

    // ── Risk Notes: 보존 + 채널별 확장 ──
    const riskNotes = [
      ...master.risk_notes,
      'Instagram short-form requires heavy simplification — verify claims are not distorted',
    ];

    return {
      channel_type: this.channelType,
      title: caption,
      hook: hook_1s,
      body: short_script,
      structure,
      metadata: {
        hashtags,
        cta: 'Follow for more insights 👆',
        additional: { platform: 'Instagram', format: 'reel' },
      },
      estimated_length: { seconds: 30, words: 50, label: '~30s reel' },
      tone_style: prompt.tone,
      confidence_score: adjustedConfidence,
      source_references: [...master.source_references],
      risk_notes: riskNotes,
    };
  }

  // ── Internal builders (prompt antiPatterns: no long sentences, no formal language) ──

  private buildHook(master: MasterContent): string {
    // 1초 안에 시선 잡는 한 문장
    const keyword = master.core_message.split(' ').slice(0, 3).join(' ');
    return `${keyword} just changed everything. 🔥`;
  }

  private buildShortScript(master: MasterContent): string {
    const lines = [
      this.buildHook(master),
      `Here's why it matters.`,
    ];

    // 핵심 포인트 2-3개 (짧은 리듬)
    master.supporting_points.slice(0, 3).forEach(point => {
      // 8단어 이내로 응축
      const condensed = point.split(' ').slice(0, 7).join(' ');
      lines.push(`${condensed}.`);
    });

    lines.push(`Save this for later. ✅`);
    return lines.join('\n');
  }

  private buildCaption(master: MasterContent): string {
    // 150자 이내 캡션
    const raw = `${master.core_message} — key insights you need now`;
    return raw.length > 150 ? raw.substring(0, 147) + '...' : raw;
  }

  private buildSubtitles(master: MasterContent): string[] {
    // 자막: 각 줄 최대 8단어
    const lines: string[] = [];
    lines.push(this.buildHook(master));

    master.supporting_points.slice(0, 3).forEach(point => {
      const words = point.split(' ');
      if (words.length <= 8) {
        lines.push(point);
      } else {
        lines.push(words.slice(0, 8).join(' ') + '...');
      }
    });

    lines.push('Follow for more. 👆');
    return lines;
  }

  private generateHashtags(master: MasterContent): string[] {
    const popular = ['#trending', '#viral', '#mustsee', '#instagood', '#explore', '#reels', '#fyp'];
    const niche = master.core_message
      .split(' ')
      .filter(w => w.length > 3)
      .slice(0, 5)
      .map(w => `#${w.replace(/[^a-zA-Z0-9\uAC00-\uD7AF]/g, '').toLowerCase()}`);
    const topicTags = ['#tech', '#ai', '#innovation', '#digital', '#future'];

    return [...niche, ...popular, ...topicTags].slice(0, 20);
  }
}
