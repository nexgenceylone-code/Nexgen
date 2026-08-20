import { getMySQLPool } from "../../src/lib/dualStorage";
import { CommunicationOrchestrator } from "./communicationOrchestrator";

const pool = getMySQLPool();

export async function runFollowUpScheduler() {
  console.log("[FollowUpScheduler] Running...");
  
  // 1. Find deals that are AWAITING_REPLY and have been for more than 48 hours
  const [deals]: any = await pool.execute(
    `SELECT dl.deal_id, dl.follow_up_count, d.buyer_email 
     FROM autonomous_deal_lifecycle dl
     JOIN deals d ON dl.deal_id = d.id
     WHERE dl.current_stage = 'AWAITING_REPLY' 
     AND dl.updated_at < NOW() - INTERVAL 48 HOUR`
  );
  
  for (const deal of deals) {
    if (deal.follow_up_count < 2) {
      console.log(`[FollowUpScheduler] Scheduling follow-up for ${deal.deal_id}`);
      await CommunicationOrchestrator.initiateOutreach(deal.deal_id, {
        subject: "Following up on NexGen opportunity",
        body: "Hello, just following up...",
        html: "<p>Hello, just following up...</p>"
      }, deal.buyer_email);
      
      await pool.execute(
        'UPDATE autonomous_deal_lifecycle SET follow_up_count = follow_up_count + 1, updated_at = NOW() WHERE deal_id = ?',
        [deal.deal_id]
      );
    } else {
        await pool.execute(
            'UPDATE autonomous_deal_lifecycle SET current_stage = ? WHERE deal_id = ?',
            ['STALLED', deal.deal_id]
        );
    }
  }
}
