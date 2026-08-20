
import { getMySQLPool } from '../src/lib/firebase-admin.ts';

async function main() {
    const pool = getMySQLPool();
    if (!pool) {
        console.error("Pool not ready");
        process.exit(1);
    }
    
    console.log("Starting database schema harmonization...");
    
    // In Postgres, we use ALTER TABLE ... ALTER COLUMN ... TYPE ... USING ...
    const migrationSteps = [
        {
            table: 'wallet_transactions',
            column: 'amount',
            type: 'DECIMAL(15,2)',
            using: 'CAST(amount AS DECIMAL(15,2))'
        },
        {
            table: 'nexgen_wallets',
            column: 'available_balance',
            type: 'DECIMAL(15,2)',
            using: 'CAST(available_balance AS DECIMAL(15,2))'
        },
        {
            table: 'nexgen_wallets',
            column: 'escrow_balance',
            type: 'DECIMAL(15,2)',
            using: 'CAST(escrow_balance AS DECIMAL(15,2))'
        }
    ];

    for (const step of migrationSteps) {
        try {
            console.log(`Migrating ${step.table}.${step.column} to ${step.type}...`);
            await (pool as any).execute(`
                ALTER TABLE "${step.table}" 
                ALTER COLUMN "${step.column}" TYPE ${step.type} 
                USING ${step.using}
            `);
            console.log(`SUCCESS: ${step.table}.${step.column} updated.`);
        } catch (err) {
            console.error(`FAILED: ${step.table}.${step.column} migration:`, err.message);
        }
    }
    
    console.log("Schema harmonization completed.");
}

main().catch(console.error);
