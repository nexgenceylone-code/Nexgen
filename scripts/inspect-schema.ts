
import { getMySQLPool } from '../src/lib/firebase-admin.ts';

async function main() {
    const pool = getMySQLPool();
    if (!pool) {
        console.error("Pool not ready");
        process.exit(1);
    }
    
    const tables = ['wallet_transactions', 'payments', 'deals', 'commissions', 'nexgen_wallets'];
    for (const table of tables) {
        try {
            console.log(`\n--- Schema for ${table} ---`);
            // In Postgres, we can check columns like this
            const [rows] = await (pool as any).execute(`
                SELECT column_name, data_type, is_nullable 
                FROM information_schema.columns 
                WHERE table_name = '${table}'
            `);
            console.log(JSON.stringify(rows, null, 2));
            
            const [data] = await (pool as any).execute(`SELECT * FROM ${table} LIMIT 5`);
            console.log(`Sample data count: ${data.length}`);
            if (data.length > 0) {
                console.log(`Sample row:`, JSON.stringify(data[0], null, 2));
            }
        } catch (err) {
            console.error(`Error inspecting ${table}:`, err.message);
        }
    }
}

main().catch(console.error);
