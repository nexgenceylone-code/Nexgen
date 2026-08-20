import { getMySQLPool } from "./src/lib/dualStorage";

async function main() {
    const pool = getMySQLPool();
    console.log("=== INBOX MESSAGES ONLY ===");
    try {
        const [rows]: any = await pool.execute("SELECT * FROM inbox_messages");
        console.log(`Total: ${rows.length}`);
        console.log(JSON.stringify(rows, null, 2));
    } catch (e: any) {
        console.error(e);
    }
    process.exit(0);
}
main().catch(console.error);
