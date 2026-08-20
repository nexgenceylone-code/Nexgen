import { getMySQLPool } from "./src/lib/dualStorage";
async function run() {
    const pool = getMySQLPool();
    const [rows]: any = await pool.execute('SELECT deal_id, current_stage, next_best_action FROM autonomous_deal_lifecycle');
    console.table(rows);
    process.exit(0);
}
run();
