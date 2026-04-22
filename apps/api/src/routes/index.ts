// apps/api/src/routes/index.ts
import { Router } from 'express';
import * as controllers from '../controllers';

const router = Router();

// Dashboard
router.get('/dashboard/summary', controllers.getSummary);
router.get('/dashboard/trends', controllers.getTrends);

// Sources
router.get('/sources', controllers.getSources);
router.get('/sources/:id', controllers.getSourceById);
router.post('/sources/ingest', controllers.ingestSource);

// Analysis
import analysisRoutes from './analysis.routes';
router.use('/analysis', analysisRoutes);

// Planning
import planningRoutes from './planning.routes';
router.use('/planning', planningRoutes);

// Generation
import generationRoutes from './generation.routes';
router.use('/generation', generationRoutes);

// Review
import reviewRoutes from './review.routes';
router.use('/review', reviewRoutes);

// Workflow Orchestration
import workflowRoutes from './workflow.routes';
router.use('/workflow', workflowRoutes);

export default router;
