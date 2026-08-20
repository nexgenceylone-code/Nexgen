import { db, collection, addDoc } from './firebase-admin';

export async function sendBusinessEmail(to: string, subject: string, body: string, metadata: any = {}) {
  const adminEmail = "nethsaraexport45@gmail.com";
  
  console.log(`[EMAIL_SERVICE] Queueing email to: ${to} (CC: ${adminEmail})`);
  
  try {
    await addDoc(collection(db, 'mail_queue'), {
      to,
      cc: adminEmail,
      subject,
      body,
      metadata,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    });

    await addDoc(collection(db, 'system_logs'), {
      type: "COMMUNICATION_SECURED",
      message: `Email notification sent for deal. Destination: ${to}. Administrative copy delivered to ${adminEmail}.`,
      timestamp: new Date().toISOString()
    });

    return true;
  } catch (error) {
    console.error("[EMAIL_SERVICE] Failed to queue email:", error);
    return false;
  }
}
