import { getMySQLPool } from "./src/lib/dualStorage";
async function run() {
    const pool = getMySQLPool();
    const [rows]: any = await pool.execute('SELECT a.deal_id, a.current_stage, d.buyer_name, c.contact_value FROM autonomous_deal_lifecycle a LEFT JOIN deals d ON a.deal_id = d.id LEFT JOIN autonomous_contact_intelligence c ON a.deal_id = c.deal_id');
    console.table(rows);
    process.exit(0);
}
run();
