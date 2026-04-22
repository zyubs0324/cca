// apps/api/src/controllers/analysis.controller.ts
import { Request, Response } from 'express';
import { analysisService } from '../services/analysis.service';

export const runAnalysis = async (req: Request, res: Response) => {
  try {
    const result = await analysisService.runBatchAnalysis();
    res.json(result);
  } catch (error: any) {
    console.error('Analysis execution failed:', error);
    res.status(500).json({ error: 'Analysis failed', message: error.message });
  }
};
