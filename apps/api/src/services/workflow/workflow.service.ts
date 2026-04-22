// apps/api/src/services/workflow/workflow.service.ts
import { db } from '../../lib/db';
import { analysisService } from '../analysis.service';
import { planningService } from '../planning.service';
import { generationService } from '../generation/generation.service';
import { reviewService } from '../review.service';
import { auditService } from '../audit.service';

export interface RunOptions {
  limit?: number;
  source_ids?: string[];
  dry_run?: boolean;
  skip_stages?: string[];
}

export interface PipelineReport {
  execution_id: string;
  started_at: string;
  finished_at: string;
  duration_ms: number;
  analysis: { processed: number; success: number; failed: number; failed_ids: string[]; };
  planning: { processed: number; success: number; failed: number; failed_ids: string[]; };
  generation: { processed: number; success: number; failed: number; failed_ids: string[]; };
  review: { submitted: number; skipped: number; failed: number; failed_ids: string[]; };
}

export class WorkflowService {
  async runE2EPipeline(options: RunOptions = {}): Promise<PipelineReport> {
    const execution_id = `e2e_${Date.now()}`;
    const started_at = new Date().toISOString();
    const startTime = Date.now();

    const report: PipelineReport = {
      execution_id,
      started_at,
      finished_at: '',
      duration_ms: 0,
      analysis: { processed: 0, success: 0, failed: 0, failed_ids: [] },
      planning: { processed: 0, success: 0, failed: 0, failed_ids: [] },
      generation: { processed: 0, success: 0, failed: 0, failed_ids: [] },
      review: { submitted: 0, skipped: 0, failed: 0, failed_ids: [] },
    };

    const skipStages = options.skip_stages || [];

    await auditService.createLog({
      entityType: 'PIPELINE',
      entityId: execution_id,
      action: 'PIPELINE_START',
      auditPayload: { options }
    });

    if (options.dry_run) {
      // Simulate counts by checking current "new"/"draft" item counts
      const newSources = await db.query("SELECT id FROM source_items WHERE status = 'new'");
      const activeOpps = await db.query("SELECT id FROM content_opportunities WHERE status = 'draft'");
      const draftBriefs = await db.query(`SELECT id FROM content_briefs WHERE status = 'draft' AND NOT EXISTS (SELECT 1 FROM channel_drafts cd WHERE cd.brief_id = content_briefs.id)`);
      const unreviewedDrafts = await db.query(`SELECT id FROM channel_drafts WHERE status = 'draft' AND id NOT IN (SELECT draft_id FROM review_queue_items)`);

      report.analysis.processed = newSources.rowCount || 0;
      report.planning.processed = activeOpps.rowCount || 0;
      report.generation.processed = draftBriefs.rowCount || 0;
      report.review.submitted = unreviewedDrafts.rowCount || 0;
      
      report.finished_at = new Date().toISOString();
      report.duration_ms = Date.now() - startTime;
      
      await auditService.createLog({
        entityType: 'PIPELINE',
        entityId: execution_id,
        action: 'PIPELINE_END',
        auditPayload: { report, dry_run: true }
      });
      return report;
    }

    // 1. ANALYSIS STAGE
    if (!skipStages.includes('analysis')) {
      const beforeIdsRes = await db.query("SELECT id FROM source_items WHERE status = 'new'");
      const beforeIds = beforeIdsRes.rows.map(r => r.id);
      report.analysis.processed = beforeIds.length;

      try {
        await analysisService.runBatchAnalysis();
        const afterIdsRes = await db.query("SELECT id FROM source_items WHERE status = 'new'");
        const afterIds = afterIdsRes.rows.map(r => r.id);
        
        report.analysis.failed_ids = afterIds.filter(id => beforeIds.includes(id));
        report.analysis.failed = report.analysis.failed_ids.length;
        report.analysis.success = report.analysis.processed - report.analysis.failed;
      } catch (err) {
        // If whole batch crashed, everything counts as failed
        report.analysis.failed = beforeIds.length;
        report.analysis.failed_ids = beforeIds;
        console.error(`[E2E] Analysis error:`, err);
      }
      
      await auditService.createLog({
        entityType: 'PIPELINE',
        entityId: execution_id,
        action: 'PIPELINE_STAGE_COMPLETE',
        auditPayload: { stage: 'analysis', stats: report.analysis }
      });
    }

    // 2. PLANNING STAGE
    if (!skipStages.includes('planning')) {
      const beforeIdsRes = await db.query("SELECT id FROM content_opportunities WHERE status = 'draft'");
      const beforeIds = beforeIdsRes.rows.map(r => r.id);
      report.planning.processed = beforeIds.length;

      try {
        await planningService.runBatchPlanning();
        const afterIdsRes = await db.query("SELECT id FROM content_opportunities WHERE status = 'draft'");
        const afterIds = afterIdsRes.rows.map(r => r.id);
        
        report.planning.failed_ids = afterIds.filter(id => beforeIds.includes(id));
        report.planning.failed = report.planning.failed_ids.length;
        report.planning.success = report.planning.processed - report.planning.failed;
      } catch (err) {
        report.planning.failed = beforeIds.length;
        report.planning.failed_ids = beforeIds;
        console.error(`[E2E] Planning error:`, err);
      }

      await auditService.createLog({
        entityType: 'PIPELINE',
        entityId: execution_id,
        action: 'PIPELINE_STAGE_COMPLETE',
        auditPayload: { stage: 'planning', stats: report.planning }
      });
    }

    // 3. GENERATION STAGE
    if (!skipStages.includes('generation')) {
      const beforeIdsRes = await db.query(`SELECT id FROM content_briefs WHERE status = 'draft' AND NOT EXISTS (SELECT 1 FROM channel_drafts cd WHERE cd.brief_id = content_briefs.id)`);
      const beforeIds = beforeIdsRes.rows.map(r => r.id);
      report.generation.processed = beforeIds.length;

      try {
         await generationService.runBatchGeneration();
         const afterIdsRes = await db.query(`SELECT id FROM content_briefs WHERE status = 'draft' AND NOT EXISTS (SELECT 1 FROM channel_drafts cd WHERE cd.brief_id = content_briefs.id)`);
         const afterIds = afterIdsRes.rows.map(r => r.id);
        
         report.generation.failed_ids = afterIds.filter(id => beforeIds.includes(id));
         report.generation.failed = report.generation.failed_ids.length;
         report.generation.success = report.generation.processed - report.generation.failed;
      } catch (err) {
         report.generation.failed = beforeIds.length;
         report.generation.failed_ids = beforeIds;
         console.error(`[E2E] Generation error:`, err);
      }

      await auditService.createLog({
        entityType: 'PIPELINE',
        entityId: execution_id,
        action: 'PIPELINE_STAGE_COMPLETE',
        auditPayload: { stage: 'generation', stats: report.generation }
      });
    }

    // 4. REVIEW STAGE
    // Query recently created drafts (status 'draft')
    let draftQuery = "SELECT id FROM channel_drafts WHERE status = 'draft' AND id NOT IN (SELECT draft_id FROM review_queue_items)";
    const params: any[] = [];
    
    // Safety Option C checks already implemented in the sub-query NOT IN review_queue_items.
    const draftsToReview = await db.query(draftQuery, params);
    
    let docsToProcess = draftsToReview.rows;
    if (options.limit && docsToProcess.length > options.limit) {
      docsToProcess = docsToProcess.slice(0, options.limit);
    }

    for (const draft of docsToProcess) {
      try {
        // Redundant pre-check (Review Queue Safety Check required by prompt)
        const check = await db.query('SELECT id FROM review_queue_items WHERE draft_id = $1', [draft.id]);
        if (check.rows.length > 0) {
           report.review.skipped++;
           continue;
        }
        
        await reviewService.submitDraftToReview(draft.id);
        report.review.submitted++;
      } catch (e) {
        console.error(`[E2E] Review submit error on draft ${draft.id}:`, e);
        report.review.failed++;
        report.review.failed_ids.push(draft.id);
      }
    }
    
    await auditService.createLog({
        entityType: 'PIPELINE',
        entityId: execution_id,
        action: 'PIPELINE_STAGE_COMPLETE',
        auditPayload: { stage: 'review', stats: report.review }
    });

    report.finished_at = new Date().toISOString();
    report.duration_ms = Date.now() - startTime;

    await auditService.createLog({
      entityType: 'PIPELINE',
      entityId: execution_id,
      action: 'PIPELINE_END',
      auditPayload: { report, dry_run: false }
    });

    return report;
  }
}

export const workflowService = new WorkflowService();
