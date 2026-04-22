// apps/api/src/services/source-ingest.service.ts
import { db } from '../lib/db';
import { IngestSourceDto } from '../dtos/source.dto';
import { auditService } from './audit.service';

export class SourceIngestService {
  async ingest(data: IngestSourceDto) {
    // 1. Check for duplicates (Deterministic rules)
    const existingSource = await this.findDuplicate(data);
    
    if (existingSource) {
      // Update logic (as per requirement: "skip or update when obvious duplicate")
      // We will perform an update to refresh metadata
      const updated = await this.updateSource(existingSource.id, data);
      
      await auditService.createLog({
        entityType: 'SOURCE',
        entityId: updated.id,
        action: 'INGEST_UPDATE',
        auditPayload: { reason: 'Duplicate detected, performing update', ...data }
      });
      
      return { status: 'updated', source: updated };
    }

    // 2. Insert new source
    const created = await this.insertSource(data);
    
    await auditService.createLog({
      entityType: 'SOURCE',
      entityId: created.id,
      action: 'INGEST_NEW',
      auditPayload: data
    });
    
    return { status: 'created', source: created };
  }

  private async findDuplicate(data: IngestSourceDto) {
    // Rule 1: Same URL
    const byUrl = await db.query(
      'SELECT id FROM source_items WHERE source_url = $1 LIMIT 1',
      [data.url]
    );
    if (byUrl.rows.length > 0) return byUrl.rows[0];

    // Rule 2: Same source_type + same title (normalized)
    const byTypeTitle = await db.query(
      'SELECT id FROM source_items WHERE title = $1 AND raw_payload->>\'source_type\' = $2 LIMIT 1',
      [data.title, data.source_type]
    );
    if (byTypeTitle.rows.length > 0) return byTypeTitle.rows[0];

    // Rule 3: Same dedup hash
    if (data.dedup_hash) {
      const byHash = await db.query(
        'SELECT id FROM source_items WHERE raw_payload->>\'dedup_hash\' = $1 LIMIT 1',
        [data.dedup_hash]
      );
      if (byHash.rows.length > 0) return byHash.rows[0];
    }

    return null;
  }

  private async insertSource(data: IngestSourceDto) {
    const query = `
      INSERT INTO source_items (source_url, title, author, original_language, raw_payload, status)
      VALUES ($1, $2, $3, $4, $5, 'new')
      RETURNING *
    `;
    const values = [
      data.url, 
      data.title, 
      data.author || null, 
      data.original_language || 'ko', 
      JSON.stringify({ ...data.raw_payload, source_type: data.source_type, dedup_hash: data.dedup_hash })
    ];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  private async updateSource(id: string, data: IngestSourceDto) {
    const query = `
      UPDATE source_items 
      SET title = $1, author = $2, original_language = $3, raw_payload = $4, updated_at = CURRENT_TIMESTAMP
      WHERE id = $5
      RETURNING *
    `;
    const values = [
      data.title, 
      data.author || null, 
      data.original_language || 'ko', 
      JSON.stringify({ ...data.raw_payload, source_type: data.source_type, dedup_hash: data.dedup_hash }),
      id
    ];
    const result = await db.query(query, values);
    return result.rows[0];
  }
}

export const sourceIngestService = new SourceIngestService();
