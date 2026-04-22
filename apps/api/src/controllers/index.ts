// apps/api/src/controllers/dashboard.controller.ts
import { Request, Response } from 'express';
import { DashboardService } from '../services';

const dashboardService = new DashboardService();

export const getSummary = async (req: Request, res: Response) => {
  try {
    const data = await dashboardService.getSummary();
    res.json({ success: true, data, timestamp: new Date().toISOString() });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getTrends = async (req: Request, res: Response) => {
  const data = await dashboardService.getTrends();
  res.json({ success: true, data, timestamp: new Date().toISOString() });
};

// apps/api/src/controllers/sources.controller.ts
import { SourcesService } from '../services';
import { sourceIngestService } from '../services/source-ingest.service';
import { validateIngestSource } from '../dtos/source.dto';

const sourcesService = new SourcesService();

export const getSources = async (req: Request, res: Response) => {
  try {
    const data = await sourcesService.findAll();
    res.json({ success: true, data, timestamp: new Date().toISOString() });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getSourceById = async (req: Request, res: Response) => {
  const data = await sourcesService.findById(req.params.id);
  res.json({ success: true, data, timestamp: new Date().toISOString() });
};

export const ingestSource = async (req: Request, res: Response) => {
  try {
    const validatedData = validateIngestSource(req.body);
    const result = await sourceIngestService.ingest(validatedData);
    res.json({ success: true, ...result });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
};

export * from './analysis.controller';
export * from './planning.controller';
export * from './generation.controller';
export * from './review.controller';
