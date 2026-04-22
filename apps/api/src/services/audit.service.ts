// apps/api/src/services/audit.service.ts
import { db } from '../lib/db';

export class AuditService {
  async createLog(params: {
    entityType: string;
    entityId: string;
    action: string;
    performedBy?: string;
    previousState?: any;
    newState?: any;
    auditPayload?: any;
  }) {
    const { 
      entityType, 
      entityId, 
      action, 
      performedBy = 'System', 
      previousState = null, 
      newState = null, 
      auditPayload = null 
    } = params;
    
    const query = `
      INSERT INTO audit_logs (
        entity_type, entity_id, action, performed_by, 
        previous_state, new_state, audit_payload
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    const values = [
      entityType, entityId, action, performedBy,
      JSON.stringify(previousState), JSON.stringify(newState), JSON.stringify(auditPayload)
    ];
    
    const result = await db.query(query, values);
    return result.rows[0];
  }
}

export const auditService = new AuditService();
