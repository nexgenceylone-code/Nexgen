import { db } from '../db';
import { apiSecrets } from '../db/schema';
import { SecurityEventService } from './SecurityEventService';
import { IncidentService } from './IncidentService';
import { NotificationService } from './NotificationService';
import { lt } from 'drizzle-orm';

export class SecurityAlertService {
  static async checkExpiries() {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const expiringSecrets = await db.select().from(apiSecrets).where(
        lt(apiSecrets.expiryDate, thirtyDaysFromNow)
    );

    for (const secret of expiringSecrets) {
        let severity: 'WARNING' | 'CRITICAL' = 'WARNING';
        if (secret.expiryDate && secret.expiryDate < sevenDaysFromNow) {
            severity = 'CRITICAL';
        }
        
        const eventId = await SecurityEventService.logEvent(
            'SECRET_EXPIRY_WARNING',
            secret.provider,
            null,
            severity,
            `API key ${secret.keyName} for provider ${secret.provider} expires on ${secret.expiryDate?.toDateString()}.`
        );
        
        if (eventId) {
            await NotificationService.notify(null, `Secret Expiry Alert: ${secret.provider}`, `API key ${secret.keyName} for provider ${secret.provider} expires on ${secret.expiryDate?.toDateString()}.`, severity);
            
            if (severity === 'CRITICAL') {
                await IncidentService.createIncident(eventId, severity, 'SECRET_MANAGEMENT', `Urgent Expiry: ${secret.provider}`, `API key ${secret.keyName} for provider ${secret.provider} expires on ${secret.expiryDate?.toDateString()}.`);
            }
        }
    }
  }
}
