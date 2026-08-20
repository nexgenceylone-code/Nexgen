import { getMySQLPool } from "./src/lib/dualStorage";

async function main() {
    const pool = getMySQLPool();
    console.log("=== DEALS IN DB ===");
    try {
        const [rows]: any = await pool.execute("SELECT id, buyer_name, supplier_name, deal_value, commission_rate, status, data_mode, created_at FROM deals");
        console.log(`Total: ${rows.length}`);
        console.log(JSON.stringify(rows, null, 2));
    } catch (e: any) {
        console.error(e);
    }
    process.exit(0);
}
main().catch(console.error);
