// apps/api/src/services/review.service.ts
import { db } from '../lib/db';
import { auditService } from './audit.service';

export interface ReviewChecklist {
  fact_check: boolean;
  source_check: boolean;
  risk_check: boolean;
  structure_check: boolean;
  expression_check: boolean;
}

export class ReviewService {
  /**
   * Sends a draft to the review queue.
   */
  async submitDraftToReview(draftId: string, assignedTo?: string) {
    const draft = await db.query('SELECT * FROM channel_drafts WHERE id = $1', [draftId]);
    if (!draft.rows[0]) throw new Error(`Draft not found: ${draftId}`);

    const draftData = draft.rows[0];
    const structure = typeof draftData.draft_structure === 'string' 
      ? JSON.parse(draftData.draft_structure) 
      : draftData.draft_structure || {};
    
    // Extract AI assist notes from draft metadata
    const metadata = structure._metadata || {};
    const aiAssistNotes = {
      confidence_score: metadata.confidence_score || 0,
      risk_notes: metadata.risk_notes || [],
      source_references: metadata.source_references || []
    };

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      
      // 1. Create review queue item
      const reviewRes = await client.query(`
        INSERT INTO review_queue_items (brief_id, draft_id, assigned_to, ai_assist_notes, status)
        VALUES ($1, $2, $3, $4, 'pending')
        RETURNING *
      `, [draftData.brief_id, draftId, assignedTo, JSON.stringify(aiAssistNotes)]);

      // 2. Update draft status to 'in_review'
      await client.query('UPDATE channel_drafts SET status = \'in_review\' WHERE id = $1', [draftId]);

      // 3. Audit Log
      await auditService.createLog({
        entityType: 'REVIEW',
        entityId: reviewRes.rows[0].id,
        action: 'SUBMIT_TO_REVIEW',
        auditPayload: { draftId, briefId: draftData.brief_id }
      });

      await client.query('COMMIT');
      return reviewRes.rows[0];
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  /**
   * Fetches items from the review queue with sorting.
   */
  async getReviewQueue(sortBy: 'confidence' | 'risk' | 'latest' = 'latest') {
    let orderBy = 'rq.created_at DESC';
    if (sortBy === 'confidence') {
        orderBy = '(rq.ai_assist_notes->>\'confidence_score\')::numeric ASC';
    } else if (sortBy === 'risk') {
        orderBy = 'jsonb_array_length(rq.ai_assist_notes->\'risk_notes\') DESC';
    }

    const query = `
      SELECT 
        rq.*, 
        cd.channel_type, 
        cd.content_body, 
        cd.draft_structure,
        b.title as brief_title
      FROM review_queue_items rq
      JOIN channel_drafts cd ON rq.draft_id = cd.id
      JOIN content_briefs b ON rq.brief_id = b.id
      WHERE rq.status = 'pending'
      ORDER BY ${orderBy}
    `;
    
    const res = await db.query(query);
    return res.rows;
  }

  /**
   * Approves a review item.
   */
  async approveItem(reviewId: string, checklist: ReviewChecklist, feedback?: string) {
    if (!this.validateChecklist(checklist)) {
      throw new Error('All checklist items must be verified for approval.');
    }

    const reviewItem = await db.query('SELECT * FROM review_queue_items WHERE id = $1', [reviewId]);
    if (!reviewItem.rows[0]) throw new Error('Review item not found');

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Update review status
      await client.query(`
        UPDATE review_queue_items 
        SET status = 'approved', feedback = $1 
        WHERE id = $2
      `, [JSON.stringify({ checklist, comment: feedback }), reviewId]);

      // 2. Update draft status to 'ready'
      await client.query(`
        UPDATE channel_drafts SET status = 'ready' WHERE id = $1
      `, [reviewItem.rows[0].draft_id]);

      // 3. Audit Log
      await auditService.createLog({
        entityType: 'REVIEW',
        entityId: reviewId,
        action: 'APPROVE',
        auditPayload: { checklist, feedback }
      });

      await client.query('COMMIT');
      return { success: true };
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  /**
   * Rejects a review item.
   */
  async rejectItem(reviewId: string, reason_code: string, feedback: string) {
    if (!this.isValidReasonCode(reason_code)) {
      throw new Error(`Invalid reason code: ${reason_code}`);
    }

    const reviewItem = await db.query('SELECT * FROM review_queue_items WHERE id = $1', [reviewId]);
    if (!reviewItem.rows[0]) throw new Error('Review item not found');

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Update review status and structured feedback
      await client.query(`
        UPDATE review_queue_items 
        SET status = 'rejected', reason_code = $1, feedback = $2 
        WHERE id = $3
      `, [reason_code, JSON.stringify({ comment: feedback }), reviewId]);

      // 2. Update draft status back to 'draft' for correction
      await client.query(`
        UPDATE channel_drafts SET status = 'draft' WHERE id = $1
      `, [reviewItem.rows[0].draft_id]);

      // 3. Audit Log
      await auditService.createLog({
        entityType: 'REVIEW',
        entityId: reviewId,
        action: 'REJECT',
        auditPayload: { reason_code, feedback }
      });

      await client.query('COMMIT');
      return { success: true };
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  /**
   * Edits content and approves (with confidence penalty).
   */
  async editAndApprove(reviewId: string, newContent: string, feedback?: string) {
    const reviewItem = await db.query(`
      SELECT rq.*, cd.draft_structure 
      FROM review_queue_items rq
      JOIN channel_drafts cd ON rq.draft_id = cd.id
      WHERE rq.id = $1
    `, [reviewId]);
    
    if (!reviewItem.rows[0]) throw new Error('Review item not found');
    const item = reviewItem.rows[0];

    const structure = typeof item.draft_structure === 'string' 
      ? JSON.parse(item.draft_structure) 
      : item.draft_structure || {};
    
    const metadata = structure._metadata || {};
    const oldConfidence = metadata.confidence_score || 0;
    const newConfidence = this.calculatePenalty(oldConfidence);

    // Update structure with penalty and edit flag
    const newStructure = {
      ...structure,
      _metadata: {
        ...metadata,
        confidence_score: newConfidence,
        risk_notes: [...(metadata.risk_notes || []), 'MANUALLY_EDITED: RE-REVIEW_REQUIRED']
      }
    };

    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Update channel_draft content and confidence
      await client.query(`
        UPDATE channel_drafts 
        SET content_body = $1, draft_structure = $2, status = 'ready' 
        WHERE id = $3
      `, [newContent, JSON.stringify(newStructure), item.draft_id]);

      // 2. Update review status
      await client.query(`
        UPDATE review_queue_items SET status = 'approved', feedback = $1 WHERE id = $2
      `, [JSON.stringify({ comment: feedback, penalty_applied: true }), reviewId]);

      // 3. Audit Log
      await auditService.createLog({
        entityType: 'REVIEW',
        entityId: reviewId,
        action: 'EDIT_AND_APPROVE',
        auditPayload: { 
            oldConfidence, 
            newConfidence, 
            feedback,
            contentChanged: true
        }
      });

      await client.query('COMMIT');
      return { success: true, newConfidence };
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  }

  // ─────────────────────────────────────────────
  // Internal Helpers (Protected for testing)
  // ─────────────────────────────────────────────

  protected validateChecklist(checklist: ReviewChecklist): boolean {
    return (
      checklist.fact_check &&
      checklist.source_check &&
      checklist.risk_check &&
      checklist.structure_check &&
      checklist.expression_check
    );
  }

  protected calculatePenalty(confidence: number): number {
    const penalty = 0.2;
    return Math.max(0, parseFloat((confidence - penalty).toFixed(2)));
  }

  protected isValidReasonCode(code: string): boolean {
    const validCodes = ['FACT_ERROR', 'LOW_QUALITY', 'POLICY_RISK', 'DUPLICATION'];
    return validCodes.includes(code);
  }
}

export const reviewService = new ReviewService();
