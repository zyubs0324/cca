// apps/api/src/services/analysis.service.ts
import { db } from '../lib/db';
import { ClusteringUtil, ClusterSource } from '../lib/clustering';
import { ScoringUtil, ScoringInput } from '../lib/scoring';
import { auditService } from './audit.service';

export class AnalysisService {
  private OPPORTUNITY_THRESHOLD = 7.0;

  async runBatchAnalysis() {
    // 1. Fetch only 'new' source items
    const sourcesRes = await db.query(
      "SELECT id, title, created_at, raw_payload FROM source_items WHERE status = 'new'"
    );
    const newSources = sourcesRes.rows;

    if (newSources.length === 0) {
      return { message: "No new source items to analyze", clustersCreated: 0, opportunitiesCreated: 0 };
    }

    // 2. Cluster the batch
    const clusterInputs: ClusterSource[] = newSources.map((s: any) => ({
      id: s.id,
      title: s.title,
      keywords: s.raw_payload?.keywords || []
    }));
    
    const clusters = ClusteringUtil.groupItems(clusterInputs);
    let clustersCreated = 0;
    let opportunitiesCreated = 0;
    const processedSourceIds: string[] = [];

    // 3. Process each cluster
    for (const sourceIds of clusters) {
      const clusterSources = newSources.filter((s: any) => sourceIds.includes(s.id));
      
      // Create Topic Cluster
      const topicRes = await db.query(
        "INSERT INTO topic_clusters (cluster_name, status) VALUES ($1, 'active') RETURNING id",
        [clusterSources[0].title] // Use first item's title as name
      );
      const topicId = topicRes.rows[0].id;
      clustersCreated++;

      // Map Items to Cluster
      for (const sId of sourceIds) {
        await db.query(
          "INSERT INTO topic_cluster_items (cluster_id, source_item_id) VALUES ($1, $2)",
          [topicId, sId]
        );
        processedSourceIds.push(sId);
      }

      // Calculate Scores
      const scoringInputs: ScoringInput[] = clusterSources.map((s: any) => ({
        title: s.title,
        createdAt: new Date(s.created_at),
        rawPayload: s.raw_payload
      }));
      
      const scores = ScoringUtil.calculate(scoringInputs);

      // Save Scores (using explicit columns from migration)
      await db.query(
        `INSERT INTO topic_scores (
          topic_id, popularity_score, freshness_score, question_intent_score, 
          business_fit_score, confidence_score, final_score, total_score, scoring_explanation
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          topicId, 
          scores.popularity, 
          scores.freshness, 
          scores.questionIntent, 
          scores.businessFit, 
          scores.confidence, 
          scores.final,
          scores.final, // Syncing legacy total_score with final_score
          JSON.stringify(scores)
        ]
      );

      // Create Opportunity if threshold met
      if (scores.final >= this.OPPORTUNITY_THRESHOLD) {
        await db.query(
          "INSERT INTO content_opportunities (topic_id, opportunity_type, status) VALUES ($1, 'article', 'draft')",
          [topicId]
        );
        opportunitiesCreated++;
      }
    }

    // 4. Update ONLY the successfully processed source items status to 'analyzed'
    if (processedSourceIds.length > 0) {
      await db.query(
        "UPDATE source_items SET status = 'analyzed' WHERE id = ANY($1)",
        [processedSourceIds]
      );
    }

    await auditService.createLog({
      entityType: 'ANALYSIS',
      entityId: 'BATCH_RUN',
      action: 'RUN_ANALYSIS',
      auditPayload: { 
        sourcesProcessed: processedSourceIds.length, 
        clustersCreated, 
        opportunitiesCreated 
      }
    });

    return {
      message: "Batch analysis completed successfully",
      sourcesProcessed: processedSourceIds.length,
      clustersCreated,
      opportunitiesCreated
    };
  }
}

export const analysisService = new AnalysisService();
