// apps/api/src/controllers/planning.controller.ts
import { Request, Response } from 'express';
import { planningService } from '../services/planning.service';

export const runPlanning = async (req: Request, res: Response) => {
  try {
    const result = await planningService.runBatchPlanning();
    res.json(result);
  } catch (error: any) {
    console.error('Batch planning failed:', error);
    res.status(500).json({ error: 'Planning failed', message: error.message });
  }
};

export const getBriefs = async (req: Request, res: Response) => {
  try {
    const briefs = await planningService.getAllBriefs();
    res.json(briefs);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch briefs', message: error.message });
  }
};

export const getBriefById = async (req: Request, res: Response) => {
  try {
    const brief = await planningService.getBriefById(req.params.id);
    if (!brief) return res.status(404).json({ error: 'Brief not found' });
    res.json(brief);
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to fetch brief', message: error.message });
  }
};
