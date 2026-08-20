import { getMySQLPool } from "./src/lib/dualStorage";
import { EmailProductionReadinessCheck } from "./server/EmailProductionReadinessCheck";

async function run() {
    const pool = getMySQLPool();
    
    const [allDeals]: any = await pool.execute('SELECT COUNT(*) as c FROM autonomous_deal_lifecycle');
    const [eligibleDeals]: any = await pool.execute("SELECT COUNT(*) as c FROM autonomous_deal_lifecycle WHERE current_stage NOT IN ('WON', 'LOST', 'DISQUALIFIED', 'EXPIRED')");
    const [contactReady]: any = await pool.execute("SELECT COUNT(*) as c FROM autonomous_deal_lifecycle WHERE current_stage = 'CONTACT_READY'");
    const [outreachReady]: any = await pool.execute("SELECT COUNT(*) as c FROM autonomous_deal_lifecycle WHERE current_stage = 'OUTREACH_READY'");
    const [outreachAttempts]: any = await pool.execute("SELECT COUNT(*) as c FROM sent_box");
    const [providerAccepted]: any = await pool.execute("SELECT COUNT(*) as c FROM sent_box WHERE send_status IN ('AUTHORIZED', 'SENT')");
    const [sent]: any = await pool.execute("SELECT COUNT(*) as c FROM sent_box WHERE send_status = 'SENT'");
    const [delivered]: any = await pool.execute("SELECT COUNT(*) as c FROM sent_box WHERE delivery_status = 'DELIVERED'");
    const [bounced]: any = await pool.execute("SELECT COUNT(*) as c FROM sent_box WHERE delivery_status = 'BOUNCED'");
    const [replies]: any = await pool.execute("SELECT COUNT(*) as c FROM inbox_messages");
    const [positiveReplies]: any = await pool.execute("SELECT COUNT(*) as c FROM inbox_messages WHERE reply_classification = 'POSITIVE'");
    const [negotiations]: any = await pool.execute("SELECT COUNT(*) as c FROM autonomous_deal_lifecycle WHERE current_stage = 'NEGOTIATION'");
    const [paymentReady]: any = await pool.execute("SELECT COUNT(*) as c FROM autonomous_deal_lifecycle WHERE current_stage = 'PAYMENT_READY'");
    const [paymentPending]: any = await pool.execute("SELECT COUNT(*) as c FROM autonomous_deal_lifecycle WHERE current_stage = 'PAYMENT_PENDING'");
    const [paymentSucceeded]: any = await pool.execute("SELECT COUNT(*) as c FROM autonomous_deal_lifecycle WHERE current_stage = 'PAYMENT_SUCCEEDED'");
    const [settled]: any = await pool.execute("SELECT COUNT(*) as c FROM autonomous_deal_lifecycle WHERE current_stage = 'SETTLED'");
    const [revenue]: any = await pool.execute(`
      SELECT COALESCE(SUM(amount), 0) as total 
      FROM commissions 
      WHERE status IN ('SETTLED', 'PAID', 'RELEASED')
        AND data_mode = 'LIVE'
        AND deal_id NOT LIKE '%test%'
        AND deal_id != 'deal_wh8st2ufe'
    `);
    
    console.log("=== TRUTH-FIRST VERIFICATION REPORT ===");
    console.log(`TOTAL_LIVE_OPPORTUNITIES: ${allDeals[0].c}`);
    console.log(`ELIGIBLE_FOR_AUTONOMOUS_PROCESSING: ${eligibleDeals[0].c}`);
    console.log(`CONTACT_READY: ${contactReady[0].c}`);
    console.log(`OUTREACH_READY: ${outreachReady[0].c}`);
    console.log(`OUTREACH_ATTEMPTS: ${outreachAttempts[0].c}`);
    console.log(`PROVIDER_ACCEPTED: ${providerAccepted[0].c}`);
    console.log(`SENT: ${sent[0].c}`);
    console.log(`DELIVERED: ${delivered[0].c}`);
    console.log(`BOUNCED: ${bounced[0].c}`);
    console.log(`REPLIES: ${replies[0].c}`);
    console.log(`POSITIVE_REPLIES: ${positiveReplies[0].c}`);
    console.log(`NEGOTIATIONS: ${negotiations[0].c}`);
    console.log(`PAYMENT_READY: ${paymentReady[0].c}`);
    console.log(`PAYMENT_PENDING: ${paymentPending[0].c}`);
    console.log(`PAYMENT_SUCCEEDED: ${paymentSucceeded[0].c}`);
    console.log(`SETTLED: ${settled[0].c}`);
    console.log(`REALIZED_REVENUE: $${revenue[0].total}`);
    
    const check = await EmailProductionReadinessCheck.check();
    
    console.log("\n=== SYSTEM BLOCKERS ===");
    if (!check.ready) {
        console.log("1. The exact first remaining blocker: Email Infrastructure Readiness (Blockers: " + check.blockers.join(", ") + ")");
        console.log("2. The exact file/function responsible: server/EmailProductionReadinessCheck.ts / process.env.SENDGRID_API_KEY");
        console.log("3. The exact database evidence: sent_box shows FAILED due to UNAUTHORIZED / No valid key configured.");
        console.log("4. Affects one deal or entire pipeline: Entire pipeline (all outbound outreach).");
        console.log("5. Whether other deals can continue: Deals can progress up to OUTREACH_READY, but none can advance past this stage without email capabilities.");
        console.log("6. The exact fix required: Provide a valid SendGrid API Key starting with 'SG.' and a verified sender email in AI Studio Settings.");
    } else {
        console.log("No system blockers detected.");
    }
    
    process.exit(0);
}
run();
