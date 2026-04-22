// apps/api/src/services/generation/transformers/website.transformer.ts
// Website Landing Page 채널 변환기 — MasterContent → Website ChannelDraft

import type { ChannelTransformer, MasterContent, ChannelDraft, WebsiteStructure } from '../../../lib/generation.types';
import { WEBSITE_PROMPT } from '../../../../../../packages/prompt-templates/website.prompt';
import { QualityGate } from '../../../lib/quality-gate';

export class WebsiteTransformer implements ChannelTransformer {
  readonly channelType = 'website' as const;

  transform(master: MasterContent): ChannelDraft {
    const prompt = WEBSITE_PROMPT;

    // ── H1 (prompt: "clear, benefit-driven headline") ──
    const h1 = `${master.core_message}: What You Need to Know`;

    // ── H2 sections (prompt: "scannable blocks") ──
    const h2 = [
      'Why This Matters',
      'Key Insights',
      'Evidence and Analysis',
      'Questions & Answers',
    ];

    // ── Summary Box (prompt: "2-3 sentence executive summary") ──
    const summary_box = this.buildSummaryBox(master);

    // ── Body (prompt: "hero → evidence → CTA flow") ──
    const body = this.buildBody(master);

    // ── CTA (prompt: "single clear action statement") ──
    const cta = `Get the full strategic report on ${master.core_message.split(' ').slice(0, 3).join(' ')} — Download now.`;

    // ── FAQ Schema (prompt: "Schema.org FAQPage format") ──
    const faq_schema = this.buildFaqSchema(master);

    // ── JSON-LD (prompt: "valid JSON-LD for SEO structured data") ──
    const json_ld = this.buildJsonLd(master, h1, faq_schema);

    const structure: WebsiteStructure = {
      h1,
      h2,
      summary_box,
      body,
      cta,
      faq_schema,
      json_ld,
    };

    // ── Confidence (medium: structured but stays close to source) ──
    const adjustedConfidence = QualityGate.adjustConfidence(master.confidence_score, 'medium');

    // ── Risk Notes ──
    const riskNotes = [
      ...master.risk_notes,
      'Website content requires legal review if used for commercial landing pages',
    ];

    // ── Hook ──
    const hook = summary_box;

    return {
      channel_type: this.channelType,
      title: h1,
      hook,
      body,
      structure,
      metadata: {
        cta,
        additional: { platform: 'Website', format: 'landing-page', hasJsonLd: true },
      },
      estimated_length: { words: this.countWords(body), label: `~${this.countWords(body)} words landing page` },
      tone_style: prompt.tone,
      confidence_score: adjustedConfidence,
      source_references: [...master.source_references],
      risk_notes: riskNotes,
    };
  }

  // ── Internal builders ──

  private buildSummaryBox(master: MasterContent): string {
    return (
      `${master.core_message} is a rapidly evolving area drawing attention from ${master.target_audience.toLowerCase()}. ` +
      `Our analysis of ${master.source_references.length} sources reveals key patterns that professionals should understand. ` +
      `Read below for the complete breakdown.`
    );
  }

  private buildBody(master: MasterContent): string {
    const sections: string[] = [];

    // Hero section
    sections.push(
      `<section class="hero">\n` +
      `<p>${master.narrative}</p>\n` +
      `</section>`
    );

    // Key Insights
    sections.push(
      `<section class="insights">\n` +
      `<h2>Key Insights</h2>\n` +
      `<ul>\n` +
      master.supporting_points.map(p => `  <li>${p}</li>`).join('\n') +
      `\n</ul>\n` +
      `</section>`
    );

    // Evidence
    if (master.counterpoints.length > 0) {
      sections.push(
        `<section class="evidence">\n` +
        `<h2>Evidence and Analysis</h2>\n` +
        master.counterpoints.map(cp =>
          `<p>${cp}</p>`
        ).join('\n') +
        `\n</section>`
      );
    }

    // Source attribution
    sections.push(
      `<section class="sources">\n` +
      `<p><em>Based on analysis of: ${master.source_references.join(', ')}</em></p>\n` +
      `</section>`
    );

    return sections.join('\n\n');
  }

  private buildFaqSchema(master: MasterContent): { question: string; answer: string }[] {
    return master.faq.map(q => ({
      question: q,
      answer: `This question is addressed through our analysis of ${master.core_message.toLowerCase()}. ` +
        `Multiple sources indicate that this topic requires consideration of both opportunities and risks.`,
    }));
  }

  private buildJsonLd(
    master: MasterContent,
    headline: string,
    faqItems: { question: string; answer: string }[]
  ): string {
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      headline,
      description: `Comprehensive analysis of ${master.core_message}`,
      mainEntity: faqItems.map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };

    return JSON.stringify(jsonLd, null, 2);
  }

  private countWords(text: string): number {
    // HTML 태그 제거 후 단어 수 계산
    const cleaned = text.replace(/<[^>]*>/g, '');
    return cleaned.split(/\s+/).filter(w => w.length > 0).length;
  }
}
