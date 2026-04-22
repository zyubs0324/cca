// apps/api/src/routes/review.routes.ts
import { Router } from 'express';
import * as reviewController from '../controllers/review.controller';

const router = Router();

// Queue management
router.get('/queue', reviewController.getReviewQueue);
router.post('/submit', reviewController.submitToReview);

// Review actions
router.post('/:reviewId/approve', reviewController.approveReviewItem);
router.post('/:reviewId/reject', reviewController.rejectReviewItem);
router.post('/:reviewId/edit-approve', reviewController.editAndApproveItem);

export default router;
