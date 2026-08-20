import { db } from '../db';
import { securityIncidents, securityEvents } from '../db/schema';
import { eq, desc } from 'drizzle-orm';

export class IncidentService {
  static async createIncident(
    eventId: string,
    severity: string,
    category: string,
    title: string,
    description: string
  ) {
    return await db.insert(securityIncidents).values({
      eventId,
      severity,
      category,
      title,
      description,
    });
  }

  static async listIncidents() {
    return await db.select().from(securityIncidents).orderBy(desc(securityIncidents.createdAt));
  }

  static async updateIncident(
    id: string,
    status: string,
    resolutionNote?: string,
    assignedTo?: string
  ) {
    return await db.update(securityIncidents)
      .set({
        status,
        resolutionNote,
        assignedTo,
        resolvedAt: status === 'RESOLVED' || status === 'CLOSED' ? new Date() : null,
      })
      .where(eq(securityIncidents.id, id));
  }
}
