import { getMySQLPool } from "./src/lib/dualStorage";

async function main() {
    const pool = getMySQLPool();
    console.log("=== DEAL AUDIT ===");
    
    // Check deal status
    const dealId = 'deal_wh8st2ufe';
    const [lifecycle]: any = await pool.execute('SELECT * FROM autonomous_deal_lifecycle WHERE deal_id = ?', [dealId]);
    console.log("Lifecycle Record:", JSON.stringify(lifecycle[0] || null, null, 2));
    
    const [deal]: any = await pool.execute('SELECT * FROM deals WHERE id = ?', [dealId]);
    console.log("Deal Record:", JSON.stringify(deal[0] || null, null, 2));

    const [contact]: any = await pool.execute('SELECT * FROM autonomous_contact_intelligence WHERE deal_id = ?', [dealId]);
    console.log("Contact Record:", JSON.stringify(contact[0] || null, null, 2));

    const [sentBox]: any = await pool.execute('SELECT * FROM sent_box WHERE deal_id = ?', [dealId]);
    console.log("Sent Box Records:", JSON.stringify(sentBox, null, 2));

    const [payments]: any = await pool.execute('SELECT * FROM payments WHERE deal_id = ? OR id = ?', [dealId, `pay_${dealId.replace('doc_', '')}`]);
    console.log("Payments:", JSON.stringify(payments, null, 2));

    const [commissions]: any = await pool.execute('SELECT * FROM commissions WHERE deal_id = ? OR id = ?', [dealId, `comm_${dealId.replace('doc_', '')}`]);
    console.log("Commissions:", JSON.stringify(commissions, null, 2));

    process.exit(0);
}

main().catch(console.error);
