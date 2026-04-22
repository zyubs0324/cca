import { z } from 'zod';

export const IngestSourceSchema = z.object({
  source_type: z.string({ message: "source_type is required" }).min(1, "source_type is required"),
  title: z.string({ message: "title is required" }).min(1, "title is required"),
  url: z.string({ message: "url is required" }).url("Invalid URL format"),
  author: z.string().optional(),
  original_language: z.string().optional(),
  published_at: z.union([z.string(), z.date()]).optional(),
  raw_payload: z.any().default({}),
  dedup_hash: z.string().optional(),
});

export type IngestSourceDto = z.infer<typeof IngestSourceSchema>;

export function validateIngestSource(data: any): IngestSourceDto {
  try {
    return IngestSourceSchema.parse(data);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      const firstIssue = error.issues[0];
      throw new Error(firstIssue.message);
    }
    throw error;
  }
}
