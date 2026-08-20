import { getMySQLPool } from "../../src/lib/dualStorage";
import { CommunicationAuditLedger } from "./communicationAuditLedger";

const pool = getMySQLPool();

export class WebhookHandler {
  static async handleEvent(event: any) {
    const { event: eventType, sg_message_id, dealId } = event;
    
    console.log(`[WebhookHandler] Processing ${eventType} for message ${sg_message_id}`);
    
    // 1. Update sent_box status
    await pool.execute(
      'UPDATE sent_box SET delivery_status = ? WHERE message_id = ?',
      [eventType, sg_message_id]
    );

    // 2. Log to timeline
    await CommunicationAuditLedger.logEvent(
      dealId,
      `EMAIL_${eventType}`,
      'Delivery Event',
      `Provider reported ${eventType}`
    );

    // 3. Update lifecycle state if delivered
    if (eventType === 'delivered') {
      await pool.execute(
        'UPDATE autonomous_deal_lifecycle SET current_stage = ? WHERE deal_id = ?',
        ['AWAITING_REPLY', dealId]
      );
    }
  }
}
