// apps/api/src/routes/analysis.routes.ts
import { Router } from 'express';
import { runAnalysis } from '../controllers/analysis.controller';

const router = Router();

router.post('/run', runAnalysis);

export default router;
