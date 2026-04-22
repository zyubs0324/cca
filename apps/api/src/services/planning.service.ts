// apps/api/src/services/planning.service.ts
import { db } from '../lib/db';
import { BriefBuilder, BriefSource, BriefScores } from '../lib/brief-builder';
import { auditService } from './audit.service';

export class PlanningService {
  async runBatchPlanning() {
    console.log('Starting batch planning execution...');

    // 1. Fetch opportunities with status 'draft'
    const oppsRes = await db.query(
      `SELECT o.id, o.topic_id, c.cluster_name 
       FROM content_opportunities o
       JOIN topic_clusters c ON o.topic_id = c.id
       WHERE o.status = 'draft'`
    );
    const opportunities = oppsRes.rows;

    if (opportunities.length === 0) {
      return { message: "No draft opportunities to process.", processedCount: 0 };
    }

    let processedCount = 0;

    for (const opp of opportunities) {
      // 2. Fetch linked sources
      const sourcesRes = await db.query(
        `SELECT si.id, si.title, si.source_url as url
         FROM topic_cluster_items tci
         JOIN source_items si ON tci.source_item_id = si.id
         WHERE tci.cluster_id = $1`,
        [opp.topic_id]
      );
      const sources: BriefSource[] = sourcesRes.rows;

      // 3. Fetch scores
      const scoresRes = await db.query(
        `SELECT freshness_score, popularity_score, question_intent_score, 
                business_fit_score, confidence_score, final_score
         FROM topic_scores
         WHERE topic_id = $1`,
        [opp.topic_id]
      );
      
      if (scoresRes.rows.length === 0) {
        console.warn(`No scores found for topic ${opp.topic_id}, skipping.`);
        continue;
      }

      const s = scoresRes.rows[0];
      const scores: BriefScores = {
        freshness: Number(s.freshness_score),
        popularity: Number(s.popularity_score),
        questionIntent: Number(s.question_intent_score),
        businessFit: Number(s.business_fit_score),
        confidence: Number(s.confidence_score),
        final: Number(s.final_score)
      };

      // 4. Build Structured Brief Data
      const briefData = BriefBuilder.build(opp.cluster_name, sources, scores);

      // 5. Insert into content_briefs
      const briefRes = await db.query(
        `INSERT INTO content_briefs (
          opportunity_id, title, outline, status, brief_data, confidence_context
        ) VALUES ($1, $2, $3, 'draft', $4, $5) RETURNING id`,
        [
          opp.id, 
          briefData.title_options[0], // Primary title
          briefData.key_message,      // Outline uses key message
          JSON.stringify(briefData),
          JSON.stringify(scores)      // Propagation of confidence
        ]
      );
      const briefId = briefRes.rows[0].id;

      // 6. Update Content Opportunity
      const oppInputData = {
        opportunity_reason: briefData.opportunity_reason,
        target_audience_hint: briefData.target_audience_hint,
        content_angle: briefData.content_angle
      };

      await db.query(
        `UPDATE content_opportunities 
         SET status = 'qualified', opportunity_data = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [JSON.stringify(oppInputData), opp.id]
      );

      // 7. Audit Log
      await auditService.createLog({
        entityType: 'PLANNING',
        entityId: briefId,
        action: 'CREATE_BRIEF',
        auditPayload: { opportunityId: opp.id, topicName: opp.cluster_name }
      });

      processedCount++;
    }

    return {
      message: "Batch planning completed",
      processedCount
    };
  }

  async getAllBriefs() {
    const res = await db.query(
      `SELECT b.id, b.title, b.status, b.created_at, o.topic_id, c.cluster_name
       FROM content_briefs b
       JOIN content_opportunities o ON b.opportunity_id = o.id
       JOIN topic_clusters c ON o.topic_id = c.id
       ORDER BY b.created_at DESC`
    );
    return res.rows;
  }

  async getBriefById(id: string) {
    const res = await db.query(
      `SELECT b.*, o.opportunity_data, ts.final_score as confidence_score
       FROM content_briefs b
       JOIN content_opportunities o ON b.opportunity_id = o.id
       JOIN topic_scores ts ON o.topic_id = ts.topic_id
       WHERE b.id = $1`,
      [id]
    );
    return res.rows[0];
  }
}

export const planningService = new PlanningService();
