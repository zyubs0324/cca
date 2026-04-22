// apps/api/src/controllers/review.controller.ts
import { Request, Response } from 'express';
import { reviewService } from '../services/review.service';

export const getReviewQueue = async (req: Request, res: Response) => {
  try {
    const sortBy = (req.query.sortBy as any) || 'latest';
    const items = await reviewService.getReviewQueue(sortBy);
    res.json({ success: true, data: items, count: items.length });
  } catch (error: any) {
    res.status(500).json({ success: false, error: 'Failed to fetch review queue', message: error.message });
  }
};

export const submitToReview = async (req: Request, res: Response) => {
  try {
    const { draftId, assignedTo } = req.body;
    if (!draftId) return res.status(400).json({ success: false, error: 'draftId is required' });
    
    const result = await reviewService.submitDraftToReview(draftId, assignedTo);
    res.status(201).json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, error: 'Failed to submit draft to review', message: error.message });
  }
};

export const approveReviewItem = async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { checklist, feedback } = req.body;
    
    if (!checklist) return res.status(400).json({ success: false, error: 'checklist is required' });

    await reviewService.approveItem(reviewId, checklist, feedback);
    res.json({ success: true, message: 'Item approved successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: 'Review approval failed', message: error.message });
  }
};

export const rejectReviewItem = async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { reasonCode, feedback } = req.body;

    if (!reasonCode || !feedback) {
        return res.status(400).json({ success: false, error: 'reasonCode and feedback are required' });
    }

    await reviewService.rejectItem(reviewId, reasonCode, feedback);
    res.json({ success: true, message: 'Item rejected successfully' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: 'Review rejection failed', message: error.message });
  }
};

export const editAndApproveItem = async (req: Request, res: Response) => {
  try {
    const { reviewId } = req.params;
    const { content, feedback } = req.body;

    if (!content) return res.status(400).json({ success: false, error: 'content is required' });

    const result = await reviewService.editAndApprove(reviewId, content, feedback);
    res.json({ success: true, message: 'Item edited and approved', newConfidence: result.newConfidence });
  } catch (error: any) {
    res.status(500).json({ success: false, error: 'Edit and approval failed', message: error.message });
  }
};
