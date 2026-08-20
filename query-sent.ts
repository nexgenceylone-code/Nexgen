import { getMySQLPool } from "./src/lib/dualStorage";

async function main() {
    const pool = getMySQLPool();
    console.log("=== SENT BOX ===");
    try {
        const [rows]: any = await pool.execute("SELECT * FROM sent_box");
        console.log(`Total sent_box records: ${rows.length}`);
        for (const r of rows) {
            console.log(JSON.stringify(r, null, 2));
        }
    } catch (e: any) {
        console.error(e);
    }
    process.exit(0);
}
main().catch(console.error);
