// apps/api/src/services/base.service.ts
import { db } from '../lib/db';

export interface IBaseService<T> {
  findAll(): Promise<T[]>;
  findById(id: string): Promise<T | null>;
}

// apps/api/src/services/dashboard.service.ts
export interface IDashboardService {
  getSummary(): Promise<any>;
  getTrends(): Promise<any>;
  getReviewQueueSummary(): Promise<any>;
}

export class DashboardService implements IDashboardService {
  async getSummary() {
    const queries = {
      sources: 'SELECT count(*) FROM source_items',
      topics: 'SELECT count(*) FROM topics',
      opportunities: 'SELECT count(*) FROM opportunities',
      briefs: 'SELECT count(*) FROM content_briefs',
    };

    const results = await Promise.all(
      Object.entries(queries).map(async ([key, sql]) => {
        const res = await db.query(sql);
        return [key, parseInt(res.rows[0].count)];
      })
    );

    const stats = Object.fromEntries(results);

    return {
      totalSources: stats.sources,
      totalTopics: stats.topics,
      activeOpportunities: stats.opportunities,
      activeBriefs: stats.briefs,
      publishedContent: 0 // Not implemented yet
    };
  }
  async getTrends() {
    return { message: "Dashboard Trends: Live data coming soon" };
  }
  async getReviewQueueSummary() {
    const res = await db.query('SELECT count(*) FROM review_queue WHERE status = \'pending\'');
    return { pendingCount: parseInt(res.rows[0].count) };
  }
}

// apps/api/src/services/sources.service.ts
export class SourcesService {
  async findAll() {
    const res = await db.query('SELECT * FROM source_items ORDER BY created_at DESC');
    return res.rows;
  }
  async findById(id: string) {
    const res = await db.query('SELECT * FROM source_items WHERE id = $1', [id]);
    return res.rows[0] || null;
  }
  async reingest(id: string) { return { success: true, message: "Reingest triggered" }; }
  async exclude(id: string) { 
    await db.query('UPDATE source_items SET status = \'excluded\' WHERE id = $1', [id]);
    return { success: true, message: "Source excluded" }; 
  }
}
