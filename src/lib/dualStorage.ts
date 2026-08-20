import mysql from 'mysql2/promise';
import { getMySQLPool } from './firebase-admin.ts';
export { getMySQLPool };

export function getLocalPool(): mysql.Pool {
  return getMySQLPool();
}

// Auto-create all required tables of the Ceylon Trade Sovereign Architecture
export async function initMySQLTables(): Promise<void> {
  const p = getMySQLPool();
  if (!p) {
    console.warn("[MySQL_INIT] Pool not ready. Table initialization delayed.");
    return;
  }

  console.log("[MySQL_INIT] Initializing and verifying standard database tables...");

  try {
    // 1. Admins
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`admins\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`username\` VARCHAR(255) UNIQUE NOT NULL,
        \`email\` VARCHAR(255) NOT NULL,
        \`password\` VARCHAR(255) NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 2. Users
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`uid\` VARCHAR(255) NOT NULL UNIQUE,
        \`email\` VARCHAR(255) NOT NULL,
        \`display_name\` VARCHAR(255),
        \`photo_url\` TEXT,
        \`phone_number\` VARCHAR(50),
        \`stripe_account_id\` VARCHAR(255),
        \`paypal_email\` VARCHAR(255),
        \`settlement_method\` VARCHAR(20) DEFAULT 'DEMO',
        \`total_revenue\` DECIMAL(15,2) DEFAULT 0.00,
        \`is_admin\` BOOLEAN DEFAULT FALSE,
        \`role\` VARCHAR(50) DEFAULT 'business_user',
        \`company_name\` VARCHAR(255),
        \`business_type\` VARCHAR(100),
        \`country\` VARCHAR(255),
        \`industry\` VARCHAR(255),
        \`product_categories\` TEXT,
        \`verification_status\` VARCHAR(50) DEFAULT 'PENDING',
        \`subscription_plan\` VARCHAR(50) DEFAULT 'STARTER',
        \`subscription_status\` VARCHAR(50) DEFAULT 'ACTIVE',
        \`decoder\` VARCHAR(255),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Subscriptions
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`subscriptions\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`user_id\` VARCHAR(255) NOT NULL,
        \`plan_id\` VARCHAR(50) NOT NULL,
        \`status\` VARCHAR(50) DEFAULT 'ACTIVE',
        \`amount\` DECIMAL(15,2) NOT NULL,
        \`currency\` VARCHAR(10) DEFAULT 'USD',
        \`start_date\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`end_date\` TIMESTAMP NULL,
        \`transaction_id\` VARCHAR(255),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Payout Requests
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`payout_requests\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`user_id\` VARCHAR(255) NOT NULL,
        \`amount\` DECIMAL(15,2) NOT NULL,
        \`deal_id\` VARCHAR(255),
        \`status\` VARCHAR(50) DEFAULT 'PENDING_LIQUIDITY',
        \`method\` VARCHAR(50) DEFAULT 'PAYPAL',
        \`paypal_email\` VARCHAR(255),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 3. Buyers
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`buyer_acquisition_center\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`buyer_name\` VARCHAR(255) NOT NULL,
        \`country\` VARCHAR(255),
        \`required_product\` TEXT,
        \`email\` VARCHAR(255) UNIQUE,
        \`sync_status\` VARCHAR(100) DEFAULT 'LIVE_PRODUCTION',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 4. Suppliers
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`suppliers\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`company_name\` VARCHAR(255) NOT NULL,
        \`email\` VARCHAR(255) UNIQUE,
        \`country\` VARCHAR(255),
        \`description\` TEXT,
        \`match_count\` INT DEFAULT 0,
        \`contact_email\` VARCHAR(255),
        \`is_verified\` BOOLEAN DEFAULT TRUE,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 5. RFQs
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`rfqs\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`buyer_name\` VARCHAR(255) NOT NULL,
        \`country\` VARCHAR(255),
        \`product_requirement\` TEXT,
        \`source\` VARCHAR(255),
        \`status\` VARCHAR(100) DEFAULT 'OPEN',
        \`deal_value\` DECIMAL(15,2) DEFAULT 0.00,
        \`commission_rate\` DECIMAL(5,2) DEFAULT 0.00,
        \`commission_earned\` DECIMAL(15,2) DEFAULT 0.00,
        \`ai_insight\` TEXT,
        \`strategy\` TEXT,
        \`payment_status\` VARCHAR(50) DEFAULT 'PENDING',
        \`closed_at\` TIMESTAMP NULL,
        \`buyer_contact\` VARCHAR(255),
        \`is_local_trade\` TINYINT(1) DEFAULT 0,
        \`category\` VARCHAR(255),
        \`trade_terms\` VARCHAR(50),
        \`target_price\` VARCHAR(255),
        \`assigned_user_id\` VARCHAR(255),
        \`data_mode\` VARCHAR(50) DEFAULT 'DEMO',
        \`source_metadata\` TEXT,
        \`fingerprint\` VARCHAR(255) UNIQUE,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Ensure columns exist for existing tables
    const rfqCols = ["deal_value", "commission_rate", "commission_earned", "payment_status", "assigned_user_id", "trade_terms", "target_price", "data_mode", "source_metadata", "fingerprint"];
    for (const col of rfqCols) {
      try {
        await p.execute(`ALTER TABLE \`rfqs\` ADD COLUMN \`${col}\` VARCHAR(255)`);
      } catch (e) {
        // Column probably exists
      }
    }
    
    // Ensure users have phone_number and settlement fields
    try {
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`phone_number\` VARCHAR(50)`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`stripe_account_id\` VARCHAR(255)`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`paypal_email\` VARCHAR(255)`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`settlement_method\` VARCHAR(20) DEFAULT 'DEMO'`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`total_revenue\` DECIMAL(15,2) DEFAULT 0.00`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`decoder\` VARCHAR(255)`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`role\` VARCHAR(50) DEFAULT 'business_user'`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`company_name\` VARCHAR(255)`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`business_type\` VARCHAR(100)`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`country\` VARCHAR(255)`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`industry\` VARCHAR(255)`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`product_categories\` TEXT`);
      await p.execute(`ALTER TABLE \`users\` ADD COLUMN \`verification_status\` VARCHAR(50) DEFAULT 'PENDING'`);
      await p.execute(`ALTER TABLE \`nexgen_wallets\` ADD COLUMN \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`);
    } catch (e) {
      // Columns probably exist
    }

    // Ensure payments table has modern columns
    const paymentCols = ["gateway", "transaction_id", "data_mode"];
    for (const col of paymentCols) {
      try {
        await p.execute(`ALTER TABLE \`payments\` ADD COLUMN \`${col}\` VARCHAR(255)`);
      } catch (e) {
        // Column probably exists
      }
    }

    // Ensure commissions table has modern columns
    try {
      await p.execute(`ALTER TABLE \`commissions\` ADD COLUMN \`data_mode\` VARCHAR(255) DEFAULT 'DEMO'`);
    } catch (e) {
      // Column probably exists
    }

    // Specific types for decimals if just added
    try { await p.execute(`ALTER TABLE \`rfqs\` MODIFY COLUMN \`deal_value\` DECIMAL(15,2) DEFAULT 0.00`); } catch(e){}
    try { await p.execute(`ALTER TABLE \`rfqs\` MODIFY COLUMN \`commission_rate\` DECIMAL(5,2) DEFAULT 0.00`); } catch(e){}
    try { await p.execute(`ALTER TABLE \`rfqs\` MODIFY COLUMN \`commission_earned\` DECIMAL(15,2) DEFAULT 0.00`); } catch(e){}


    // 6. Matches
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`matches\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`deal_id\` VARCHAR(255) NOT NULL,
        \`product_name\` VARCHAR(255) NOT NULL,
        \`buyer_company\` VARCHAR(255) NOT NULL,
        \`confidence_score\` INT DEFAULT 0,
        \`urgency_level\` VARCHAR(100),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 7. Deals
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`deals\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`rfq_id\` VARCHAR(255),
        \`buyer_name\` VARCHAR(255),
        \`status\` VARCHAR(100) DEFAULT 'OPEN',
        \`deal_value\` DECIMAL(15,2) DEFAULT 0.00,
        \`commission_rate\` DECIMAL(5,2) DEFAULT 0.00,
        \`commission_earned\` DECIMAL(15,2) DEFAULT 0.00,
        \`content\` TEXT,
        \`claimed_by\` VARCHAR(255),
        \`claimed_role\` VARCHAR(50),
        \`claimed_at\` TIMESTAMP NULL,
        \`deal_owner\` VARCHAR(255),
        \`supplier_name\` VARCHAR(255),
        \`supplier_email\` VARCHAR(255),
        \`buyer_email\` VARCHAR(255),
        \`product_name\` VARCHAR(255),
        \`quantity\` VARCHAR(255),
        \`target_price\` DECIMAL(15,2) DEFAULT 0.00,
        \`trade_terms\` VARCHAR(50),
        \`match_score\` INT DEFAULT 90,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // AI Discovery Queue
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`ai_discovery_queue\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`type\` VARCHAR(255) DEFAULT 'MICRO_DEAL_OPPORTUNITY',
        \`entity_data\` TEXT,
        \`source\` VARCHAR(255),
        \`confidence_score\` INT DEFAULT 0,
        \`status\` VARCHAR(100) DEFAULT 'PENDING',
        \`discovery_notes\` TEXT,
        \`data_mode\` VARCHAR(50) DEFAULT 'LIVE',
        \`source_metadata\` TEXT,
        \`fingerprint\` VARCHAR(255),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`processed_at\` TIMESTAMP NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 8. Commissions
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`commissions\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`deal_id\` VARCHAR(255) NOT NULL,
        \`amount\` DECIMAL(15,2) DEFAULT 0.00,
        \`rate\` DECIMAL(5,2) DEFAULT 0.00,
        \`status\` VARCHAR(100) DEFAULT 'PENDING',
        \`agent_identifier\` VARCHAR(255),
        \`data_mode\` VARCHAR(255) DEFAULT 'DEMO',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 9. Payments
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`payments\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`amount\` DECIMAL(15,2) DEFAULT 0.00,
        \`commission\` DECIMAL(15,2) DEFAULT 0.00,
        \`commission_rate\` DECIMAL(5,2) DEFAULT 0.00,
        \`currency\` VARCHAR(50) DEFAULT 'USD',
        \`status\` VARCHAR(100) DEFAULT 'COMPLETED',
        \`description\` TEXT,
        \`buyer_name\` VARCHAR(255),
        \`supplier_id\` VARCHAR(255),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 10. Email Logs
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`email_logs\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`to_email\` VARCHAR(255) NOT NULL,
        \`company_name\` VARCHAR(255),
        \`subject\` VARCHAR(255) NOT NULL,
        \`body\` TEXT,
        \`status\` VARCHAR(100) DEFAULT 'PENDING',
        \`registration_completed\` BOOLEAN DEFAULT FALSE,
        \`sent_at\` TIMESTAMP NULL DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 10b. Outreach Tasks (Authoritative Communication Tracking)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`outreach_tasks\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`opportunity_id\` VARCHAR(255),
        \`to_email\` VARCHAR(255) NOT NULL,
        \`company_name\` VARCHAR(255),
        \`subject\` VARCHAR(255) NOT NULL,
        \`body\` TEXT,
        \`status\` VARCHAR(100) DEFAULT 'PENDING',
        \`delivery_status\` VARCHAR(50) DEFAULT 'PENDING',
        \`send_status\` VARCHAR(50) DEFAULT 'DRAFT',
        \`reply_status\` VARCHAR(50) DEFAULT 'PENDING',
        \`outreach_status\` VARCHAR(100) DEFAULT 'PENDING',
        \`message_id\` VARCHAR(255),
        \`provider_message_id\` VARCHAR(255),
        \`sent_at\` TIMESTAMP NULL DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 25. Supplier Candidates
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`rfqs_legacy_archive\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`buyer_name\` VARCHAR(255),
        \`country\` VARCHAR(255),
        \`product_requirement\` TEXT,
        \`source\` VARCHAR(255),
        \`status\` VARCHAR(100),
        \`deal_value\` DECIMAL(15,2),
        \`commission_rate\` DECIMAL(5,2),
        \`commission_earned\` DECIMAL(15,2),
        \`ai_insight\` TEXT,
        \`supplier_name\` VARCHAR(255),
        \`category\` VARCHAR(255),
        \`priority\` VARCHAR(100),
        \`buyer_contact\` VARCHAR(255),
        \`is_local_trade\` INT DEFAULT 0,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 25. Supplier Candidates
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`supplier_candidates\` (
        \`company_name\` VARCHAR(255) NOT NULL,
        \`country\` VARCHAR(255),
        \`category\` VARCHAR(255),
        \`website\` VARCHAR(255),
        \`source\` VARCHAR(255),
        \`verification_status\` VARCHAR(50) DEFAULT 'PENDING',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 26. Buyer Candidates
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`buyer_candidates\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`company_name\` VARCHAR(255) NOT NULL,
        \`country\` VARCHAR(255),
        \`industry\` VARCHAR(255),
        \`requirement\` TEXT,
        \`source\` VARCHAR(255),
        \`verification_status\` VARCHAR(50) DEFAULT 'PENDING',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 27. Matchmaking History (පැරණි දත්ත විශ්ලේෂණය සඳහා)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`matchmaking_history\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`opportunity_id\` VARCHAR(255) NOT NULL,
        \`supplier_id\` VARCHAR(255) NOT NULL,
        \`match_score\` INT DEFAULT 0,
        \`compatibility_tier\` VARCHAR(100),
        \`timestamp\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 28. Trade Opportunities (සජීවී වෙළඳ අවස්ථා)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`trade_opportunities\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`company\` VARCHAR(255) NOT NULL,
        \`country\` VARCHAR(255),
        \`product\` TEXT,
        \`demand\` TEXT,
        \`confidence_score\` INT DEFAULT 0,
        \`discovery_source\` VARCHAR(255),
        \`verification_status\` VARCHAR(50) DEFAULT 'PENDING',
        \`moq\` VARCHAR(255),
        \`certifications\` TEXT,
        \`intelligence_summary\` TEXT,
        \`hs_code\` VARCHAR(50),
        \`sourcing_channel\` VARCHAR(255),
        \`data_mode\` VARCHAR(50) DEFAULT 'LIVE',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 11. Activity Logs (Clean logs table)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`activity_logs\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`type\` VARCHAR(100) NOT NULL,
        \`message\` TEXT NOT NULL,
        \`user_id\` VARCHAR(255),
        \`ip_address\` VARCHAR(100),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 12. Notifications
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`notifications\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`message\` TEXT NOT NULL,
        \`user_id\` VARCHAR(255),
        \`is_read\` BOOLEAN DEFAULT FALSE,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 13. Documents
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`documents\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`title\` VARCHAR(255) NOT NULL,
        \`type\` VARCHAR(100) NOT NULL,
        \`content\` TEXT,
        \`rfq_id\` VARCHAR(255),
        \`file_path\` VARCHAR(255),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 14. API Keys
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`api_keys\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`key_name\` VARCHAR(255) NOT NULL,
        \`secret_value\` VARCHAR(255) NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 15. Wallet (Sovereign Node)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`nexgen_wallets\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`wallet_id\` VARCHAR(255) NOT NULL UNIQUE,
        \`company_name\` VARCHAR(255) NOT NULL,
        \`available_balance\` DECIMAL(15,2) DEFAULT 0.00,
        \`escrow_balance\` DECIMAL(15,2) DEFAULT 0.00,
        \`currency\` VARCHAR(10) DEFAULT 'USD',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 18. Personal Transactions (Financial Ledger)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`wallet_transactions\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`wallet_id\` VARCHAR(255) NOT NULL,
        \`type\` VARCHAR(50) NOT NULL,
        \`amount\` DECIMAL(15,2) DEFAULT 0.00,
        \`description\` TEXT,
        \`status\` VARCHAR(50) DEFAULT 'COMPLETED',
        \`user_id\` VARCHAR(255),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 19. Withdrawals (Bank Payouts)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`withdrawals\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`user_id\` VARCHAR(255) NOT NULL,
        \`user_email\` VARCHAR(255) NOT NULL,
        \`amount\` DECIMAL(15,2) DEFAULT 0.00,
        \`bank_name\` VARCHAR(255),
        \`account_number\` VARCHAR(255),
        \`account_name\` VARCHAR(255),
        \`status\` VARCHAR(50) DEFAULT 'PENDING',
        \`type\` VARCHAR(50) DEFAULT 'BANK_TRANSFER',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 20. Corporate Registrations
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`corporate_registrations\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`company_name\` VARCHAR(255) NOT NULL,
        \`directors\` TEXT NOT NULL,
        \`share_capital\` VARCHAR(255),
        \`reg_no\` VARCHAR(255) NOT NULL,
        \`address\` TEXT,
        \`user_email\` VARCHAR(255),
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 21. System Settings
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`settings\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`key\` VARCHAR(255) NOT NULL UNIQUE,
        \`value\` TEXT NOT NULL,
        \`description\` TEXT,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 22. Orders (Missing table required by escrow and lead ingestor)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`orders\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`page_id\` INT,
        \`customer_name\` VARCHAR(255),
        \`customer_phone\` VARCHAR(100),
        \`delivery_address\` TEXT,
        \`order_items\` TEXT,
        \`total_amount\` DECIMAL(15,2) DEFAULT 0.00,
        \`order_status\` VARCHAR(100) DEFAULT 'pending',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 16. Global Escrow Milestones (අන්තර්ජාතික ගෙවීම් සුරක්ෂිත කිරීමට)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`escrow_milestones\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`order_id\` VARCHAR(255) NOT NULL,
        \`milestone_name\` VARCHAR(255) NOT NULL,
        \`amount\` DECIMAL(15,2) DEFAULT 0.00,
        \`status\` VARCHAR(100) DEFAULT 'PENDING',
        \`release_date\` TIMESTAMP NULL DEFAULT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 17. Export Compliance (ප්‍රමිති සහ සහතික කිරීම්)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`export_compliance\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`entity_id\` VARCHAR(255) NOT NULL,
        \`standard_name\` VARCHAR(255) NOT NULL, -- e.g., ISO, SLSI, GMP
        \`certificate_no\` VARCHAR(255),
        \`verified_by\` VARCHAR(255),
        \`status\` BOOLEAN DEFAULT FALSE,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // Seed initial platform balance if not exists
    await p.execute(`
      INSERT INTO \`nexgen_wallets\` (\`id\`, \`wallet_id\`, \`company_name\`, \`available_balance\`)
      VALUES ('platform_balance', 'PLATFORM_ID', 'NEXGEN CEYLON PLATFORM', 0.00)
      ON DUPLICATE KEY UPDATE \`available_balance\` = \`nexgen_wallets\`.\`available_balance\`
    `);


    // 23. Discovery (Autonomous Discovery logs)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`discovery\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`query\` TEXT,
        \`results\` TEXT,
        \`status\` VARCHAR(50) DEFAULT 'COMPLETED',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    // 24. System Status (Service Registry)
    await p.execute(`
      CREATE TABLE IF NOT EXISTS \`system_status\` (
        \`id\` VARCHAR(255) PRIMARY KEY,
        \`service_name\` VARCHAR(255) NOT NULL,
        \`status\` VARCHAR(50) DEFAULT 'ACTIVE',
        \`last_check\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await p.execute(`ALTER TABLE \`rfqs\` ADD COLUMN IF NOT EXISTS \`trade_terms\` VARCHAR(100) DEFAULT 'FOB'`).catch(()=>{});
    await p.execute(`ALTER TABLE \`rfqs\` ADD COLUMN IF NOT EXISTS \`target_price\` VARCHAR(100) DEFAULT ''`).catch(()=>{});

    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`claimed_by\` VARCHAR(255)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`claimed_role\` VARCHAR(50)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`claimed_at\` TIMESTAMP NULL`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`deal_owner\` VARCHAR(255)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`supplier_name\` VARCHAR(255)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`supplier_email\` VARCHAR(255)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`buyer_email\` VARCHAR(255)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`product_name\` VARCHAR(255)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`quantity\` VARCHAR(255)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`target_price\` DECIMAL(15,2) DEFAULT 0.00`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`trade_terms\` VARCHAR(50)`).catch(()=>{});
    await p.execute(`ALTER TABLE \`deals\` ADD COLUMN IF NOT EXISTS \`match_score\` INT DEFAULT 90`).catch(()=>{});

    console.log("[MySQL_INIT] All 15 primary database tables verified and active.");
  } catch (error) {
    console.error("[MySQL_INIT] Error verifying standard database tables:", error);
  }
}

// No-op synchronization loader to avoid breaking imports elsewhere
export async function syncFirestoreToMySQL(): Promise<{ success: boolean; error?: string }> {
  console.log("[MySQL_FALLBACK] Firestore disabled. Sync bypass success.");
  return { success: true };
}

// Get comprehensive analytical diagnostics metrics from MySQL
export async function getDatabaseMetrics() {
  const p = getMySQLPool();
  try {
    const [
      [buyersRes], [verifiedBuyersRes], [suppliersRes], [verifiedSuppliersRes], 
      [rfqsRes], [matchesRes], [dealsRes], [activeRfqsRes], [paymentsRes], [commissionsRes], 
      [emailsRes], [usersRes], [walletRes], [buyerCandidatesRes], [supplierCandidatesRes]
    ] = await Promise.all([
      p.query("SELECT COUNT(*) FROM `buyer_acquisition_center`"),
      p.query("SELECT COUNT(*) FROM `buyer_candidates` WHERE `verification_status` = 'VERIFIED'"),
      p.query("SELECT COUNT(*) FROM `suppliers`"),
      p.query("SELECT COUNT(*) FROM `suppliers` WHERE `is_verified` = true"),
      p.query("SELECT COUNT(*) FROM `rfqs`"),
      p.query("SELECT COUNT(*) FROM `matches`"),
      p.query("SELECT COUNT(*) FROM `deals`"),
      p.query("SELECT COUNT(*) FROM `rfqs` WHERE `status` IN ('MATCHED', 'NEGOTIATION')"),
      p.query("SELECT COUNT(*) FROM `payments`"),
      p.query("SELECT COUNT(*) FROM `commissions`"),
      p.query("SELECT COUNT(*) FROM `email_logs`"),
      p.query("SELECT COUNT(*) FROM `users`"),
      p.query("SELECT SUM(CAST(available_balance AS DECIMAL(15,2))) as total_liquidity FROM `nexgen_wallets`"),
      p.query("SELECT COUNT(*) FROM `buyer_candidates`"),
      p.query("SELECT COUNT(*) FROM `supplier_candidates`")
    ]) as any[];

    const rawDealsCount = Number(dealsRes[0]["COUNT(*)"] || 0);
    const rawActiveRfqsCount = Number(activeRfqsRes[0]["COUNT(*)"] || 0);
    const totalActiveDeals = rawDealsCount > 0 ? rawDealsCount : rawActiveRfqsCount;

    return {
      buyers: buyersRes[0]["COUNT(*)"] || 0,
      verifiedBuyers: verifiedBuyersRes[0]["COUNT(*)"] || 0,
      suppliers: suppliersRes[0]["COUNT(*)"] || 0,
      verifiedSuppliers: verifiedSuppliersRes[0]["COUNT(*)"] || 0,
      buyerCandidates: buyerCandidatesRes[0]["COUNT(*)"] || 0,
      supplierCandidates: supplierCandidatesRes[0]["COUNT(*)"] || 0,
      rfqs: rfqsRes[0]["COUNT(*)"] || 0,
      activeRfqs: rfqsRes[0]["COUNT(*)"] || 0,
      matches: matchesRes[0]["COUNT(*)"] || 0,
      deals: totalActiveDeals,
      payments: paymentsRes[0]["COUNT(*)"] || 0,
      commissions: commissionsRes[0]["COUNT(*)"] || 0,
      emails: emailsRes[0]["COUNT(*)"] || 0,
      users: usersRes[0]["COUNT(*)"] || 0,
      liquidity: walletRes[0]["total_liquidity"] || 0,
      active: true,
      driver: 'mysql2'
    };
  } catch (err) {
    console.error("[MySQL_METRICS] Analytics gathering skipped (Ensure DB is connected):", err);
    return {
      buyers: 0,
      suppliers: 0,
      rfqs: 0,
      matches: 0,
      deals: 0,
      payments: 0,
      commissions: 0,
      emails: 0,
      documents: 0,
      auditLogs: 0,
      users: 0,
      escrow: 0,
      compliance: 0,
      active: false,
      driver: 'mysql2'
    };
  }
}
