import { getMySQLPool } from "../../src/lib/dualStorage";
import { sendEnterpriseEmail } from "../../src/lib/sendgridBridge";
import { CommunicationAuditLedger } from "./communicationAuditLedger";
import crypto from 'crypto';

const pool = getMySQLPool();

export interface EmailTask {
  dealId: string;
  to: string;
  subject: string;
  body: string;
  html: string;
}

export class EmailProviderAdapter {
  static async send(task: EmailTask): Promise<{ messageId?: string; status: 'SENT' | 'FAILED' }> {
    try {
      // 1. Authorize Send (Create log in sent_box)
      const sentBoxId = crypto.randomUUID();
      await pool.execute(
        'INSERT INTO sent_box (id, deal_id, recipient, subject, body, send_status) VALUES (?, ?, ?, ?, ?, ?)',
        [sentBoxId, task.dealId, task.to, task.subject, task.body, 'AUTHORIZED']
      );

      // 2. Perform Send
      const emailResult = await sendEnterpriseEmail(task.to, task.subject, task.body, task.html);
      
      if (emailResult && emailResult.status === 200) {
        try {
            await pool.execute('UPDATE sent_box SET send_status = ?, message_id = ? WHERE id = ?', ['SENT', emailResult.messageId, sentBoxId]);
        } catch (e: any) {
             await pool.execute('UPDATE sent_box SET send_status = ? WHERE id = ?', ['SENT', sentBoxId]);
        }
        await CommunicationAuditLedger.logEvent(task.dealId, 'EMAIL_SENT', 'Outbound Email', `Email sent to ${task.to}`);
        return { status: 'SENT', messageId: emailResult.messageId || undefined };
      } else {
        await pool.execute('UPDATE sent_box SET send_status = ? WHERE id = ?', ['FAILED', sentBoxId]);
        return { status: 'FAILED' };
      }
    } catch (error) {
      console.error("[EmailProviderAdapter] Error:", error);
      return { status: 'FAILED' };
    }
  }
}
