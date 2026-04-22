// apps/api/src/routes/workflow.routes.ts
import { Router } from 'express';
import { runE2E } from '../controllers/workflow.controller';

const router = Router();

router.post('/e2e/run', runE2E);

export default router;
