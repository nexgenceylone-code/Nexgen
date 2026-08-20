import { getMySQLPool } from "./src/lib/dualStorage";

async function main() {
    const pool = getMySQLPool();
    console.log("=== REAL COMMERCIAL POOL INSPECTION ===");
    
    const [deals]: any = await pool.execute('SELECT * FROM deals');
    console.log(`Total deals in DB: ${deals.length}`);
    for (const d of deals) {
        console.log(`Deal ID: ${d.id}, Buyer: ${d.buyer_name}, Status: ${d.status}, PaymentStatus: ${d.payment_status}, CommissionEarned: ${d.commission_earned}`);
    }

    const [lifecycles]: any = await pool.execute('SELECT * FROM autonomous_deal_lifecycle');
    console.log(`Total lifecycles in DB: ${lifecycles.length}`);
    for (const l of lifecycles) {
        console.log(`Deal ID: ${l.deal_id}, Stage: ${l.current_stage}, ActionReason: ${l.action_reason}`);
    }

    const [contacts]: any = await pool.execute('SELECT * FROM autonomous_contact_intelligence');
    console.log(`Total verified contacts in DB: ${contacts.length}`);
    for (const c of contacts) {
        console.log(`Deal ID: ${c.deal_id}, Company: ${c.company}, Contact: ${c.contact_value}, VerificationStatus: ${c.verification_status}`);
    }

    const [payments]: any = await pool.execute('SELECT * FROM payments');
    console.log(`Total payments in DB: ${payments.length}`);
    for (const p of payments) {
        console.log(`Payment ID: ${p.id}, Amount: ${p.amount}, Commission: ${p.commission}, Status: ${p.status}, DataMode: ${p.data_mode}`);
    }

    const [commissions]: any = await pool.execute('SELECT * FROM commissions');
    console.log(`Total commissions in DB: ${commissions.length}`);
    for (const c of commissions) {
        console.log(`Commission ID: ${c.id}, DealId: ${c.deal_id}, Amount: ${c.amount}, Status: ${c.status}, DataMode: ${c.data_mode}`);
    }

    process.exit(0);
}

main().catch(console.error);
