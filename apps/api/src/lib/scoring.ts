// apps/api/src/lib/scoring.ts

export interface ScoringInput {
  title: string;
  createdAt: Date;
  rawPayload: any;
}

export class ScoringUtil {
  private static BUSINESS_KEYWORDS = ["AI", "Automation", "Workflow", "Integration", "Efficiency"];

  /**
   * Calculates the 6 required metrics for a cluster of sources.
   * All scores are normalized to 0.0 - 10.0 scale.
   */
  static calculate(sources: ScoringInput[]) {
    if (sources.length === 0) return this.getZeroScores();

    const freshness = this.calcFreshness(sources);
    const popularity = this.calcPopularity(sources);
    const questionIntent = this.calcQuestionIntent(sources);
    const businessFit = this.calcBusinessFit(sources);
    const confidence = this.calcConfidence(sources);

    // Final Score: Weighted sum (50% Market/Freshness, 50% Intent/Fit)
    const final = (
      (freshness * 0.15) + 
      (popularity * 0.25) + 
      (questionIntent * 0.20) + 
      (businessFit * 0.30) + 
      (confidence * 0.10)
    );

    return {
      freshness: Number(freshness.toFixed(2)),
      popularity: Number(popularity.toFixed(2)),
      questionIntent: Number(questionIntent.toFixed(2)),
      businessFit: Number(businessFit.toFixed(2)),
      confidence: Number(confidence.toFixed(2)),
      final: Number(final.toFixed(2))
    };
  }

  private static calcFreshness(sources: ScoringInput[]): number {
    const now = new Date();
    const latestDate = new Date(Math.max(...sources.map(s => s.createdAt.getTime())));
    const diffHours = (now.getTime() - latestDate.getTime()) / (1000 * 60 * 60);
    
    // Within 24 hours = 10, decays linearly over 7 days to 0
    if (diffHours <= 24) return 10;
    const decayDays = (diffHours - 24) / 24;
    const score = 10 - (decayDays / 7) * 10;
    return Math.max(0, score);
  }

  private static calcPopularity(sources: ScoringInput[]): number {
    let totalEngagement = 0;
    sources.forEach(s => {
      const p = s.rawPayload || {};
      totalEngagement += (Number(p.likes) || 0) + (Number(p.views) / 100 || 0) + (Number(p.comments) * 5 || 0);
    });
    
    const avgEngagement = totalEngagement / sources.length;
    // Normalized: 100 engagement units = 10 points
    return Math.min(10, avgEngagement / 10);
  }

  private static calcQuestionIntent(sources: ScoringInput[]): number {
    const questionPatterns = [/\?/, /어떻게/, /왜/, /방법/, /how to/, /why/i];
    const matchCount = sources.filter(s => 
      questionPatterns.some(p => p.test(s.title))
    ).length;
    
    return (matchCount / sources.length) * 10;
  }

  private static calcBusinessFit(sources: ScoringInput[]): number {
    let totalMatches = 0;
    sources.forEach(s => {
      const titleLower = s.title.toLowerCase();
      const matches = this.BUSINESS_KEYWORDS.filter(k => titleLower.includes(k.toLowerCase())).length;
      totalMatches += matches;
    });
    
    const avgMatches = totalMatches / sources.length;
    // 2 or more related keywords = 10 points
    return Math.min(10, (avgMatches / 2) * 10);
  }

  private static calcConfidence(sources: ScoringInput[]): number {
    // Proportional to cluster size: 1 source = 2.0, 5 sources = 10.0
    return Math.min(10, sources.length * 2);
  }

  private static getZeroScores() {
    return { freshness: 0, popularity: 0, questionIntent: 0, businessFit: 0, confidence: 0, final: 0 };
  }
}
