// apps/api/src/lib/brief-builder.ts

export interface BriefSource {
  id: string;
  title: string;
  url?: string;
}

export interface BriefScores {
  freshness: number;
  popularity: number;
  questionIntent: number;
  businessFit: number;
  confidence: number;
  final: number;
}

export interface BriefStructuredData {
  opportunity_reason: string;
  target_audience_hint: string;
  content_angle: string;
  title_options: string[];
  key_message: string;
  supporting_points: string[];
  counterpoints: string[];
  faq: string[];
  risk_notes: string[];
}

export class BriefBuilder {
  static build(topicName: string, sources: BriefSource[], scores: BriefScores): BriefStructuredData {
    const mainKeyword = topicName.split(' ')[0] || 'Topic';
    
    return {
      opportunity_reason: this.generateReason(scores),
      target_audience_hint: this.generateAudience(topicName),
      content_angle: this.generateAngle(scores, topicName),
      title_options: this.generateTitles(topicName, sources),
      key_message: `This content provides a comprehensive overview of ${topicName}, synthesized from ${sources.length} distinct industry sources.`,
      supporting_points: sources.map(s => s.title).slice(0, 5),
      counterpoints: [
        `Historical dependency on ${mainKeyword} patterns may not predict future shifts.`,
        "Alternative viewpoints suggest a more conservative adoption rate."
      ],
      faq: [
        `What are the immediate benefits of ${topicName}?`,
        `How does this trend compare to existing ${mainKeyword} solutions?`,
        "What are the implementation prerequisites?"
      ],
      risk_notes: this.generateRiskNotes(scores, sources.length)
    };
  }

  private static generateReason(scores: BriefScores): string {
    if (scores.final >= 9.0) return "Exceptional market momentum and high relevance.";
    if (scores.businessFit >= 8.0) return "Strong alignment with core business automation goals.";
    if (scores.freshness >= 8.0) return "Emerging trend with immediate informational value.";
    return "Consolidated market interest from multiple sources.";
  }

  private static generateAudience(topicName: string): string {
    return `Decision makers and practitioners evaluating ${topicName} integration.`;
  }

  private static generateAngle(scores: BriefScores, topicName: string): string {
    if (scores.questionIntent >= 7.0) return "Explainer / How-to guide addressing common practitioner queries.";
    if (scores.freshness >= 8.0) return "Breaking news / Trend analysis on the latest developments.";
    return "Strategic overview and comparative analysis for long-term planning.";
  }

  private static generateTitles(topicName: string, sources: BriefSource[]): string[] {
    const primaryTitle = topicName;
    return [
      `${primaryTitle}: A Comprehensive Strategic Overview`,
      `Top Trends in ${primaryTitle} for 2026`,
      `How to Leverage ${primaryTitle} for Greater Efficiency`
    ];
  }

  private static generateRiskNotes(scores: BriefScores, sourceCount: number): string[] {
    const risks: string[] = ["factual verification recommended", "possible overclaim risk"];
    
    if (sourceCount < 3) {
      risks.push("low source coverage");
    }
    
    if (scores.confidence < 5.0) {
      risks.push("low confidence");
    }
    
    return risks;
  }
}
