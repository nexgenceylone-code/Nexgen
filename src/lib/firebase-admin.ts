import mysql from 'mysql2/promise';
import postgres from 'postgres';
import fs from 'fs';
import path from 'path';
import { isMySqlMode, getMySqlPool, normalizeSqlHost, setUseFallback, resetMySqlPool } from '../db/index.ts';

function hasActiveCloudSqlSocket(): boolean {
  if (typeof window !== 'undefined' || !fs || typeof fs.existsSync !== 'function') return false;
  if (!fs.existsSync('/cloudsql')) return false;
  try {
    const dirs = fs.readdirSync('/cloudsql');
    for (const d of dirs) {
      const joinFn = path && typeof path.join === 'function' ? path.join : null;
      const fullPath = joinFn ? joinFn('/cloudsql', d) : `/cloudsql/${d}`;
      try {
        if (fs.statSync(fullPath).isDirectory()) {
          const pgSock = joinFn ? joinFn(fullPath, '.s.PGSQL.5432') : `${fullPath}/.s.PGSQL.5432`;
          const mySock = joinFn ? joinFn(fullPath, 'mysql.sock') : `${fullPath}/mysql.sock`;
          if (fs.existsSync(pgSock) || fs.existsSync(mySock)) {
            return true;
          }
        }
      } catch (inner) {}
    }
  } catch (e) {}
  return false;
}


export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;
export type OperationType = typeof OperationType[keyof typeof OperationType];

// Global cached connection configuration & pooling mechanism
let cachedPool: any = null;

function getMySqlConfigPath(): string {
  if (typeof window === 'undefined' && typeof process !== 'undefined' && process.cwd && path && typeof path.join === 'function') {
    try {
      return path.join(process.cwd(), 'mysql-db-config.json');
    } catch {
      return 'mysql-db-config.json';
    }
  }
  return 'mysql-db-config.json';
}

export interface MySQLConfig {
  host?: string;
  user?: string;
  password?: string;
  database?: string;
  port?: number;
}

export function loadMySQLCredentials(): MySQLConfig {
  const useMySql = isMySqlMode();
  const envConfig: MySQLConfig = {
    host: normalizeSqlHost(useMySql ? (process.env.DB_HOST || process.env.SQL_HOST) : process.env.SQL_HOST, !useMySql),
    user: useMySql ? (process.env.DB_USER || process.env.SQL_USER || 'root') : (process.env.SQL_ADMIN_USER || process.env.SQL_USER || 'root'),
    password: useMySql ? (process.env.DB_PASSWORD || process.env.SQL_PASSWORD || '') : (process.env.SQL_ADMIN_PASSWORD || process.env.SQL_PASSWORD || ''),
    database: useMySql ? (process.env.DB_NAME || process.env.SQL_DB_NAME || 'nexgence_DB') : (process.env.SQL_DB_NAME || 'nexgen_db'),
    port: parseInt(useMySql ? (process.env.DB_PORT || process.env.SQL_PORT || '3306') : (process.env.SQL_PORT || '5432'), 10),
  };

  const configPath = getMySqlConfigPath();
  if (typeof window === 'undefined' && fs && typeof fs.existsSync === 'function' && fs.existsSync(configPath)) {
    try {
      const raw = fs.readFileSync(configPath, 'utf8');
      const saved = JSON.parse(raw);
      if (!useMySql && saved.port === 3306) delete saved.port; // Correction for legacy drift
      if (saved.host) saved.host = normalizeSqlHost(saved.host, !useMySql);
      return { ...envConfig, ...saved };
    } catch (e) {
      console.error("Failed to read saved MySQL credentials:", e);
    }
  }
  return envConfig;
}

export function saveMySQLCredentials(config: MySQLConfig): boolean {
  try {
    const useMySql = isMySqlMode();
    if (!useMySql && config.port === 3306) config.port = 5432;
    const configPath = getMySqlConfigPath();
    if (typeof window === 'undefined' && fs && typeof fs.writeFileSync === 'function') {
      fs.writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8');
    }
    
    // De-activate fallback if an external host is saved
    if (config.host && config.host !== '127.0.0.1' && config.host !== 'localhost') {
      setUseFallback(false);
    }
    
    // Clear both pool references so they recreate next time with the new config
    resetMySqlPool();
    if (cachedPool) {
      if (typeof cachedPool.end === 'function') cachedPool.end().catch(() => {});
      cachedPool = null;
    }
    return true;
  } catch (err) {
    console.error("Failed to save credentials to json config:", err);
    return false;
  }
}

class PostgresMySqlBridge {
  private sql: any;

  constructor(sql: any) {
    this.sql = sql;
  }

  async execute(sqlStr: string, params?: any[]): Promise<[any[], any]> {
    return this.query(sqlStr, params);
  }

  async query(sqlStr: string, params?: any[], retries = 2): Promise<[any[], any]> {
    const translatedSql = translateSQL(sqlStr);
    const finalSql = convertPlaceholders(translatedSql);
    try {
      // postgres-js uses template strings for queries, but we can use the .unsafe method for raw strings with params
      const res = await this.sql.unsafe(finalSql, params || []);
      
      const rows = res || [];
      const mappedRows = rows.map((row: any) => {
        const mapped: any = {};
        for (const key in row) {
          let val = row[key];
          // Convert bigints to numbers for count columns
          if (typeof val === 'bigint') {
            val = Number(val);
          }
          mapped[key] = val;
          // Compatibility for COUNT(*)
          if (key === 'count') {
            mapped['COUNT(*)'] = val;
          }
        }
        return mapped;
      });

      return [mappedRows, null];
    } catch (err: any) {
      const errMsg = (err.message || '').toLowerCase();
      const isConnectionIssue = errMsg.includes('connection terminated') || 
                                errMsg.includes('closed') || 
                                errMsg.includes('handshake') || 
                                errMsg.includes('timeout') ||
                                errMsg.includes('econnreset') ||
                                errMsg.includes('socket') ||
                                errMsg.includes('unexpected') ||
                                errMsg.includes('eof') ||
                                errMsg.includes('terminated unexpectedly') ||
                                errMsg.includes('broken pipe') ||
                                errMsg.includes('epipe') ||
                                err.code === 'EPIPE';

      if (isConnectionIssue) {
        if (cachedPool === (this as any)) {
          cachedPool = null;
        }
        try {
          if (this.sql && typeof this.sql.end === 'function') {
            this.sql.end({ timeout: 1 }).catch(() => {});
          }
        } catch (e) {}

        if (retries > 0) {
          console.log(`[PG_BRIDGE] Connection refreshed (${err.code || 'RESET'}). Re-trying... (${retries} attempts left)`);
          await new Promise(resolve => setTimeout(resolve, 500)); // Dynamic delay
          const freshPool = getMySQLPool();
          if (freshPool && freshPool !== (this as any)) {
            return (freshPool as any).query(sqlStr, params, retries - 1);
          }
        } else {
          console.log(`[PG_BRIDGE] DB connection dropped permanently. Triggering fallback.`);
          setUseFallback(true);
          cachedPool = getMySqlPool();
          return cachedPool.query(sqlStr, params);
        }
      }

      // Safe DDL handling
      const isExpectedDdlIssue = (errMsg.includes('owner') || errMsg.includes('already') || errMsg.includes('exist') || errMsg.includes('permission')) && 
                              (sqlStr.toLowerCase().includes('alter table') || sqlStr.toLowerCase().includes('create table'));
      
      if (!isExpectedDdlIssue) {
        console.error(`[PG_BRIDGE] Query failed:`, finalSql, `Reason:`, err.message || err);
        throw err;
      }
      return [[], null];
    }
  }

  async end(): Promise<void> {
    await this.sql.end();
  }
}

function translateSQL(sql: string): string {
  let res = sql;
  res = res.replace(/ENGINE\s*=\s*InnoDB/gi, '');
  res = res.replace(/DEFAULT\s+CHARSET\s*=\s*\w+/gi, '');
  res = res.replace(/CHARACTER\s+SET\s+\w+/gi, '');
  res = res.replace(/ON\s+UPDATE\s+CURRENT_TIMESTAMP/gi, '');
  res = res.replace(/INT\s+AUTO_INCREMENT/gi, 'SERIAL');
  res = res.replace(/INTEGER\s+AUTO_INCREMENT/gi, 'SERIAL');
  res = res.replace(/VALUES\s*\(\s*`?([a-zA-Z0-9_\-]+)`?\s*\)/gi, 'EXCLUDED."$1"');

  // Convert MySQL TINYINT(1) to BOOLEAN
  res = res.replace(/TINYINT\(1\)/gi, 'BOOLEAN');

  // Convert MySQL INTERVAL X UNIT to PostgreSQL INTERVAL 'X UNIT'
  res = res.replace(/INTERVAL\s+([0-9\.]+)\s+([a-zA-Z]+)/gi, "INTERVAL '$1 $2'");

  // Convert MySQL DATE_SUB/DATE_ADD to PostgreSQL arithmetic
  res = res.replace(/DATE_SUB\(([^,]+),\s*INTERVAL\s+([0-9\.]+)\s+([a-zA-Z]+)\)/gi, "($1 - INTERVAL '$2 $3')");
  res = res.replace(/DATE_ADD\(([^,]+),\s*INTERVAL\s+([0-9\.]+)\s+([a-zA-Z]+)\)/gi, "($1 + INTERVAL '$2 $3')");
  res = res.replace(/DATE_SUB\(([^,]+),\s*INTERVAL\s+'([^']+)'\)/gi, "($1 - INTERVAL '$2')");
  res = res.replace(/DATE_ADD\(([^,]+),\s*INTERVAL\s+'([^']+)'\)/gi, "($1 + INTERVAL '$2')");

  // Convert MySQL MODIFY COLUMN to PostgreSQL ALTER COLUMN
  res = res.replace(/MODIFY\s+COLUMN\s+["`]?([a-zA-Z0-9_\-]+)["`]?\s+([a-zA-Z0-9_\-\(\),]+)(\s+DEFAULT\s+[a-zA-Z0-9_\-\.]+)?/gi, (match, col, type, def) => {
    let rep = `ALTER COLUMN "${col}" TYPE ${type}`;
    if (def) {
      rep += `, ALTER COLUMN "${col}" SET ${def}`;
    }
    return rep;
  });

  // Unified Postgres Compatibility
  if (/ON\s+DUPLICATE\s+KEY\s+UPDATE/i.test(res)) {
    let conflictColumn = 'id';
    if (/users/i.test(res)) {
      conflictColumn = 'uid';
    } else if (/api_keys/i.test(res)) {
      conflictColumn = 'id';
    } else if (/settings/i.test(res)) {
      conflictColumn = 'key';
    }
    res = res.replace(/ON\s+DUPLICATE\s+KEY\s+UPDATE/gi, `ON CONFLICT (${conflictColumn}) DO UPDATE SET`);
  }

  // Convert MySQL boolean literals to PostgreSQL for known boolean columns
  const boolCols = ['is_verified', 'is_active', 'is_admin', 'email_enabled', 'whatsapp_enabled', 'registration_completed', 'is_read'];
  boolCols.forEach(col => {
    // Replace literals
    const regex1 = new RegExp(`("${col}"|\\b${col}\\b)\\s*=\\s*1\\b`, 'gi');
    res = res.replace(regex1, "$1 = TRUE");
    const regex0 = new RegExp(`("${col}"|\\b${col}\\b)\\s*=\\s*0\\b`, 'gi');
    res = res.replace(regex0, "$1 = FALSE");
    
    // Add casts for placeholders
    const regexParam = new RegExp(`("${col}"|\\b${col}\\b)\\s*=\\s*\\?`, 'gi');
    res = res.replace(regexParam, "$1 = ?::boolean");
  });

  res = res.replace(/is\s+true/gi, "= TRUE");
  res = res.replace(/is\s+false/gi, "= FALSE");

  res = res.replace(/`/g, '"');
  return res;
}

function convertPlaceholders(sql: string): string {
  let count = 1;
  return sql.replace(/\?/g, () => `$${count++}`);
}


export function getMySQLPool(): mysql.Pool {
  if (cachedPool) return cachedPool;

  const credentials = loadMySQLCredentials();
  
  if (!credentials.host) {
    console.warn("[BRIDGE_WARN] No SQL configuration host found. Falling back to Local JSON Database for development stability.");
    cachedPool = getMySqlPool();
    return cachedPool;
  }
  
  const pgConfig: any = {
    user: credentials.user,
    password: credentials.password,
    database: credentials.database,
    ssl: false,
    max: 10,
    idle_timeout: 30,
    connect_timeout: 30,
  };

  try {
    let client: any;
    if (credentials.host && credentials.host.startsWith('/')) {
      pgConfig.host = credentials.host;
      console.log("[BRIDGE] Connecting via Unix Socket:", credentials.host);
      client = postgres(pgConfig);
    } else {
      pgConfig.host = credentials.host;
      pgConfig.port = credentials.port || 5432;
      console.log("[BRIDGE] Connecting via TCP:", pgConfig.host);
      client = postgres(pgConfig);
    }

    cachedPool = new PostgresMySqlBridge(client);
    return cachedPool as unknown as mysql.Pool;
  } catch (err: any) {
    console.error("[BRIDGE] Failed to initialize postgres client connection:", err.message);
    console.warn("[BRIDGE] Falling back to Local JSON Database.");
    setUseFallback(true);
    cachedPool = getMySqlPool();
    return cachedPool;
  }
}

// Map collections to actual tables
export function mapCollectionToTable(col: string): string {
  if (!col) return 'rfqs';
  const c = col.toLowerCase();
  if (c === 'commercial-launch' || c === 'control-center' || c === 'command-center' || c === 'integrations' || c === 'logistics' || c === 'ecosystem') return 'rfqs';
  if (c === 'user_profiles' || c === 'users') return 'users';
  if (c === 'admins') return 'admins';
  if (c === 'buyers' || c === 'buyer_acquisition_center') return 'buyer_acquisition_center';
  if (c === 'buyer_candidates') return 'buyer_candidates';
  if (c === 'suppliers') return 'suppliers';
  if (c === 'supplier_candidates') return 'supplier_candidates';
  if (c === 'rfqs') return 'rfqs';
  if (c === 'matches') return 'matches';
  if (c === 'deals' || c === 'contracts' || c === 'legal_orders') return 'deals';
  if (c === 'payments') return 'payments';
  if (c === 'transactions' || c === 'wallet_transactions') return 'wallet_transactions';
  if (c === 'commissions') return 'commissions';
  if (c === 'mail_queue' || c === 'emails' || c === 'email_logs') return 'email_logs';
  if (c === 'documents') return 'documents';
  if (c === 'system_logs' || c === 'audit_logs' || c === 'activity_logs') return 'activity_logs';
  if (c === 'notifications') return 'notifications';
  if (c === 'api_keys') return 'api_keys';
  if (c === 'wallet' || c === 'nexgen_wallets') return 'nexgen_wallets';
  if (c === 'withdrawals') return 'withdrawals';
  if (c === 'payout_requests') return 'payout_requests';
  if (c === 'settings') return 'settings';
  if (c === 'corporate_registrations') return 'corporate_registrations';
  if (c === 'system-status' || c === 'system_status') return 'system_status';
  if (c === 'discovery') return 'discovery';
  if (c === 'matchmaking_history') return 'matchmaking_history';
  if (c === 'trade_opportunities') return 'trade_opportunities';
  if (c === 'ai_discovery_queue') return 'ai_discovery_queue';
  if (c === 'outreach_tasks') return 'outreach_tasks';

  const validTables = [
    'users', 'admins', 'buyer_acquisition_center', 'buyer_candidates', 'suppliers',
    'supplier_candidates', 'rfqs', 'matches', 'deals', 'payments', 'wallet_transactions',
    'commissions', 'email_logs', 'documents', 'activity_logs', 'notifications',
    'api_keys', 'nexgen_wallets', 'withdrawals', 'payout_requests', 'settings',
    'corporate_registrations', 'system_status', 'discovery', 'matchmaking_history',
    'trade_opportunities', 'ai_discovery_queue', 'outreach_tasks'
  ];

  if (validTables.includes(c)) return c;
  return 'rfqs';
}

// Clean and snake mapping for column translation
export const camelToSnake: Record<string, string> = {
  uid: 'uid',
  email: 'email',
  displayName: 'display_name',
  photoURL: 'photo_url',
  isAdmin: 'is_admin',
  role: 'role',
  businessType: 'business_type',
  industry: 'industry',
  productCategories: 'product_categories',
  buyerName: 'buyer_name',
  country: 'country',
  requiredProduct: 'product_requirement',
  productRequirement: 'product_requirement',
  syncStatus: 'sync_status',
  companyName: 'company_name',
  matchCount: 'match_count',
  contactEmail: 'contact_email',
  isVerified: 'is_verified',
  verified: 'is_verified',
  dealId: 'deal_id',
  productName: 'product_name',
  buyerCompany: 'buyer_company',
  confidenceScore: 'confidence_score',
  urgencyLevel: 'urgency_level',
  rfqId: 'rfq_id',
  dealValue: 'deal_value',
  commissionRate: 'commission_rate',
  commissionEarned: 'commission_earned',
  aiInsight: 'ai_insight',
  strategy: 'strategy',
  paymentStatus: 'payment_status',
  closedAt: 'closed_at',
  buyerContact: 'buyer_contact',
  isLocalTrade: 'is_local_trade',
  category: 'category',
  content: 'content',
  amount: 'amount',
  commission: 'commission',
  currency: 'currency',
  description: 'description',
  supplierId: 'supplier_id',
  rate: 'rate',
  agentIdentifier: 'agent_identifier',
  toEmail: 'to_email',
  registrationCompleted: 'registration_completed',
  verificationStatus: 'verification_status',
  deliveryStatus: 'delivery_status',
  outreachStatus: 'outreach_status',
  subject: 'subject',
  body: 'body',
  sentAt: 'sent_at',
  title: 'title',
  type: 'type',
  filePath: 'file_path',
  message: 'message',
  userId: 'user_id',
  walletId: 'wallet_id',
  wallet_id: 'wallet_id',
  user_email: 'user_email',
  ipAddress: 'ip_address',
  balance: 'available_balance',
  availableBalance: 'available_balance',
  escrowBalance: 'escrow_balance',
  opportunityId: 'opportunity_id',
  matchScore: 'match_score',
  compatibilityTier: 'compatibility_tier',
  discoverySource: 'discovery_source',
  intelligenceSummary: 'intelligence_summary',
  hsCode: 'hs_code',
  sourcingChannel: 'sourcing_channel',
  isRead: 'is_read',
  dataMode: 'data_mode',
  sourceMetadata: 'source_metadata',
  processedAt: 'processed_at',
  fingerprint: 'fingerprint',
  keyName: 'key_name',
  secretValue: 'secret_value',
  username: 'username',
  password: 'password',
  timestamp: 'created_at',
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  bankName: 'bank_name',
  accountNumber: 'account_number',
  accountName: 'account_name',
  assignedUserId: 'assigned_user_id',
  phoneNumber: 'phone_number',
  stripeAccountId: 'stripe_account_id',
  paypalEmail: 'paypal_email',
  settlementMethod: 'settlement_method',
  totalRevenue: 'total_revenue',
  payoutRequests: 'payout_requests',
};

export const snakeToCamel: Record<string, string> = Object.fromEntries(
  Object.entries(camelToSnake).map(([c, s]) => [s, c])
);

export const tableColumns: Record<string, string[]> = {
  users: ['id', 'uid', 'email', 'display_name', 'photo_url', 'is_admin', 'phone_number', 'stripe_account_id', 'paypal_email', 'settlement_method', 'total_revenue', 'created_at', 'updated_at', 'role', 'company_name', 'business_type', 'country', 'industry', 'product_categories', 'verification_status'],
  admins: ['id', 'username', 'email', 'password', 'created_at', 'updated_at'],
  buyer_acquisition_center: ['id', 'buyer_name', 'country', 'product_requirement', 'email', 'sync_status', 'created_at', 'updated_at'],
  suppliers: ['id', 'company_name', 'email', 'country', 'description', 'match_count', 'contact_email', 'is_verified', 'created_at', 'updated_at'],
  rfqs: [
    'id', 'buyer_name', 'country', 'product_requirement', 'source', 'status', 'created_at', 'updated_at',
    'deal_value', 'commission_rate', 'commission_earned', 'ai_insight', 'strategy', 'payment_status', 
    'closed_at', 'buyer_contact', 'is_local_trade', 'category', 'assigned_user_id', 'data_mode', 'source_metadata', 'fingerprint'
  ],
  matches: ['id', 'deal_id', 'product_name', 'buyer_company', 'confidence_score', 'urgency_level', 'created_at', 'updated_at'],
  deals: ['id', 'rfq_id', 'buyer_name', 'status', 'deal_value', 'commission_rate', 'commission_earned', 'content', 'created_at', 'updated_at', 'data_mode', 'source_metadata'],
  payments: ['id', 'amount', 'commission', 'commission_rate', 'currency', 'status', 'description', 'buyer_name', 'supplier_id', 'created_at', 'updated_at', 'data_mode'],
  commissions: ['id', 'deal_id', 'amount', 'rate', 'status', 'agent_identifier', 'created_at', 'updated_at', 'data_mode'],
  email_logs: ['id', 'to_email', 'company_name', 'subject', 'body', 'status', 'registration_completed', 'sent_at', 'created_at', 'updated_at'],
  supplier_candidates: ['id', 'company_name', 'country', 'category', 'website', 'source', 'verification_status', 'created_at'],
  buyer_candidates: ['id', 'company_name', 'country', 'industry', 'requirement', 'source', 'verification_status', 'created_at'],
  activity_logs: ['id', 'type', 'message', 'user_id', 'ip_address', 'created_at'],
  notifications: ['id', 'title', 'message', 'user_id', 'is_read', 'created_at', 'updated_at'],
  documents: ['id', 'title', 'type', 'content', 'rfq_id', 'file_path', 'created_at', 'updated_at'],
  api_keys: ['id', 'key_name', 'secret_value', 'created_at'],
  nexgen_wallets: ['id', 'wallet_id', 'company_name', 'available_balance', 'escrow_balance', 'currency', 'created_at', 'updated_at'],
  wallet_transactions: ['id', 'wallet_id', 'type', 'amount', 'description', 'status', 'timestamp'],
  withdrawals: ['id', 'user_id', 'user_email', 'amount', 'bank_name', 'account_number', 'account_name', 'status', 'created_at', 'type'],
  settings: ['id', 'key', 'value', 'description', 'updated_at'],
  corporate_registrations: ['id', 'company_name', 'directors', 'share_capital', 'reg_no', 'address', 'user_email', 'created_at'],
  escrow_milestones: ['id', 'order_id', 'milestone_name', 'amount', 'status', 'release_date', 'created_at'],
  payout_requests: ['id', 'user_id', 'amount', 'deal_id', 'status', 'method', 'paypal_email', 'created_at'],
  export_compliance: ['id', 'entity_id', 'standard_name', 'certificate_no', 'verified_by', 'status', 'created_at'],
  matchmaking_history: ['id', 'opportunity_id', 'supplier_id', 'match_score', 'compatibility_tier', 'timestamp', 'created_at'],
  trade_opportunities: [
    'id', 'company', 'country', 'product', 'demand', 'confidence_score', 
    'discovery_source', 'verification_status', 'moq', 'certifications', 
    'intelligence_summary', 'hs_code', 'sourcing_channel', 'created_at', 'updated_at'
  ],
  ai_discovery_queue: ['id', 'type', 'entity_data', 'source', 'confidence_score', 'status', 'discovery_notes', 'data_mode', 'source_metadata', 'created_at', 'processed_at', 'fingerprint'],
  outreach_tasks: ['id', 'to_email', 'company_name', 'subject', 'body', 'status', 'delivery_status', 'outreach_status', 'opportunity_id', 'created_at', 'sent_at']
};

export function toSnakeCase(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;
  const result: any = {};
  for (const [key, val] of Object.entries(obj)) {
    const snakeKey = camelToSnake[key] || key;
    result[snakeKey] = val;
  }
  return result;
}

export function toCamelCase(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;
  const result: any = {};
  for (const [key, val] of Object.entries(obj)) {
    const camelKey = snakeToCamel[key] || key;
    result[camelKey] = val;
  }
  return result;
}

function formatToMySqlDateTime(val: any): any {
  if (val instanceof Date) {
    return val.toISOString().slice(0, 19).replace('T', ' ');
  }
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(val)) {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return d.toISOString().slice(0, 19).replace('T', ' ');
    }
  }
  return val;
}

export function cleanAndSnakeData(table: string, data: any): any {
  const snaked = toSnakeCase(data);
  const validCols = tableColumns[table];
  if (!validCols) {
    const cleaned: any = {};
    for (const [k, v] of Object.entries(snaked)) {
      cleaned[k] = formatToMySqlDateTime(v);
    }
    return cleaned;
  }

  const cleaned: any = {};
  for (const col of validCols) {
    if (snaked[col] !== undefined) {
      cleaned[col] = formatToMySqlDateTime(snaked[col]);
    }
  }
  return cleaned;
}

// DB Placeholder instance
export const db = {};

// Helper Builders
export function collection(dbRef: any, pathName: string) {
  return { type: 'collection', path: pathName };
}

export function doc(dbRef: any, pathName: string, id?: string) {
  return { type: 'doc', path: pathName, id };
}

export function query(colRef: any, ...filters: any[]) {
  return {
    type: 'query',
    path: colRef.path,
    filters: filters.filter(f => f && f.type === 'where'),
    limit: filters.find(f => f && f.type === 'limit')?.count,
    orderBy: filters.find(f => f && f.type === 'orderBy'),
  };
}

export function where(field: string, operator: string, value: any) {
  return { type: 'where', field, operator, value };
}

export function limit(count: number) {
  return { type: 'limit', count };
}

export function orderBy(field: string, direction: 'asc' | 'desc' = 'desc') {
  return { type: 'orderBy', field, direction };
}

// Operations wrappers executing real SQL
export async function getDocs(queryOrCol: any): Promise<{ docs: any[]; empty: boolean; forEach: (callback: any) => void }> {
  const p = getMySQLPool();
  if (!p) {
    return { docs: [], empty: true, forEach: () => {} };
  }
  const pathName = queryOrCol.path;
  const table = mapCollectionToTable(pathName);

  let selectQuery = `SELECT * FROM \`${table}\``;
  const params: any[] = [];

  const validCols = tableColumns[table] || [];
  const hasCreatedAt = validCols.includes('created_at');
  const hasTimestamp = validCols.includes('timestamp');
  const fallbackOrderCol = hasCreatedAt ? 'created_at' : (hasTimestamp ? 'timestamp' : 'id');

  if (queryOrCol.type === 'query') {
    const filters = queryOrCol.filters || [];
    const whereClauses: string[] = [];
    for (const f of filters) {
      const col = camelToSnake[f.field] || f.field;
      if (f.operator === '==' || f.operator === '=') {
        whereClauses.push(`\`${col}\` = ?`);
        params.push(f.value);
      } else if (f.operator === 'in' && Array.isArray(f.value)) {
        if (f.value.length === 0) {
          whereClauses.push('1 = 0');
        } else {
          const placeholders = f.value.map(() => '?').join(',');
          whereClauses.push(`\`${col}\` IN (${placeholders})`);
          params.push(...f.value);
        }
      } else if (f.operator === '>') {
        whereClauses.push(`\`${col}\` > ?`);
        params.push(f.value);
      } else if (f.operator === '<') {
        whereClauses.push(`\`${col}\` < ?`);
        params.push(f.value);
      } else if (f.operator === '>=') {
        whereClauses.push(`\`${col}\` >= ?`);
        params.push(f.value);
      } else if (f.operator === '<=') {
        whereClauses.push(`\`${col}\` <= ?`);
        params.push(f.value);
      } else if (f.operator === '!=') {
        whereClauses.push(`\`${col}\` != ?`);
        params.push(f.value);
      }
    }
    if (whereClauses.length > 0) {
      selectQuery += ' WHERE ' + whereClauses.join(' AND ');
    }

    if (queryOrCol.orderBy) {
      const col = camelToSnake[queryOrCol.orderBy.field] || queryOrCol.orderBy.field;
      selectQuery += ` ORDER BY \`${col}\` ${queryOrCol.orderBy.direction.toUpperCase()}`;
    } else {
      selectQuery += ` ORDER BY \`${fallbackOrderCol}\` DESC`;
    }

    if (queryOrCol.limit) {
      selectQuery += ` LIMIT ${parseInt(queryOrCol.limit, 10)}`;
    }
  } else {
    // Default order
    selectQuery += ` ORDER BY \`${fallbackOrderCol}\` DESC`;
  }

  try {
    const [rows] = await p.execute(selectQuery, params);
    const mockSnapdocs = (rows as any[]).map(row => {
      const dataObj = toCamelCase(row);
      return {
        id: String(row.id),
        data: () => dataObj,
        exists: () => true
      };
    });

    return {
      docs: mockSnapdocs,
      empty: mockSnapdocs.length === 0,
      forEach: (callback: any) => mockSnapdocs.forEach(callback)
    };
  } catch (error: any) {
    console.warn(`[DB_QUERY_WARN] ${table}: ${error.message}`);
    const errMsg = (error.message || '').toLowerCase();
    return { docs: [], empty: true, forEach: () => {} };
  }
}

export async function getDoc(docRef: any): Promise<{ id: string; exists: () => boolean; data: () => any }> {
  const p = getMySQLPool();
  if (!p) {
    return { id: docRef.id, exists: () => false, data: () => null };
  }
  const table = mapCollectionToTable(docRef.path);
  const docId = docRef.id;

  try {
    const [rows] = await p.execute(`SELECT * FROM \`${table}\` WHERE \`id\` = ? LIMIT 1`, [docId]);
    const items = rows as any[];
    if (items.length === 0) {
      return {
        id: docId,
        exists: () => false,
        data: () => null
      };
    }
    const dataObj = toCamelCase(items[0]);
    return {
      id: docId,
      exists: () => true,
      data: () => dataObj
    };
  } catch (error: any) {
    console.warn(`[DB_GET_WARN] ${table}/${docId}: ${error.message}`);
    const errMsg = (error.message || '').toLowerCase();
    return {
      id: docId,
      exists: () => false,
      data: () => null
    };
  }
}

export async function addDoc(collectionRef: any, docData: any): Promise<{ id: string; path: string }> {
  const p = getMySQLPool();
  if (!p) {
    console.warn(`[MySQL_GATEWAY] Skip addDoc [${collectionRef.path}] - DB pool not ready.`);
    return { id: 'temp_id', path: `${collectionRef.path}/temp_id` };
  }
  const table = mapCollectionToTable(collectionRef.path);
  // generate standard id or uuid
  const generatedId = docData.id || `doc_${Math.random().toString(36).substring(2, 11)}`;
  let fullData = { ...docData, id: generatedId };

  // Fallback for wallets and transactions to ensure NOT NULL columns are satisfied
  if (table === 'wallet_transactions' && !fullData.wallet_id && !fullData.walletId) {
    fullData.wallet_id = fullData.userId || fullData.wallet_id || 'PLATFORM_ID';
    if (fullData.walletId === null) delete fullData.walletId;
  }
  
  if (table === 'nexgen_wallets') {
    if (!fullData.wallet_id && !fullData.walletId) {
      fullData.wallet_id = fullData.id === 'platform_balance' ? 'PLATFORM_ID' : (fullData.userId || fullData.id);
    }
    if (!fullData.company_name && !fullData.companyName) {
      fullData.company_name = fullData.id === 'platform_balance' ? 'NEXGEN CEYLON PLATFORM' : `USER_${fullData.id}`;
    }
    if (fullData.walletId === null) delete fullData.walletId;
    if (fullData.companyName === null) delete fullData.companyName;
  }

  const snakeData = cleanAndSnakeData(table, fullData);
  const columns = Object.keys(snakeData);
  const placeholders = columns.map(() => '?').join(', ');
  const insertQuery = `INSERT INTO \`${table}\` (${columns.map(c => `\`${c}\``).join(', ')}) VALUES (${placeholders})`;

  try {
    await p.execute(insertQuery, Object.values(snakeData));
    return { id: generatedId, path: `${collectionRef.path}/${generatedId}` };
  } catch (error: any) {
    console.warn(`[DB_ADD_WARN] ${table}: ${error.message}`);
    const errMsg = (error.message || '').toLowerCase();
    return { id: generatedId, path: `${collectionRef.path}/${generatedId}` };
  }
}

export async function updateDoc(docRef: any, updateData: any): Promise<void> {
  const p = getMySQLPool();
  if (!p) return;
  const table = mapCollectionToTable(docRef.path);
  const docId = docRef.id;

  const snakeData = cleanAndSnakeData(table, updateData);
  delete snakeData.id;

  const columns = Object.keys(snakeData);
  if (columns.length === 0) return;

  const sets = columns.map(c => `\`${c}\` = ?`).join(', ');
  const updateQuery = `UPDATE \`${table}\` SET ${sets} WHERE \`id\` = ?`;

  try {
    await p.execute(updateQuery, [...Object.values(snakeData), docId]);
  } catch (error: any) {
    console.warn(`[DB_UPDATE_WARN] ${table}/${docId}: ${error.message}`);
    const errMsg = (error.message || '').toLowerCase();
  }
}

export async function setDoc(docRef: any, data: any, options?: any): Promise<void> {
  const p = getMySQLPool();
  if (!p) return;
  const table = mapCollectionToTable(docRef.path);
  const docId = docRef.id;

  const fullData = { ...data, id: docId };

  // Fallback for wallets and transactions to ensure NOT NULL columns are satisfied
  if (table === 'wallet_transactions' && !fullData.wallet_id && !fullData.walletId) {
    fullData.wallet_id = fullData.userId || fullData.wallet_id || 'PLATFORM_ID';
    if (fullData.walletId === null) delete fullData.walletId;
  }
  
  if (table === 'nexgen_wallets') {
    if (!fullData.wallet_id && !fullData.walletId) {
      fullData.wallet_id = fullData.id === 'platform_balance' ? 'PLATFORM_ID' : (fullData.userId || fullData.id);
    }
    if (!fullData.company_name && !fullData.companyName) {
      fullData.company_name = fullData.id === 'platform_balance' ? 'NEXGEN CEYLON PLATFORM' : `USER_${fullData.id}`;
    }
    if (fullData.walletId === null) delete fullData.walletId;
    if (fullData.companyName === null) delete fullData.companyName;
  }

  const snakeData = cleanAndSnakeData(table, fullData);

  const columns = Object.keys(snakeData);
  const placeholders = columns.map(() => '?').join(', ');

  const updates = columns.filter(c => c !== 'id').map(c => `\`${c}\` = VALUES(\`${c}\`)`).join(', ');
  const setQuery = `
    INSERT INTO \`${table}\` (${columns.map(c => `\`${c}\``).join(', ')})
    VALUES (${placeholders})
    ON DUPLICATE KEY UPDATE ${updates || '`id` = `id`'}
  `;

  try {
    await p.execute(setQuery, Object.values(snakeData));
  } catch (error: any) {
    console.error(`Failed executing SQL SET for [${docRef.path}/${docId}]:`, error);
    console.error(`Query:`, setQuery);
    console.error(`Data:`, Object.values(snakeData));
    const errMsg = (error.message || '').toLowerCase();
    throw error;
  }
}

export async function deleteDoc(docRef: any): Promise<void> {
  const p = getMySQLPool();
  if (!p) return;
  const table = mapCollectionToTable(docRef.path);
  const docId = docRef.id;

  try {
    await p.execute(`DELETE FROM \`${table}\` WHERE \`id\` = ?`, [docId]);
  } catch (error: any) {
    console.error(`Failed executing SQL DELETE for [${docRef.path}/${docId}]:`, error);
    const errMsg = (error.message || '').toLowerCase();
    throw error;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, pathString: string | null) {
  console.error(`[MySQL_SAFEMODE] DB Error:`, error);
}
