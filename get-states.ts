import { getMySQLPool } from "./src/lib/dualStorage";
async function run() {
    const pool = getMySQLPool();
    const [rows]: any = await pool.execute('SELECT current_stage, COUNT(*) as c FROM autonomous_deal_lifecycle GROUP BY current_stage');
    console.table(rows);
    process.exit(0);
}
run();
