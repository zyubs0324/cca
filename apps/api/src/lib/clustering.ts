// apps/api/src/lib/clustering.ts

export interface ClusterSource {
  id: string;
  title: string;
  keywords?: string[];
}

export class ClusteringUtil {
  private static SIMILARITY_THRESHOLD = 0.3; // Deterministic threshold

  /**
   * Groups items based on token overlap in titles or shared keywords.
   * STRICT DETERMINISTIC LOGIC: No fuzzy matching, no embeddings.
   */
  static groupItems(items: ClusterSource[]): string[][] {
    const clusters: string[][] = [];
    const processedIndices = new Set<number>();

    for (let i = 0; i < items.length; i++) {
      if (processedIndices.has(i)) continue;

      const currentCluster = [items[i].id];
      processedIndices.add(i);

      for (let j = i + 1; j < items.length; j++) {
        if (processedIndices.has(j)) continue;

        if (this.isSimilar(items[i], items[j])) {
          currentCluster.push(items[j].id);
          processedIndices.add(j);
        }
      }
      clusters.push(currentCluster);
    }

    return clusters;
  }

  private static isSimilar(a: ClusterSource, b: ClusterSource): boolean {
    // 1. Normalized Title Token Overlap
    const tokensA = this.getTokens(a.title);
    const tokensB = this.getTokens(b.title);
    
    const overlapTokens = tokensA.filter(token => tokensB.includes(token));
    const tokenSimilarity = overlapTokens.length / Math.max(tokensA.length, tokensB.length, 1);

    if (tokenSimilarity >= this.SIMILARITY_THRESHOLD) return true;

    // 2. Keyword Overlap (if available)
    if (a.keywords && b.keywords && a.keywords.length > 0 && b.keywords.length > 0) {
      const overlapKeywords = a.keywords.filter(k => b.keywords?.includes(k));
      const keywordSimilarity = overlapKeywords.length / Math.max(a.keywords.length, b.keywords.length, 1);
      
      if (keywordSimilarity >= this.SIMILARITY_THRESHOLD) return true;
    }

    return false;
  }

  private static getTokens(text: string): string[] {
    return text
      .toLowerCase()
      .replace(/[^\w\s\uAC00-\uD7AF]/g, '') // Keep alphanumeric and Korean characters
      .split(/\s+/)
      .filter(t => t.length > 1); // Ignore single characters/stop words
  }
}
