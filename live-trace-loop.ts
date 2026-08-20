import { getMySQLPool } from "./src/lib/dualStorage";
import { AutonomousDealLifecycleEngine, DealStage } from "./server/autonomousDealLifecycleEngine";
import { EmailProductionReadinessCheck } from "./server/EmailProductionReadinessCheck";

async function main() {
    const pool = getMySQLPool();
    const engine = new AutonomousDealLifecycleEngine();

    console.log("=== LIVE FORENSIC EXECUTION START ===");

    // 1. Verify Environment
    const envCheck = await EmailProductionReadinessCheck.check();
    console.log("Environment Check:", JSON.stringify(envCheck));

    const dealId = 'deal_wh8st2ufe';
    
    console.log(`\nEvaluating deal ${dealId} in loop until halted...`);
    
    let previousStage = '';
    let currentStage = 'VERIFIED';
    
    while(previousStage !== currentStage) {
        previousStage = currentStage;
        try {
            await engine.evaluateDeal(dealId);
        } catch (e) {
            console.error("Engine evaluation failed:", e);
            break;
        }
        
        const [updated]: any = await pool.execute('SELECT current_stage FROM autonomous_deal_lifecycle WHERE deal_id = ?', [dealId]);
        currentStage = updated[0]?.current_stage || currentStage;
        
        console.log(`Transitioned to: ${currentStage}`);
    }

    // 4. Fetch updated states
    const [updatedLifecycle]: any = await pool.execute('SELECT * FROM autonomous_deal_lifecycle WHERE deal_id = ?', [dealId]);
    const [contactData]: any = await pool.execute('SELECT * FROM autonomous_contact_intelligence WHERE deal_id = ?', [dealId]);
    const [sentBoxData]: any = await pool.execute('SELECT * FROM sent_box WHERE deal_id = ? ORDER BY timestamp DESC LIMIT 1', [dealId]);
    const [timelineData]: any = await pool.execute('SELECT event_type, title, timestamp FROM deal_timeline WHERE deal_id = ? ORDER BY timestamp ASC', [dealId]);

    console.log("\n=== EXECUTION TRACE ===");
    console.log("Updated Lifecycle Stage:", updatedLifecycle[0]?.current_stage);
    console.log("Contact Data:", contactData[0] ? `Verified: ${contactData[0].verification_status}, Email: ${contactData[0].contact_value}` : "None");
    console.log("Sent Box State:", sentBoxData[0] ? `Status: ${sentBoxData[0].send_status}, Provider Event: ${sentBoxData[0].provider_event || 'None'}` : "None");
    
    console.log("\n=== COMMISSIONS LEDGER ===");
    const [commissionData]: any = await pool.execute(`
      SELECT COALESCE(SUM(amount), 0) as total 
      FROM commissions 
      WHERE status IN ('SETTLED', 'PAID', 'RELEASED')
        AND data_mode = 'LIVE'
        AND deal_id NOT LIKE '%test%'
        AND deal_id != 'deal_wh8st2ufe'
    `);
    console.log(`REALIZED REVENUE: $${commissionData[0].total}`);

    process.exit(0);
}

main();
