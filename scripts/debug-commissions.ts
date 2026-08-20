
import { getMySQLPool } from '../src/lib/firebase-admin.ts';

async function main() {
    const pool = getMySQLPool();
    if (!pool) {
        console.error("Pool not ready");
        process.exit(1);
    }
    try {
        // Trying to query the commissions table directly via the bridge
        const [rows] = await (pool as any).execute("SELECT * FROM commissions ORDER BY created_at DESC LIMIT 50");
        console.log("Results:", JSON.stringify(rows, null, 2));
    } catch (err) {
        console.error("Error querying commissions:", err);
    }
}

main().catch(console.error);
