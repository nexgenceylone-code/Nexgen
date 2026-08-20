import { getMySQLPool } from "../src/lib/dualStorage";
import { AutonomousDealLifecycleEngine } from "./autonomousDealLifecycleEngine";
import { systemLogs } from "../src/db/schema";
import { db } from "../src/db/index";
import crypto from 'crypto';

const pool = getMySQLPool();
const engine = new AutonomousDealLifecycleEngine();

export async function runLifecycleMonitor() {
  console.log("[LifecycleMonitor] Running...");
  
  // 1. Get all active deals
  const [rows]: any = await pool.execute(
    "SELECT deal_id, current_stage FROM autonomous_deal_lifecycle WHERE current_stage NOT IN ('WON', 'LOST', 'DISQUALIFIED', 'EXPIRED')"
  );
  
  const deals = rows as any[];
  const stats = {
      total: deals.length,
      states: {} as Record<string, number>,
      contactPending: 0,
      contactVerified: 0,
      outreachReady: 0
  };
  
  for (const deal of deals) {
      stats.states[deal.current_stage] = (stats.states[deal.current_stage] || 0) + 1;
      if (deal.current_stage === 'CONTACT_PENDING') stats.contactPending++;
      if (deal.current_stage === 'CONTACT_VERIFIED') stats.contactVerified++;
      if (deal.current_stage === 'OUTREACH_READY') stats.outreachReady++;
  }
  
  // 2. Evaluate each
  for (const deal of deals) {
    try {
      await engine.evaluateDeal(deal.deal_id);
    } catch (err) {
      console.error(`[LifecycleMonitor] Failed to evaluate deal ${deal.deal_id}:`, err);
    }
  }

  // 3. Log Telemetry
  await db.insert(systemLogs).values({
      id: crypto.randomUUID(),
      type: 'LIFECYCLE_MONITOR_STATS',
      message: `Lifecycle Monitor Cycle Complete. Total: ${stats.total}, States: ${JSON.stringify(stats.states)}`,
      metadata: JSON.stringify(stats),
      createdAt: new Date()
  });

  return stats;
}
