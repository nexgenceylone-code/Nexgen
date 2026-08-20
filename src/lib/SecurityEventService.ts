import { db } from '../db';
import { securityEvents } from '../db/schema';
import { eq, desc } from 'drizzle-orm';

export type SecuritySeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export class SecurityEventService {
  static async logEvent(
    eventType: string,
    provider: string | null,
    userId: string | null,
    severity: SecuritySeverity,
    message: string
  ) {
    try {
      const [event] = await db.insert(securityEvents).values({
        eventType,
        provider,
        userId,
        severity,
        message,
      }).returning({ id: securityEvents.id });
      return event?.id;
    } catch (error) {
      console.error('[SecurityEventService] Error logging event:', error);
      return null;
    }
  }

  static async getRecentEvents(limit: number = 20) {
    try {
      return await db.select()
        .from(securityEvents)
        .orderBy(desc(securityEvents.createdAt))
        .limit(limit);
    } catch (error) {
      console.error('[SecurityEventService] Error fetching events:', error);
      return [];
    }
  }
}
