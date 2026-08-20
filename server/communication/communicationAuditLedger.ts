import { getMySQLPool } from "../../src/lib/dualStorage";
import crypto from 'crypto';

const pool = getMySQLPool();

export class CommunicationAuditLedger {
  static async logEvent(
    dealId: string,
    eventType: string,
    title: string,
    description: string,
    actorType: 'SYSTEM' | 'OPERATOR' | 'BUYER' | 'SUPPLIER' | 'GATEWAY' = 'SYSTEM',
    actorName?: string,
    metadata?: Record<string, any>
  ) {
    const eventId = crypto.randomUUID();
    await pool.execute(
      `INSERT INTO deal_timeline (id, deal_id, event_type, title, description, actor_type, actor_name, metadata, timestamp) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [eventId, dealId, eventType, title, description, actorType, actorName || null, JSON.stringify(metadata || {})]
    );
  }
}
