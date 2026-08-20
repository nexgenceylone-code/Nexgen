import { sendBusinessEmail } from './emailService';
import { sendWhatsAppNotification } from './twilioBridge';
import { sendEnterpriseEmail } from './sendgridBridge';
import { db as pgDb } from '../db/index';
import { systemLogs, users } from '../db/schema';
import { db, doc, getDoc } from './firebase-admin';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

export type NotificationChannel = 'EMAIL' | 'WHATSAPP' | 'SYSTEM';

export async function dispatchNotification(userId: string, title: string, message: string, channels: NotificationChannel[] = ['SYSTEM']) {
  console.log(`[DISPATCHER] Dispatching notification to user ${userId} across channels: ${channels.join(', ')}`);
  
  const results: any = {};
  
  // Resolve user contact info
  let targetEmail = userId; // Fallback to userId if it looks like an email
  let targetPhone = ''; 
  
  try {
    // Attempt to resolve user contact info via the Sovereign Firebase Proxy (handles MySQL/PG dual sync)
    const userSnap = await getDoc(doc(db, 'users', userId));
    if (userSnap && userSnap.exists()) {
      const userData = userSnap.data();
      targetEmail = userData.email || targetEmail;
      targetPhone = userData.phoneNumber || userData.phone_number || '';
    } else {
       // Secondary fallback to raw PG if proxy missed it
       const userRecords = await pgDb.select().from(users).where(eq(users.id, userId)).limit(1).catch(() => []);
       if (userRecords && userRecords.length > 0) {
         targetEmail = userRecords[0].email || targetEmail;
         // @ts-ignore
         targetPhone = userRecords[0].phoneNumber || '';
       }
    }
  } catch (err) {
    console.warn("[DISPATCHER] User resolution via proxy failed, attempting basic delivery.");
  }

  for (const channel of channels) {
    try {
      if (channel === 'SYSTEM') {
        await pgDb.insert(systemLogs).values({
          id: crypto.randomUUID(),
          type: "USER_NOTIFICATION",
          message: `[${title}] ${message}`,
          metadata: JSON.stringify({ userId })
        });
        results.system = true;
      }

      if (channel === 'EMAIL' && targetEmail.includes('@')) {
        // Try SendGrid first, then fallback to Firebase-based email service
        const success = await sendEnterpriseEmail(targetEmail, title, message, `<p>${message.replace(/\n/g, '<br>')}</p>`);
        if (!success) {
          await sendBusinessEmail(targetEmail, title, message);
        }
        results.email = true;
      }

      if (channel === 'WHATSAPP' && targetPhone) {
        const sid = await sendWhatsAppNotification(targetPhone, `*${title}*\n\n${message}`);
        results.whatsapp = !!sid;
      } else if (channel === 'WHATSAPP') {
        console.log(`[DISPATCHER] Skipping WhatsApp - No phone number for user ${userId}`);
        results.whatsapp = false;
      }
    } catch (error: any) {
      console.error(`[DISPATCHER_ERROR] Failed on channel ${channel}:`, error.message);
      results[channel.toLowerCase()] = false;
    }
  }

  return results;
}
