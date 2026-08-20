import { EmailProviderAdapter, EmailTask } from "./emailProviderAdapter";
import { CommunicationAuditLedger } from "./communicationAuditLedger";
import { getMySQLPool } from "../../src/lib/dualStorage";

const pool = getMySQLPool();

export class CommunicationOrchestrator {
  static async initiateOutreach(dealId: string, template: { subject: string, body: string, html: string }, recipient: string) {
    const task: EmailTask = {
      dealId,
      to: recipient,
      subject: template.subject,
      body: template.body,
      html: template.html
    };
    
    const result = await EmailProviderAdapter.send(task);
    
    if (result.status === 'SENT') {
      await pool.execute(
        'UPDATE autonomous_deal_lifecycle SET current_stage = ? WHERE deal_id = ?',
        ['OUTREACH_SENT', dealId]
      );
    } else if (result.status === 'FAILED') {
      await pool.execute(
        'UPDATE autonomous_deal_lifecycle SET current_stage = ? WHERE deal_id = ?',
        ['PROVIDER_AUTH_BLOCKED', dealId]
      );
    }
    
    return result;
  }
}
