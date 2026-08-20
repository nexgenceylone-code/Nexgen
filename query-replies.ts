import { getMySQLPool } from "./src/lib/dualStorage";

async function main() {
    const pool = getMySQLPool();
    console.log("=== INBOX MESSAGES FORENSICS ===");
    try {
        const [rows]: any = await pool.execute("SELECT * FROM inbox_messages");
        console.log(`Total records in inbox_messages: ${rows.length}`);
        for (const r of rows) {
            console.log(JSON.stringify(r, null, 2));
        }
    } catch (e: any) {
        console.error("Error querying inbox_messages:", e.message || e);
    }

    console.log("\n=== OUTREACH TASKS ===");
    try {
        const [rows]: any = await pool.execute("SELECT * FROM outreach_tasks");
        console.log(`Total outreach_tasks: ${rows.length}`);
        for (const r of rows) {
            console.log(JSON.stringify(r, null, 2));
        }
    } catch (e: any) {
        console.error("Error querying outreach_tasks:", e.message || e);
    }

    console.log("\n=== EMAIL LOGS ===");
    try {
        const [rows]: any = await pool.execute("SELECT * FROM email_logs");
        console.log(`Total email_logs: ${rows.length}`);
        for (const r of rows) {
            console.log(JSON.stringify(r, null, 2));
        }
    } catch (e: any) {
        console.error("Error querying email_logs:", e.message || e);
    }

    process.exit(0);
}

main().catch(console.error);
