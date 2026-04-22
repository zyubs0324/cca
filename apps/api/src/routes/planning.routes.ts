// apps/api/src/routes/planning.routes.ts
import { Router } from 'express';
import * as planningController from '../controllers/planning.controller';

const router = Router();

router.post('/run', planningController.runPlanning);
router.get('/briefs', planningController.getBriefs);
router.get('/briefs/:id', planningController.getBriefById);

export default router;
