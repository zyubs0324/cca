// apps/api/src/controllers/generation.controller.ts
// Step 8: Content Generation HTTP Handlers

import { Request, Response } from 'express';
import { generationService } from '../services/generation/generation.service';

export const runGeneration = async (req: Request, res: Response) => {
  try {
    const result = await generationService.runBatchGeneration();
    res.json({ success: true, ...result });
  } catch (error: any) {
    console.error('Batch generation failed:', error);
    res.status(500).json({ success: false, error: 'Generation failed', message: error.message });
  }
};

export const generateForBrief = async (req: Request, res: Response) => {
  try {
    const result = await generationService.generateForBrief(req.params.briefId);
    res.json({ success: true, ...result });
  } catch (error: any) {
    if (error.message.includes('not found')) {
      return res.status(404).json({ success: false, error: error.message });
    }
    console.error('Brief generation failed:', error);
    res.status(500).json({ success: false, error: 'Generation failed', message: error.message });
  }
};

export const getDraftsByBrief = async (req: Request, res: Response) => {
  try {
    const drafts = await generationService.getDraftsByBrief(req.params.briefId);
    res.json({ success: true, data: drafts, count: drafts.length });
  } catch (error: any) {
    res.status(500).json({ success: false, error: 'Failed to fetch drafts', message: error.message });
  }
};

export const getDraftById = async (req: Request, res: Response) => {
  try {
    const draft = await generationService.getDraftById(req.params.id);
    if (!draft) return res.status(404).json({ success: false, error: 'Draft not found' });
    res.json({ success: true, data: draft });
  } catch (error: any) {
    res.status(500).json({ success: false, error: 'Failed to fetch draft', message: error.message });
  }
};
