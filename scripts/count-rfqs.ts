import { getMySQLPool } from '../src/lib/firebase-admin.ts';

async function main() {
    const pool = getMySQLPool();
    if (!pool) {
        console.error("Pool not ready");
        process.exit(1);
    }
    
    try {
        console.log("Checking RFQs table...");
        const [allRfqs] = await (pool as any).execute(`SELECT COUNT(*) as cnt FROM rfqs`);
        console.log("Total RFQs in 'rfqs':", allRfqs[0].cnt);

        const [legacySource] = await (pool as any).execute(`
            SELECT COUNT(*) as cnt FROM rfqs 
            WHERE source IN ('AI_DISCOVERY', 'AI_MARKET_DISCOVERY') OR id LIKE '%seed%'
        `);
        console.log("Total Legacy/Seed RFQs:", legacySource[0].cnt);
        
        const [archiveCount] = await (pool as any).execute(`SELECT COUNT(*) as cnt FROM rfqs_legacy_archive`);
        console.log("Total RFQs already in 'rfqs_legacy_archive':", archiveCount[0].cnt);
    } catch (err) {
        console.error("Error inspecting RFQs:", err);
    } finally {
        process.exit(0);
    }
}

main().catch(console.error);
