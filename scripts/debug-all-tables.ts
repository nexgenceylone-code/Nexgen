
import { getMySQLPool } from '../src/lib/firebase-admin.ts';

async function main() {
    const pool = getMySQLPool();
    if (!pool) {
        console.error("Pool not ready");
        process.exit(1);
    }
    
    const tables = ['wallet_transactions', 'payments', 'deals'];
    for (const table of tables) {
        try {
            const [rows] = await (pool as any).execute(`SELECT * FROM ${table} ORDER BY created_at DESC LIMIT 10`);
            console.log(`Results for ${table}:`, JSON.stringify(rows, null, 2));
        } catch (err) {
            console.error(`Error querying ${table}:`, err);
        }
    }
}

main().catch(console.error);
