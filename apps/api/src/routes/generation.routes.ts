// apps/api/src/routes/generation.routes.ts
// Step 8: Content Generation Routes

import { Router } from 'express';
import * as generationController from '../controllers/generation.controller';

const router = Router();

// POST /generation/run — 배치 생성 실행
router.post('/run', generationController.runGeneration);

// POST /generation/brief/:briefId — 특정 브리프 생성
router.post('/brief/:briefId', generationController.generateForBrief);

// GET /generation/brief/:briefId/drafts — 브리프별 초안 조회
router.get('/brief/:briefId/drafts', generationController.getDraftsByBrief);

// GET /generation/drafts/:id — 초안 상세 조회
router.get('/drafts/:id', generationController.getDraftById);

export default router;
