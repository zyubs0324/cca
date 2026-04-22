// apps/api/src/services/generation/transformers/youtube.transformer.ts
// YouTube 채널 변환기 — MasterContent → YouTube ChannelDraft

import type { ChannelTransformer, MasterContent, ChannelDraft, YouTubeStructure } from '../../../lib/generation.types';
import { YOUTUBE_PROMPT } from '../../../../../../packages/prompt-templates/youtube.prompt';
import { QualityGate } from '../../../lib/quality-gate';

export class YouTubeTransformer implements ChannelTransformer {
  readonly channelType = 'youtube' as const;

  transform(master: MasterContent): ChannelDraft {
    const prompt = YOUTUBE_PROMPT;
    const topic = master.core_message;

    // ── Title Options (5종, prompt.structureConstraints 참조) ──
    const title_options = [
      `${topic} — Everything You Need to Know`,
      `Why ${topic} Changes Everything in 2026`,
      `${topic}: The Complete Breakdown`,
      `I Tested ${topic} — Here's What Happened`,
      `${topic} Explained in Under 10 Minutes`,
    ];

    // ── Thumbnail Text (3종) ──
    const thumbnail_text = [
      `${topic.split(' ').slice(0, 3).join(' ')}?!`,
      `GAME CHANGER`,
      `Must Watch`,
    ];

    // ── Hook (prompt: "strong hook required") ──
    const hook = `What if I told you that ${topic.toLowerCase()} is about to reshape your entire workflow? Stay tuned because this changes everything.`;

    // ── Scripts (short ~60s, medium ~3min, long ~8min) ──
    const shortScript = this.buildShortScript(master);
    const mediumScript = this.buildMediumScript(master);
    const longScript = this.buildLongScript(master);

    // ── Scene Breakdown ──
    const scene_breakdown = [
      '[0:00-0:05] Hook — attention-grabbing question',
      '[0:05-0:30] Context — why this matters now',
      `[0:30-2:00] Core — ${master.supporting_points.length} key insights`,
      '[2:00-2:30] Counterpoint — the other side',
      '[2:30-3:00] CTA — subscribe and comment',
    ];

    // ── Narration Script (spoken-word style per prompt) ──
    const narration_script = this.buildNarrationScript(master);

    // ── Description ──
    const description = this.buildDescription(master);

    // ── Hashtags ──
    const hashtags = this.generateHashtags(master);

    const structure: YouTubeStructure = {
      title_options,
      thumbnail_text,
      scripts: { short: shortScript, medium: mediumScript, long: longScript },
      scene_breakdown,
      narration_script,
      description,
      hashtags,
    };

    // ── Confidence Adjustment (deep transformation) ──
    const adjustedConfidence = QualityGate.adjustConfidence(master.confidence_score, 'deep');

    // ── Risk Notes: 보존 + 채널별 확장 ──
    const riskNotes = [
      ...master.risk_notes,
      'YouTube tone requires careful review for accuracy vs. engagement balance',
    ];

    return {
      channel_type: this.channelType,
      title: title_options[0],
      hook,
      body: longScript,
      structure,
      metadata: {
        hashtags,
        cta: 'Subscribe for more insights like this!',
        additional: { platform: 'YouTube', format: 'video' },
      },
      estimated_length: { seconds: 480, label: '~8min (long ver.)' },
      tone_style: prompt.tone,
      confidence_score: adjustedConfidence,
      source_references: [...master.source_references],
      risk_notes: riskNotes,
    };
  }

  // ── Internal builders (prompt antiPatterns 적용: no blog-style, no passive voice) ──

  private buildShortScript(master: MasterContent): string {
    const points = master.supporting_points.slice(0, 2);
    return [
      `Hey! Let's talk about ${master.core_message}.`,
      ...points.map(p => `Here's the thing — ${p.toLowerCase()}.`),
      `That's the quick rundown. Hit subscribe for the full deep-dive!`,
    ].join('\n\n');
  }

  private buildMediumScript(master: MasterContent): string {
    const points = master.supporting_points.slice(0, 4);
    return [
      `What's going on everyone! Today we're diving into ${master.core_message}.`,
      `${master.narrative}`,
      `Let's break this down:`,
      ...points.map((p, i) => `Point ${i + 1}: ${p}`),
      master.counterpoints.length > 0
        ? `Now, here's the flip side — ${master.counterpoints[0].toLowerCase()}.`
        : '',
      `If you found this helpful, smash that like button and subscribe!`,
    ].filter(Boolean).join('\n\n');
  }

  private buildLongScript(master: MasterContent): string {
    // YouTube antiPattern: "no blog-style paragraphs" → spoken-word 대화체 사용
    const pointsDialogue = master.supporting_points.map((p, i) => {
      const intros = [
        `So here's the deal —`,
        `And check this out —`,
        `Now this one's interesting —`,
        `But wait, there's more —`,
        `Let me tell you something —`,
      ];
      return `${intros[i % intros.length]} ${p.toLowerCase()}. Let that sink in for a second.`;
    });

    const counterpointDialogue = master.counterpoints.map(c =>
      `Now, some folks might say: "${c.toLowerCase()}" — and honestly? That's a fair point. But here's why I still think the bigger picture matters.`
    );

    const faqDialogue = master.faq.map(q =>
      `"${q}" — I get this question ALL the time. And the short answer? It ties right back to what we talked about with ${master.core_message.toLowerCase()}.`
    );

    return [
      `Welcome back to the channel! Today's topic is HUGE — we're talking about ${master.core_message}.`,
      ``,
      `[INTRO — HOOK]`,
      `Before we dive in, let me ask you this: have you ever felt like the ground is shifting under your feet in your industry? Yeah — that's exactly what's happening right now.`,
      ``,
      `[CONTEXT — WHY NOW]`,
      `Here's some context. ${master.narrative} And trust me, you're gonna want to stick around for this one.`,
      ``,
      `[THE MEAT — KEY INSIGHTS]`,
      `Alright, let's get into the good stuff.`,
      ...pointsDialogue,
      ``,
      `[REAL TALK — THE OTHER SIDE]`,
      ...counterpointDialogue,
      ``,
      `[YOUR QUESTIONS — FAQ]`,
      ...faqDialogue,
      ``,
      `[OUTRO — WRAP UP]`,
      `Alright folks, that's a wrap on today's deep dive into ${master.core_message}!`,
      `If this blew your mind even a little bit, smash that subscribe button and drop your take in the comments.`,
      `I read every single one. See you in the next one! ✌️`,
      ``,
      `📚 Sources: ${master.source_references.join(', ')}`,
    ].join('\n');
  }

  private buildNarrationScript(master: MasterContent): string {
    return [
      `[PAUSE] So... ${master.core_message}. [PAUSE]`,
      `Let me paint a picture for you. ${master.narrative}`,
      `The key takeaways? ${master.supporting_points.slice(0, 3).join('. ')}.`,
      `But here's what most people miss — ${master.counterpoints[0] || 'there is always another angle to consider'}.`,
    ].join('\n\n');
  }

  private buildDescription(master: MasterContent): string {
    return [
      `📌 ${master.core_message}`,
      ``,
      `In this video, we explore ${master.target_audience.toLowerCase()}'s key questions about this topic.`,
      ``,
      `⏱️ Timestamps:`,
      `0:00 — Introduction`,
      `0:30 — Key Insights`,
      `2:00 — Counterpoints`,
      `2:30 — FAQ`,
      ``,
      `📚 Sources:`,
      ...master.source_references.map(ref => `• ${ref}`),
      ``,
      `#${master.core_message.split(' ').slice(0, 2).join('')}`,
    ].join('\n');
  }

  private generateHashtags(master: MasterContent): string[] {
    const baseHashtags = ['#Tech', '#2026', '#Insights', '#Analysis'];
    const topicTags = master.core_message
      .split(' ')
      .filter(w => w.length > 3)
      .slice(0, 4)
      .map(w => `#${w.replace(/[^a-zA-Z0-9\uAC00-\uD7AF]/g, '')}`);
    return [...topicTags, ...baseHashtags];
  }
}
