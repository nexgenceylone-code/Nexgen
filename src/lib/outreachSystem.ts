import { addDoc, collection, db, getDocs, query, where, updateDoc, doc } from "./firebase-admin";

export const OutreachStatus = {
  NEW: "NEW",
  CONTACT_INITIATED: "CONTACT_INITIATED",
  NEGOTIATION_STARTED: "NEGOTIATION_STARTED",
  DEAL_PENDING: "DEAL_PENDING",
  DEAL_CLOSED: "DEAL_CLOSED",
  COMMISSION_RECEIVED: "COMMISSION_RECEIVED"
} as const;
export type OutreachStatus = typeof OutreachStatus[keyof typeof OutreachStatus];

export const DeliveryStatus = {
  PENDING: "PENDING",
  SENT: "SENT",
  FAILED: "FAILED",
  REPLIED: "REPLIED"
} as const;
export type DeliveryStatus = typeof DeliveryStatus[keyof typeof DeliveryStatus];

export interface OutreachTask {
  toEmail: string;
  companyName: string;
  subject: string;
  body: string;
  candidateType: 'BUYER' | 'SUPPLIER';
  candidateId: string; // Opportunity ID
  status: OutreachStatus;
  delivery_status: DeliveryStatus;
}

export async function queueOutreach(task: OutreachTask) {
  try {
    console.log(`[OUTREACH] Queuing email for ${task.companyName} (${task.toEmail})`);
    
    await addDoc(collection(db, "outreach_tasks"), {
      toEmail: task.toEmail,
      companyName: task.companyName,
      subject: task.subject,
      body: task.body,
      status: task.status,
      delivery_status: task.delivery_status,
      outreachStatus: task.status,
      opportunityId: task.candidateId,
      createdAt: new Date().toISOString()
    });

    return { success: true };
  } catch (error: any) {
    console.error("[OUTREACH] Failed to queue outreach:", error.message);
    return { success: false, error: error.message };
  }
}
import { sendEnterpriseEmail } from "./sendgridBridge";
import { sendWhatsAppNotification } from "./twilioBridge";

export async function processOutreachQueue() {
  try {
    const q = query(collection(db, "outreach_tasks"), where("delivery_status", "==", DeliveryStatus.PENDING));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) return;

    console.log(`[OUTREACH] Processing ${snapshot.docs.length} outreach tasks...`);

    for (const taskDoc of snapshot.docs) {
      const data = taskDoc.data();
      console.log(`[OUTREACH] Processing task ${taskDoc.id} for ${data.companyName}...`);
      
      let deliveryStatus: DeliveryStatus = DeliveryStatus.SENT;

      // 1. Send Email
      const emailResult = await sendEnterpriseEmail(
        data.toEmail, 
        data.subject, 
        data.body, 
        `<div style="font-family: sans-serif;">${data.body.replace(/\n/g, '<br>')}</div>`
      );

      if (!emailResult) deliveryStatus = DeliveryStatus.FAILED;

      // 2. Send WhatsApp Alert to Admin (or buyer if number exists)
      const adminPhone = process.env.ADMIN_PHONE_NUMBER;
      if (adminPhone) {
        await sendWhatsAppNotification(adminPhone, `[NEXGEN] Outreach initiated for ${data.companyName} regarding ${data.subject}.`);
      }
      
      await updateDoc(doc(db, "outreach_tasks", taskDoc.id), {
        status: OutreachStatus.CONTACT_INITIATED,
        delivery_status: deliveryStatus,
        sentAt: new Date().toISOString()
      });
    }
  } catch (error: any) {
    console.error("[OUTREACH] Queue processing failed:", error.message);
  }
}

export async function updateOutreachStatus(taskId: string, status: OutreachStatus, deliveryStatus: DeliveryStatus) {
  try {
    await updateDoc(doc(db, "outreach_tasks", taskId), {
        status,
        delivery_status: deliveryStatus
    });
    return { success: true };
  } catch (error: any) {
    console.error("[OUTREACH] Failed to update outreach status:", error.message);
    return { success: false, error: error.message };
  }
}
