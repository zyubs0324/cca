// apps/api/src/dtos/common.dto.ts
import { z } from 'zod';

export const IdParamSchema = z.object({
  id: z.string().uuid(),
});

export const SuccessResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    timestamp: z.string().datetime(),
  });

// apps/api/src/dtos/dashboard.dto.ts

export const DashboardSummarySchema = z.object({
  new_sources: z.number(),
  active_topics: z.number(),
  pending_opportunities: z.number(),
  pending_briefs: z.number(),
  review_needed: z.number(),
});

// apps/api/src/dtos/sources.dto.ts

export const SourceResponseSchema = z.object({
  id: z.string().uuid(),
  source_url: z.string().url(),
  author: z.string().optional(),
  title: z.string().optional(),
  status: z.enum(['new', 'analyzed', 'archived']),
  created_at: z.string().datetime(),
});

// apps/api/src/dtos/review.dto.ts

export const ReviewActionSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  feedback: z.string().optional(),
});
