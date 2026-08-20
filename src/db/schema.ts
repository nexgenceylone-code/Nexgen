import { pgTable, serial, text, timestamp, integer, boolean, numeric } from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';
function generateUUID(): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.generateUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export const users = pgTable('users', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  displayName: text('display_name'),
  photoURL: text('photo_url'),
  phoneNumber: text('phone_number'), // For WhatsApp notifications
  stripeAccountId: text('stripe_account_id'), // For real-world settlements
  paypalEmail: text('paypal_email'), // For PayPal settlements
  settlementMethod: text('settlement_method').default('LIVE'), // DEMO or LIVE
  totalRevenue: numeric('total_revenue').default('0.00'),
  decoder: text('decoder'), // ADDED
  isAdmin: boolean('is_admin').default(false),
  role: text('role').default('business_user'), // admin, buyer, supplier, business_user
  companyName: text('company_name'),
  businessType: text('business_type'),
  country: text('country'),
  industry: text('industry'),
  productCategories: text('product_categories'),
  verificationStatus: text('verification_status').default('PENDING'), // PENDING, VERIFIED, REJECTED
  subscriptionPlan: text('subscription_plan').default('STARTER'), // STARTER, PRO, BUSINESS, ENTERPRISE
  subscriptionStatus: text('subscription_status').default('ACTIVE'), // ACTIVE, INACTIVE, EXPIRED
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const subscriptions = pgTable('subscriptions', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  userId: text('user_id').notNull(),
  planId: text('plan_id').notNull(),
  status: text('status').notNull().default('ACTIVE'),
  amount: numeric('amount', { precision: 15, scale: 2 }).notNull(),
  currency: text('currency').default('USD'),
  startDate: timestamp('start_date').defaultNow().notNull(),
  endDate: timestamp('end_date'),
  transactionId: text('transaction_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const payoutRequests = pgTable('payout_requests', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  amount: numeric('amount').notNull(),
  dealId: text('deal_id'),
  status: text('status').default('PENDING_LIQUIDITY'), 
  method: text('method').default('PAYPAL'),
  paypalEmail: text('paypal_email'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const buyers = pgTable('buyer_acquisition_center', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  buyerName: text('buyer_name').notNull(),
  country: text('country').notNull(),
  requiredProduct: text('required_product').notNull(),
  email: text('email').notNull().unique(),
  syncStatus: text('sync_status').default('LIVE_PRODUCTION'),
  verificationStatus: text('verification_status').default('PENDING'), // PENDING, VERIFIED, REJECTED
  source: text('source').default('USER_SUBMISSION'), // USER_SUBMISSION, ADMIN_ENTRY, VERIFIED_IMPORT, PARTNER_SOURCE, AI_DISCOVERED_PENDING
  createdBy: text('created_by').default('user_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const systemLogs = pgTable('system_logs', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  type: text('type').notNull(),
  message: text('message').notNull(),
  userId: text('user_id'),
  ipAddress: text('ip_address'),
  metadata: text('metadata'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const admins = pgTable('admins', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  username: text('username').notNull().unique(),
  email: text('email').notNull(),
  password: text('password').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const suppliers = pgTable('suppliers', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  companyName: text('company_name').notNull(),
  email: text('email').unique(),
  country: text('country'),
  description: text('description'),
  matchCount: integer('match_count').default(0),
  contactEmail: text('contact_email'),
  isVerified: boolean('is_verified').default(false),
  verificationStatus: text('verification_status').default('PENDING'), // PENDING, VERIFIED, REJECTED
  source: text('source').default('ADMIN_ENTRY'),
  createdBy: text('created_by').default('admin_id'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const deals = pgTable('deals', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  rfqId: text('rfq_id'),
  buyerName: text('buyer_name'),
  status: text('status').default('OPEN'),
  dealValue: numeric('deal_value', { precision: 15, scale: 2 }).default('0.00'),
  commissionRate: numeric('commission_rate', { precision: 5, scale: 2 }).default('0.00'),
  commissionEarned: numeric('commission_earned', { precision: 15, scale: 2 }).default('0.00'),
  content: text('content'),
  claimedBy: text('claimed_by'),
  claimedRole: text('claimed_role'),
  claimedAt: timestamp('claimed_at'),
  dealOwner: text('deal_owner'),
  supplierName: text('supplier_name'),
  supplierEmail: text('supplier_email'),
  buyerEmail: text('buyer_email'),
  productName: text('product_name'),
  quantity: text('quantity'),
  targetPrice: numeric('target_price', { precision: 15, scale: 2 }).default('0.00'),
  tradeTerms: text('trade_terms'),
  matchScore: integer('match_score').default(90),
  fingerprint: text('fingerprint').unique(),
  dataMode: text('data_mode').default('DEMO'),
  sourceMetadata: text('source_metadata'),
  stage: text('stage').default('ACTIONABLE'),
  priorityScore: integer('priority_score').default(80),
  conversionScore: integer('conversion_score').default(80),
  nextBestAction: text('next_best_action'),
  lastActivityAt: timestamp('last_activity_at').defaultNow(),
  lastOperatorActionAt: timestamp('last_operator_action_at'),
  closedAt: timestamp('closed_at'),
  closedReason: text('closed_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const dealEvents = pgTable('deal_events', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  eventType: text('event_type').notNull(), // STAGE_TRANSITION, OUTREACH_SENT, REPLY_RECEIVED, NEGOTIATION_UPDATE, PAYMENT_EVENT, OPERATOR_ACTION, STALE_ALERT
  previousStage: text('previous_stage'),
  newStage: text('new_stage'),
  actorType: text('actor_type').default('SYSTEM'), // OPERATOR, SYSTEM, BUYER, SUPPLIER, GATEWAY
  actorId: text('actor_id'),
  title: text('title').notNull(),
  description: text('description'),
  metadata: text('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const dealMessages = pgTable('deal_messages', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  senderId: text('sender_id').notNull(),
  senderName: text('sender_name').notNull(),
  senderRole: text('sender_role').notNull(), // buyer, supplier, agent, admin
  message: text('message').notNull(),
  flaggedOffPlatform: boolean('flagged_off_platform').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const dealActivityLogs = pgTable('deal_activity_logs', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  userId: text('user_id'),
  action: text('action').notNull(),
  previousStatus: text('previous_status'),
  newStatus: text('new_status'),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const dealDocuments = pgTable('deal_documents', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  title: text('title').notNull(),
  type: text('type').notNull(),
  filePath: text('file_path'),
  content: text('content'),
  uploadedBy: text('uploaded_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const dealOffers = pgTable('deal_offers', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  offeredBy: text('offered_by').notNull(),
  offeredRole: text('offered_role').notNull(),
  amount: numeric('amount', { precision: 15, scale: 2 }).notNull(),
  quantity: text('quantity'),
  terms: text('terms'),
  status: text('status').default('PENDING'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rfqsLegacyArchive = pgTable('rfqs_legacy_archive', {
  id: text('id').primaryKey(),
  buyerName: text('buyer_name'),
  country: text('country'),
  productRequirement: text('product_requirement'),
  source: text('source'),
  status: text('status'),
  dealValue: numeric('deal_value', { precision: 15, scale: 2 }),
  commissionRate: numeric('commission_rate', { precision: 5, scale: 2 }),
  commissionEarned: numeric('commission_earned', { precision: 15, scale: 2 }),
  aiInsight: text('ai_insight'),
  supplierName: text('supplier_name'),
  category: text('category'),
  priority: text('priority'),
  buyerContact: text('buyer_contact'),
  isLocalTrade: integer('is_local_trade').default(0),
  createdAt: timestamp('created_at'),
  updatedAt: timestamp('updated_at'),
});

export const commissions = pgTable('commissions', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  amount: text('amount').default('0.00'),
  rate: text('rate').default('0.00'),
  status: text('status').default('PENDING'),
  agentIdentifier: text('agent_identifier'),
  dataMode: text('data_mode').default('DEMO'), // LIVE, TEST, DEMO
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const payments = pgTable('payments', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  amount: text('amount').default('0.00'),
  commission: text('commission').default('0.00'),
  commissionRate: text('commission_rate').default('0.00'),
  currency: text('currency').default('USD'),
  status: text('status').default('COMPLETED'),
  gateway: text('gateway').default('MANUAL'), // PAYPAL, PAYHERE, STRIPE, MANUAL
  transactionId: text('transaction_id'),
  description: text('description'),
  buyerName: text('buyer_name'),
  supplierId: text('supplier_id'),
  dataMode: text('data_mode').default('DEMO'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const shippingTracking = pgTable('shipping_tracking', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  orderId: text('order_id'),
  dealId: text('deal_id'),
  carrier: text('carrier').notNull(), // DHL, DOMESTIC, FEDEX, etc.
  trackingNumber: text('tracking_number').notNull(),
  status: text('status').default('PENDING'),
  lastUpdate: text('last_update'),
  estimatedDelivery: timestamp('estimated_delivery'),
  currentLat: numeric('current_lat'),
  currentLng: numeric('current_lng'),
  history: text('history'), // JSON string for events
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const notificationSettings = pgTable('notification_settings', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  userId: text('user_id').notNull().unique(),
  emailEnabled: boolean('email_enabled').default(true),
  whatsappEnabled: boolean('whatsapp_enabled').default(true),
  whatsappNumber: text('whatsapp_number'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  title: text('title').notNull(),
  message: text('message').notNull(),
  userId: text('user_id'),
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const documents = pgTable('documents', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  title: text('title').notNull(),
  type: text('type').notNull(),
  content: text('content'),
  rfqId: text('rfq_id'),
  filePath: text('file_path'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const escrowMilestones = pgTable('escrow_milestones', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  orderId: text('order_id').notNull(),
  milestoneName: text('milestone_name').notNull(),
  amount: text('amount').default('0.00'),
  status: text('status').default('PENDING'),
  releaseDate: timestamp('release_date'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const exportCompliance = pgTable('export_compliance', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  entityId: text('entity_id').notNull(),
  standardName: text('standard_name').notNull(),
  certificateNo: text('certificate_no'),
  verifiedBy: text('verified_by'),
  status: boolean('status').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const emailLogs = pgTable('email_logs', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  toEmail: text('to_email').notNull(),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  status: text('status').notNull(),
  sentAt: timestamp('sent_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rfqs = pgTable('rfqs', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  buyerName: text('buyer_name').notNull(),
  country: text('country').notNull(),
  productRequirement: text('product_requirement').notNull(),
  source: text('source').notNull(), // USER_SUBMISSION, ADMIN_ENTRY, VERIFIED_IMPORT, PARTNER_SOURCE, AI_DISCOVERED_PENDING
  status: text('status').default('OPEN'),
  verificationStatus: text('verification_status').default('PENDING'), // PENDING, VERIFIED, REJECTED
  createdBy: text('created_by').default('user_id'),
  assignedUserId: text('assigned_user_id'),
  buyerContact: text('buyer_contact'),
  commissionPaid: integer('commission_paid').default(0),
  isLocalTrade: integer('is_local_trade').default(0),
  aiCoordinationStatus: text('ai_coordination_status').default('PENDING'),
  userEmail: text('user_email'),
  category: text('category').default('General'),
  tradeTerms: text('trade_terms'),
  targetPrice: text('target_price'),
  dealValue: numeric('deal_value', { precision: 15, scale: 2 }).default('0.00'),
  commissionRate: numeric('commission_rate', { precision: 5, scale: 2 }).default('0.00'),
  commissionEarned: numeric('commission_earned', { precision: 15, scale: 2 }).default('0.00'),
  strategy: text('strategy'),
  aiInsight: text('ai_insight'),
  paymentStatus: text('payment_status').default('PENDING'),
  closedAt: timestamp('closed_at'),
  dataMode: text('data_mode').default('DEMO'), // LIVE, TEST, DEMO
  fingerprint: text('fingerprint').unique(),
  sourceMetadata: text('source_metadata'), // JSON string for tracking
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const aiDiscoveryQueue = pgTable('ai_discovery_queue', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  type: text('type').notNull(), // BUYER_OPPORTUNITY, SUPPLIER_CANDIDATE, MICRO_DEAL_OPPORTUNITY
  entityData: text('entity_data').notNull(), // JSON string of discovered data
  source: text('source').notNull(),
  confidenceScore: integer('confidence_score').default(0),
  status: text('status').default('PENDING'), // PENDING, APPROVED, ACTIVATED, PROMOTED, REJECTED
  discoveryNotes: text('discovery_notes'),
  dataMode: text('data_mode').default('LIVE'), // LIVE, TEST, DEMO
  sourceMetadata: text('source_metadata'),
  fingerprint: text('fingerprint'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  processedAt: timestamp('processed_at'),
});

export const tradeOpportunities = pgTable('trade_opportunities', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  company: text('company').notNull(),
  country: text('country'),
  product: text('product'),
  demand: text('demand'),
  confidenceScore: integer('confidence_score').default(0),
  discoverySource: text('discovery_source'),
  verificationStatus: text('verification_status').default('VERIFIED'),
  moq: text('moq'),
  certifications: text('certifications'),
  intelligenceSummary: text('intelligence_summary'),
  hsCode: text('hs_code'),
  sourcingChannel: text('sourcing_channel'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const wallets = pgTable('wallet', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  userId: text('user_id').notNull(),
  balance: text('balance').default('0.00'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const nexgenWallets = pgTable('nexgen_wallets', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  walletId: text('wallet_id').notNull().unique(),
  companyName: text('company_name').notNull(),
  availableBalance: numeric('available_balance', { precision: 15, scale: 2 }).default('0.00'),
  balance: numeric('balance', { precision: 15, scale: 2 }).default('0.00'),
  escrowBalance: numeric('escrow_balance', { precision: 15, scale: 2 }).default('0.00'),
  currency: text('currency').default('USD'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const apiKeys = pgTable('api_keys', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  keyName: text('key_name').notNull(),
  keyValue: text('key_value').notNull().unique(),
  ownerEmail: text('owner_email').notNull(),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const matches = pgTable('matches', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  productName: text('product_name').notNull(),
  buyerCompany: text('buyer_company').notNull(),
  confidenceScore: integer('confidence_score').notNull(),
  urgencyLevel: text('urgency_level').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const corporateRegistrations = pgTable('corporate_registrations', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  companyName: text('company_name').notNull(),
  directors: text('directors').notNull(),
  shareCapital: text('share_capital'),
  regNo: text('reg_no').notNull(),
  address: text('address'),
  userEmail: text('user_email'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const withdrawals = pgTable('withdrawals', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  userId: text('user_id').notNull(),
  userEmail: text('user_email').notNull(),
  amount: text('amount').notNull(),
  bankName: text('bank_name').notNull(),
  accountNumber: text('account_number').notNull(),
  accountName: text('account_name').notNull(),
  status: text('status').default('PENDING'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  type: text('type').default('BANK_TRANSFER'),
});

export const walletTransactions = pgTable('wallet_transactions', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  walletId: text('wallet_id').notNull(),
  type: text('type').notNull(), // CREDIT, DEBIT, ESCROW_LOCK, ESCROW_RELEASE
  amount: text('amount').notNull(),
  description: text('description'),
  status: text('status').default('COMPLETED'),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const settings = pgTable('settings', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  description: text('description'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const b2bPartners = pgTable('b2b_partners', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  name: text('name').notNull(),
  type: text('type'),
  status: text('status'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const ecosystem = pgTable('ecosystem', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  name: text('name').notNull(),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const corporateEntities = pgTable('corporate_entities', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  name: text('name').notNull(),
  regNo: text('reg_no'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const walletAudits = pgTable('wallet_audits', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  walletId: text('wallet_id').notNull(),
  checkDate: timestamp('check_date').defaultNow().notNull(),
  ledgerBalance: text('ledger_balance').notNull(),
  calculatedBalance: text('calculated_balance').notNull(),
  discrepancy: text('discrepancy').notNull(),
  status: text('status').notNull(), // MATCHED, DISCREPANCY, FIXED
  notes: text('notes'),
});

export const prospectBuyers = pgTable('prospect_buyers', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  companyName: text('company_name').notNull(),
  website: text('website'),
  country: text('country'),
  products: text('products'),
  source: text('source'),
  contactEmail: text('contact_email'),
  outreachStatus: text('outreach_status').default('PENDING'), // PENDING, SENT, REPLIED, REGISTERED
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const prospectSuppliers = pgTable('prospect_suppliers', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  companyName: text('company_name').notNull(),
  website: text('website'),
  country: text('country'),
  products: text('products'),
  certifications: text('certifications'),
  contactEmail: text('contact_email'),
  outreachStatus: text('outreach_status').default('PENDING'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const outreachLogs = pgTable('outreach_logs', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  prospectId: text('prospect_id').notNull(),
  type: text('type').notNull(), // BUYER, SUPPLIER
  email: text('email').notNull(),
  subject: text('subject'),
  status: text('status').notNull(), // SENT, OPENED, CLICKED
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

export const products = pgTable('products', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  supplierId: text('supplier_id').notNull(),
  userEmail: text('user_email').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  price: numeric('price', { precision: 15, scale: 2 }).default('0.00'),
  minOrderQuantity: text('min_order_quantity'),
  certifications: text('certifications'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const dataSources = pgTable('data_sources', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  name: text('name').notNull(),
  type: text('type').notNull(), // INTERNAL, API, WEBHOOK, PARTNER, MANUAL
  status: text('status').default('CONNECTED'), // CONNECTED, DISCONNECTED, WAITING, ERROR
  url: text('url'),
  country: text('country'),
  lastScan: timestamp('last_scan'),
  recordsImported: integer('records_imported').default(0),
  systemErrors: integer('system_errors').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const liveOpportunities = pgTable('live_opportunities', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dataSourceId: text('data_source_id').notNull(),
  product: text('product').notNull(),
  hsCode: text('hs_code'),
  quantity: text('quantity'),
  unit: text('unit'),
  buyerRegion: text('buyer_region'),
  country: text('country'),
  targetPrice: numeric('target_price', { precision: 15, scale: 2 }),
  currency: text('currency').default('USD'),
  requiredCertifications: text('required_certifications'),
  incoterms: text('incoterms'),
  confidenceScore: integer('confidence_score').default(0),
  estimatedDealValue: numeric('estimated_deal_value', { precision: 15, scale: 2 }),
  verificationStatus: text('verification_status').default('PENDING_REVIEW'), // LIVE_VERIFIED, PENDING_REVIEW, REJECTED, BLOCKED
  fingerprint: text('fingerprint').unique(), // For duplication protection
  sourceMetadata: text('source_metadata'), // Full JSON metadata
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const apiSecrets = pgTable('api_secrets', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  tenantId: text('tenant_id').notNull(), // ADDED for tenant isolation
  provider: text('provider').notNull(), // PAYPAL, GEMINI, etc.
  keyName: text('key_name').notNull(),
  encryptedValue: text('encrypted_value').notNull(),
  environment: text('environment').default('PRODUCTION'), // PRODUCTION, SANDBOX
  status: text('status').default('ACTIVE'), // ACTIVE, STANDBY, EXPIRED
  isActive: boolean('is_active').default(true),
  createdBy: text('created_by'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  expiryDate: timestamp('expiry_date'),
  lastUsed: timestamp('last_used'),
  usageCount: integer('usage_count').default(0),
});

export const securityAuditLogs = pgTable('security_audit_logs', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  action: text('action').notNull(), // CREATED, UPDATED, ROTATED, TESTED, ACCESSED
  userId: text('user_id'),
  target: text('target'), // e.g., PAYPAL_SECRET_A
  ipAddress: text('ip_address'),
  metadata: text('metadata'), // JSON
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

export const securityEvents = pgTable('security_events', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  eventType: text('event_type').notNull(), // SECRET_CREATED, SECRET_ROTATED, FAILED_AUTH, etc.
  provider: text('provider'), // PAYPAL, GEMINI, etc.
  userId: text('user_id'),
  severity: text('severity').notNull(), // INFO, WARNING, CRITICAL
  message: text('message').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const securityIncidents = pgTable('security_incidents', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  eventId: text('event_id').references(() => securityEvents.id),
  severity: text('severity').notNull(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  status: text('status').default('OPEN').notNull(), // OPEN, INVESTIGATING, RESOLVED, CLOSED
  assignedTo: text('assigned_to'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  resolvedAt: timestamp('resolved_at'),
  resolutionNote: text('resolution_note'),
});

export const securityBackups = pgTable('security_backups', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  backupType: text('backup_type').notNull(), // FULL, INCREMENTAL, CONFIG
  backupStatus: text('backup_status').default('PENDING').notNull(), // PENDING, SUCCESS, FAILED
  createdBy: text('created_by'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  storageLocation: text('storage_location').notNull(),
  checksum: text('checksum').notNull(),
  size: integer('size').notNull(),
});

// Autonomous Deal Lifecycle State Machine (Authoritative Cloud SQL Store)
export const autonomousDealLifecycle = pgTable('autonomous_deal_lifecycle', {
  dealId: text('deal_id').primaryKey(),
  currentStage: text('current_stage').notNull().default('DISCOVERED'),
  nextBestAction: text('next_best_action').notNull().default('Evaluate commercial evidence'),
  actionReason: text('action_reason').notNull().default('Awaiting autonomous lifecycle evaluation'),
  confidence: integer('confidence').default(80),
  evidenceReferences: text('evidence_references'), // JSON array of citations
  lastActionAt: timestamp('last_action_at').defaultNow().notNull(),
  nextActionAt: timestamp('next_action_at'),
  requiresHuman: boolean('requires_human').default(false),
  humanReason: text('human_reason'),
  followUpStep: text('follow_up_step').default('WAIT'), // WAIT, FOLLOW_UP_1, FOLLOW_UP_2, STALLED, RECOVERY
  followUpCount: integer('follow_up_count').default(0),
  followUpDueAt: timestamp('follow_up_due_at'),
  extractedTerms: text('extracted_terms'), // JSON object: quantity, price, currency, incoterms, etc.
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Autonomous Contact Intelligence
export const autonomousContactIntelligence = pgTable('autonomous_contact_intelligence', {
  dealId: text('deal_id').primaryKey(),
  company: text('company'),
  domain: text('domain'),
  contactType: text('contact_type'),
  contactValue: text('contact_value'),
  contactRole: text('contact_role'),
  sourceUrl: text('source_url'),
  sourceType: text('source_type'),
  verificationStatus: text('verification_status'), // CONTACT_DISCOVERED, CONTACT_VERIFIED, PORTAL_VERIFIED, EMAIL_VERIFIED, CONTACT_NOT_VERIFIED, CONTACT_BLOCKED
  confidenceScore: integer('confidence_score'),
  discoveredAt: timestamp('discovered_at').defaultNow(),
  verifiedAt: timestamp('verified_at'),
  evidenceHash: text('evidence_hash'),
});

// Authoritative Sent Box (SendGrid Integration)
export const sentBox = pgTable('sent_box', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  taskId: text('task_id'),
  messageId: text('message_id'),
  recipient: text('recipient').notNull(),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  sendStatus: text('send_status').default('DRAFT').notNull(), // DRAFT, AUTHORIZED, SENT, FAILED
  deliveryStatus: text('delivery_status').default('PENDING').notNull(), // PENDING, DELIVERED, BOUNCED, FAILED
  providerEvent: text('provider_event'), // JSON metadata from SendGrid
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Authoritative Inbox Messages (Genuine Counterparty Replies)
export const inboxMessages = pgTable('inbox_messages', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  messageId: text('message_id'),
  threadId: text('thread_id'),
  dealId: text('deal_id').notNull(),
  sender: text('sender').notNull(),
  recipient: text('recipient'),
  subject: text('subject'),
  body: text('body').notNull(),
  replyClassification: text('reply_classification').default('UNKNOWN').notNull(), // POSITIVE, NEUTRAL, NEGATIVE, QUESTION, NEGOTIATION, UNKNOWN
  classificationReason: text('classification_reason'),
  extractedTerms: text('extracted_terms'), // JSON object
  receivedAt: timestamp('received_at').defaultNow().notNull(),
  evidenceReferences: text('evidence_references'), // JSON metadata/headers
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// Authoritative Deal Audit Timeline
export const dealTimeline = pgTable('deal_timeline', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  dealId: text('deal_id').notNull(),
  eventType: text('event_type').notNull(), // DISCOVERED, VERIFIED, SCORED, ACTIVATED, EMAIL_AUTHORIZED, EMAIL_SENT, EMAIL_DELIVERED, REPLY_RECEIVED, NEGOTIATION_STARTED, PAYMENT_CREATED, PAYMENT_SUCCEEDED, SETTLEMENT_CONFIRMED, COMMISSION_RECORDED
  title: text('title').notNull(),
  description: text('description').notNull(),
  actorType: text('actor_type').default('SYSTEM').notNull(), // SYSTEM, OPERATOR, BUYER, SUPPLIER, GATEWAY
  actorName: text('actor_name'),
  previousState: text('previous_state'),
  newState: text('new_state'),
  evidenceReference: text('evidence_reference'),
  metadata: text('metadata'), // JSON string
  timestamp: timestamp('timestamp').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  // Define relations if needed
}));

export const autonomousRetryQueue = pgTable('autonomous_retry_queue', {
  id: text('id').primaryKey().$defaultFn(() => generateUUID()),
  taskType: text('task_type'),
  dealId: text('deal_id'),
  payload: text('payload'),
  attemptCount: integer('attempt_count').default(0),
  nextRetryAt: timestamp('next_retry_at'),
  lastError: text('last_error'),
  status: text('status'),
  createdAt: timestamp('created_at').defaultNow(),
});
