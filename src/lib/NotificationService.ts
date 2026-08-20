import { db } from '../db';
import { notifications } from '../db/schema';
import { eq, and, gt } from 'drizzle-orm';

export class NotificationService {
  static async notify(
    userId: string | null,
    title: string,
    message: string,
    severity: string
  ) {
    // Throttling: Don't send same notification title if sent in last 1 hour
    const oneHourAgo = new Date(Date.now() - 3600000);
    
    const existing = await db.select()
      .from(notifications)
      .where(and(
        eq(notifications.title, title),
        gt(notifications.createdAt, oneHourAgo)
      ))
      .limit(1);
      
    if (existing.length > 0) return;

    await db.insert(notifications).values({
      title,
      message,
      userId,
      isRead: false,
    });
  }
}
