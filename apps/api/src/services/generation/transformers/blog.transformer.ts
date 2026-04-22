// apps/api/src/services/generation/transformers/blog.transformer.ts
// Blog 채널 변환기 — MasterContent → Blog ChannelDraft

import type { ChannelTransformer, MasterContent, ChannelDraft, BlogStructure } from '../../../lib/generation.types';
import { BLOG_PROMPT } from '../../../../../../packages/prompt-templates/blog.prompt';
import { QualityGate } from '../../../lib/quality-gate';

export class BlogTransformer implements ChannelTransformer {
  readonly channelType = 'blog' as const;

  transform(master: MasterContent): ChannelDraft {
    const prompt = BLOG_PROMPT;

    // ── SEO Title (prompt: "50-60 characters with primary keyword") ──
    const seo_title = this.buildSeoTitle(master);

    // ── Meta Description (prompt: "150-160 characters") ──
    const meta_description = this.buildMetaDescription(master);

    // ── Headings (prompt: "Single h1, multiple h2, h3 for subsections") ──
    const headings = this.buildHeadings(master);

    // ── Body (prompt: "structured paragraphs of 2-3 sentences each") ──
    const body = this.buildBody(master);

    // ── FAQ ──
    const faq = this.buildFaq(master);

    // ── Internal Links (placeholder) ──
    const internal_links = [
      `/articles/related-${master.topic_id}`,
      `/guides/${master.core_message.split(' ').slice(0, 2).join('-').toLowerCase()}`,
    ];

    // ── Alt Texts ──
    const alt_texts = [
      `Illustration of ${master.core_message}`,
      `Infographic showing key data points about ${master.core_message.split(' ').slice(0, 3).join(' ')}`,
      `Chart comparing different perspectives on ${master.core_message.split(' ').slice(0, 2).join(' ')}`,
    ];

    const structure: BlogStructure = {
      seo_title,
      meta_description,
      headings,
      body,
      faq,
      internal_links,
      alt_texts,
    };

    // ── Confidence (medium: Blog restructures but stays close to source) ──
    const adjustedConfidence = QualityGate.adjustConfidence(master.confidence_score, 'medium');

    // ── Risk Notes ──
    const riskNotes = [
      ...master.risk_notes,
      'Blog content requires SEO review before publishing',
    ];

    // ── Hook (first paragraph as hook) ──
    const hook = `${master.core_message} is reshaping how professionals approach their work. In this comprehensive guide, we analyze the latest developments and what they mean for you.`;

    return {
      channel_type: this.channelType,
      title: seo_title,
      hook,
      body,
      structure,
      metadata: {
        hashtags: this.generateHashtags(master),
        cta: 'Subscribe to our newsletter for weekly insights.',
        additional: { platform: 'Blog', format: 'article', wordCount: this.countWords(body) },
      },
      estimated_length: { words: this.countWords(body), label: `~${this.countWords(body)} words` },
      tone_style: prompt.tone,
      confidence_score: adjustedConfidence,
      source_references: [...master.source_references],
      risk_notes: riskNotes,
    };
  }

  // ── Internal builders ──

  private buildSeoTitle(master: MasterContent): string {
    const raw = `${master.core_message}: A Strategic Guide for 2026`;
    return raw.length > 60 ? raw.substring(0, 57) + '...' : raw;
  }

  private buildMetaDescription(master: MasterContent): string {
    const raw = `Discover the latest insights on ${master.core_message.toLowerCase()}. This guide covers key trends, expert analysis, and actionable takeaways for professionals.`;
    return raw.length > 160 ? raw.substring(0, 157) + '...' : raw;
  }

  private buildHeadings(master: MasterContent): { h1: string; h2: string[]; h3: string[] } {
    const h1 = `${master.core_message}: Comprehensive Analysis and Strategic Overview`;
    const h2 = [
      'Key Findings and Insights',
      'Supporting Evidence',
      'Alternative Perspectives',
      'Frequently Asked Questions',
      'Conclusion and Next Steps',
    ];
    const h3 = master.supporting_points.slice(0, 4).map(p =>
      p.length > 60 ? p.substring(0, 57) + '...' : p
    );
    return { h1, h2, h3 };
  }

  private buildBody(master: MasterContent): string {
    const sections: string[] = [];

    // Introduction (2-3 sentences per prompt)
    sections.push(
      `## Key Findings and Insights\n\n` +
      `${master.narrative}\n\n` +
      `The following analysis synthesizes perspectives from ${master.source_references.length} industry sources ` +
      `to provide a balanced view of ${master.core_message.toLowerCase()}.`
    );

    // Supporting Evidence
    sections.push(`## Supporting Evidence`);
    master.supporting_points.forEach((point, i) => {
      sections.push(
        `### ${point}\n\n` +
        `This finding highlights a significant development in the field. ` +
        `According to available data, ${point.toLowerCase()} represents a notable trend ` +
        `that professionals should monitor closely.`
      );
    });

    // Counterpoints
    if (master.counterpoints.length > 0) {
      sections.push(`## Alternative Perspectives`);
      master.counterpoints.forEach(cp => {
        sections.push(
          `It is worth noting that ${cp.toLowerCase()} ` +
          `This perspective provides important context for a balanced understanding.`
        );
      });
    }

    // Conclusion
    sections.push(
      `## Conclusion and Next Steps\n\n` +
      `In summary, ${master.core_message.toLowerCase()} presents both opportunities and considerations. ` +
      `${master.target_audience} should evaluate these findings in the context of their specific situation.\n\n` +
      `*Sources: ${master.source_references.join(', ')}*`
    );

    return sections.join('\n\n');
  }

  private buildFaq(master: MasterContent): { question: string; answer: string }[] {
    return master.faq.map(q => ({
      question: q,
      answer: `Based on the analysis of ${master.source_references.length} sources, ${q.toLowerCase().replace('?', '')} ` +
        `is closely related to ${master.core_message.toLowerCase()}. ` +
        `The evidence suggests multiple factors are at play.`,
    }));
  }

  private generateHashtags(master: MasterContent): string[] {
    return master.core_message
      .split(' ')
      .filter(w => w.length > 3)
      .slice(0, 5)
      .map(w => `#${w.replace(/[^a-zA-Z0-9\uAC00-\uD7AF]/g, '')}`);
  }

  private countWords(text: string): number {
    return text.split(/\s+/).filter(w => w.length > 0).length;
  }
}
