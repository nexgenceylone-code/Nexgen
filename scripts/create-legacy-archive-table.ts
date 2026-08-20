import { getMySQLPool } from '../src/lib/firebase-admin.ts';

async function main() {
    const pool = getMySQLPool();
    if (!pool) {
        console.error("Pool not ready");
        process.exit(1);
    }
    
    try {
        console.log("Creating table 'rfqs_legacy_archive'...");
        await (pool as any).execute(`
            CREATE TABLE IF NOT EXISTS rfqs_legacy_archive (
              id TEXT PRIMARY KEY,
              buyer_name TEXT,
              country TEXT,
              product_requirement TEXT,
              source TEXT,
              status TEXT,
              deal_value NUMERIC(15, 2),
              commission_rate NUMERIC(5, 2),
              commission_earned NUMERIC(15, 2),
              ai_insight TEXT,
              supplier_name TEXT,
              category TEXT,
              priority TEXT,
              buyer_contact TEXT,
              is_local_trade INTEGER DEFAULT 0,
              created_at TIMESTAMP,
              updated_at TIMESTAMP
            )
        `);
        console.log("Table 'rfqs_legacy_archive' successfully created or verified.");
    } catch (err) {
        console.error("Error creating table:", err);
    } finally {
        // Since getMySQLPool returns a cached singleton, let's close it if supported, 
        // or we can just force exit the process.
        process.exit(0);
    }
}

main().catch(console.error);
