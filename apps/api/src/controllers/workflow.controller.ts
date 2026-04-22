// apps/api/src/controllers/workflow.controller.ts
import { Request, Response } from 'express';
import { workflowService, RunOptions } from '../services/workflow/workflow.service';

export const runE2E = async (req: Request, res: Response) => {
  try {
    const options: RunOptions = req.body || {};
    const report = await workflowService.runE2EPipeline(options);
    res.json(report);
  } catch (error: any) {
    console.error('E2E Pipeline error:', error);
    res.status(500).json({ error: error.message });
  }
};
