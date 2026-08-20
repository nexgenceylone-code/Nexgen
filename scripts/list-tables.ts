import { getMySQLPool } from '../src/lib/firebase-admin.ts';

async function main() {
    const pool = getMySQLPool();
    if (!pool) {
        console.error("Pool not ready");
        process.exit(1);
    }
    
    try {
        const [rows] = await (pool as any).execute(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log("Tables in database:", rows.map((r: any) => r.table_name));
    } catch (err) {
        console.error("Error listing tables:", err);
    }
}

main().catch(console.error);
