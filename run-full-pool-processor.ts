import { getMySQLPool } from "./src/lib/dualStorage";
import { AutonomousDealLifecycleEngine } from "./server/autonomousDealLifecycleEngine";
import { EmailProductionReadinessCheck } from "./server/EmailProductionReadinessCheck";

async function main() {
    const pool = getMySQLPool();
    const engine = new AutonomousDealLifecycleEngine();

    console.log("=== STARTING NEXGEN REVENUE ENGINE FULL-POOL PROCESSING ===");

    // Check system-level blockers
    const check = await EmailProductionReadinessCheck.check();
    console.log(`Email System Ready: ${check.ready}`);
    if (!check.ready) {
        console.log(`System Blockers Found: ${check.blockers.join(", ")}`);
    }

    // Get all active/eligible deals
    const [rows]: any = await pool.execute(
        "SELECT deal_id, current_stage FROM autonomous_deal_lifecycle WHERE current_stage NOT IN ('WON', 'LOST', 'DISQUALIFIED', 'EXPIRED')"
    );
    const deals = rows as any[];
    console.log(`\nFound ${deals.length} active/eligible deals in the pipeline.`);

    for (const deal of deals) {
        console.log(`\n--------------------------------------------`);
        console.log(`Processing Deal: ${deal.deal_id} (Current Stage: ${deal.current_stage})`);
        
        try {
            await engine.evaluateDeal(deal.deal_id);
            
            // Fetch updated stage
            const [updated]: any = await pool.execute(
                "SELECT current_stage, next_best_action, action_reason FROM autonomous_deal_lifecycle WHERE deal_id = ?",
                [deal.deal_id]
            );
            const upDeal = updated[0];
            console.log(`Result Stage: ${upDeal?.current_stage}`);
            console.log(`Next Best Action: ${upDeal?.next_best_action}`);
            console.log(`Reason: ${upDeal?.action_reason}`);
        } catch (err: any) {
            console.error(`Failed to process deal ${deal.deal_id}:`, err.message || err);
        }
    }

    console.log(`\n=== POOL CYCLE COMPLETE ===`);
    process.exit(0);
}

main().catch(console.error);
