
import { getMySQLPool } from "../src/lib/dualStorage";

const pool = getMySQLPool();

async function runReconciliation(dryRun: boolean = true) {
  console.log(`[MigrationBridge] Starting reconciliation (DryRun: ${dryRun})...`);
  
  // 1. Get all authoritative production opportunities
  const [deals]: any = await pool.execute('SELECT id, status FROM deals');
  
  // 2. Get existing lifecycle records
  const [lifecycle]: any = await pool.execute('SELECT deal_id, current_stage FROM autonomous_deal_lifecycle');
  const existingLifecycle = new Set(lifecycle.map((l: any) => l.deal_id));

  const report = {
    totalProductionDeals: deals.length,
    alreadyExisting: 0,
    newToMigrate: 0,
    reviewRequired: [] as string[]
  };
  const toMigrate: any[] = [];

  // Determine target state based on production status
  function determineTargetState(dealStatus: string): string {
    switch (dealStatus) {
      case 'NEGOTIATION': return 'NEGOTIATION';
      case 'MATCH_READY': return 'PRIORITIZED';
      case 'WON': return 'CLOSED_WON';
      default: return 'NEW';
    }
  }

  for (const deal of deals) {
    if (existingLifecycle.has(deal.id)) {
      report.alreadyExisting++;
      continue;
    }
    
    const targetState = determineTargetState(deal.status);
    
    report.newToMigrate++;
    console.log(`Deal ${deal.id} (Status: ${deal.status}) -> Target State: ${targetState}`);
  }

  console.log(`[MigrationBridge] Report: ${JSON.stringify(report, null, 2)}`);
  
  if (!dryRun) {
      console.log(`[MigrationBridge] Applying migration...`);
      for (const item of toMigrate) {
          await pool.execute(
              'INSERT INTO autonomous_deal_lifecycle (deal_id, current_stage, next_best_action, action_reason, confidence) VALUES (?, ?, ?, ?, ?)',
              [item.dealId, item.state, 'Evaluate', 'Legacy reconciliation', 80]
          );
      }
      console.log(`[MigrationBridge] Migration applied.`);
  }
}

runReconciliation(false).catch(console.error);
