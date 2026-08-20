CREATE TABLE "admins" (
	"id" text PRIMARY KEY NOT NULL,
	"username" text NOT NULL,
	"email" text NOT NULL,
	"password" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "admins_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "ai_discovery_queue" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"entity_data" text NOT NULL,
	"source" text NOT NULL,
	"confidence_score" integer DEFAULT 0,
	"status" text DEFAULT 'PENDING',
	"discovery_notes" text,
	"data_mode" text DEFAULT 'LIVE',
	"source_metadata" text,
	"fingerprint" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"processed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "api_keys" (
	"id" text PRIMARY KEY NOT NULL,
	"key_name" text NOT NULL,
	"key_value" text NOT NULL,
	"owner_email" text NOT NULL,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "api_keys_key_value_unique" UNIQUE("key_value")
);
--> statement-breakpoint
CREATE TABLE "api_secrets" (
	"id" text PRIMARY KEY NOT NULL,
	"tenant_id" text NOT NULL,
	"provider" text NOT NULL,
	"key_name" text NOT NULL,
	"encrypted_value" text NOT NULL,
	"environment" text DEFAULT 'PRODUCTION',
	"status" text DEFAULT 'ACTIVE',
	"is_active" boolean DEFAULT true,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"expiry_date" timestamp,
	"last_used" timestamp,
	"usage_count" integer DEFAULT 0
);
--> statement-breakpoint
CREATE TABLE "autonomous_deal_lifecycle" (
	"deal_id" text PRIMARY KEY NOT NULL,
	"current_stage" text DEFAULT 'DISCOVERED' NOT NULL,
	"next_best_action" text DEFAULT 'Evaluate commercial evidence' NOT NULL,
	"action_reason" text DEFAULT 'Awaiting autonomous lifecycle evaluation' NOT NULL,
	"confidence" integer DEFAULT 80,
	"evidence_references" text,
	"last_action_at" timestamp DEFAULT now() NOT NULL,
	"next_action_at" timestamp,
	"requires_human" boolean DEFAULT false,
	"human_reason" text,
	"follow_up_step" text DEFAULT 'WAIT',
	"follow_up_count" integer DEFAULT 0,
	"follow_up_due_at" timestamp,
	"extracted_terms" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "b2b_partners" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" text,
	"status" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "buyer_acquisition_center" (
	"id" text PRIMARY KEY NOT NULL,
	"buyer_name" text NOT NULL,
	"country" text NOT NULL,
	"required_product" text NOT NULL,
	"email" text NOT NULL,
	"sync_status" text DEFAULT 'LIVE_PRODUCTION',
	"verification_status" text DEFAULT 'PENDING',
	"source" text DEFAULT 'USER_SUBMISSION',
	"created_by" text DEFAULT 'user_id',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "buyer_acquisition_center_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "commissions" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"amount" text DEFAULT '0.00',
	"rate" text DEFAULT '0.00',
	"status" text DEFAULT 'PENDING',
	"agent_identifier" text,
	"data_mode" text DEFAULT 'DEMO',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "corporate_entities" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"reg_no" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "corporate_registrations" (
	"id" text PRIMARY KEY NOT NULL,
	"company_name" text NOT NULL,
	"directors" text NOT NULL,
	"share_capital" text,
	"reg_no" text NOT NULL,
	"address" text,
	"user_email" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "data_sources" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" text NOT NULL,
	"status" text DEFAULT 'CONNECTED',
	"url" text,
	"country" text,
	"last_scan" timestamp,
	"records_imported" integer DEFAULT 0,
	"system_errors" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deal_activity_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"user_id" text,
	"action" text NOT NULL,
	"previous_status" text,
	"new_status" text,
	"details" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deal_documents" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"title" text NOT NULL,
	"type" text NOT NULL,
	"file_path" text,
	"content" text,
	"uploaded_by" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deal_events" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"event_type" text NOT NULL,
	"previous_stage" text,
	"new_stage" text,
	"actor_type" text DEFAULT 'SYSTEM',
	"actor_id" text,
	"title" text NOT NULL,
	"description" text,
	"metadata" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deal_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"sender_id" text NOT NULL,
	"sender_name" text NOT NULL,
	"sender_role" text NOT NULL,
	"message" text NOT NULL,
	"flagged_off_platform" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deal_offers" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"offered_by" text NOT NULL,
	"offered_role" text NOT NULL,
	"amount" numeric(15, 2) NOT NULL,
	"quantity" text,
	"terms" text,
	"status" text DEFAULT 'PENDING',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deal_timeline" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"event_type" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"actor_type" text DEFAULT 'SYSTEM' NOT NULL,
	"actor_name" text,
	"previous_state" text,
	"new_state" text,
	"evidence_reference" text,
	"metadata" text,
	"timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deals" (
	"id" text PRIMARY KEY NOT NULL,
	"rfq_id" text,
	"buyer_name" text,
	"status" text DEFAULT 'OPEN',
	"deal_value" numeric(15, 2) DEFAULT '0.00',
	"commission_rate" numeric(5, 2) DEFAULT '0.00',
	"commission_earned" numeric(15, 2) DEFAULT '0.00',
	"content" text,
	"claimed_by" text,
	"claimed_role" text,
	"claimed_at" timestamp,
	"deal_owner" text,
	"supplier_name" text,
	"supplier_email" text,
	"buyer_email" text,
	"product_name" text,
	"quantity" text,
	"target_price" numeric(15, 2) DEFAULT '0.00',
	"trade_terms" text,
	"match_score" integer DEFAULT 90,
	"fingerprint" text,
	"data_mode" text DEFAULT 'DEMO',
	"source_metadata" text,
	"stage" text DEFAULT 'ACTIONABLE',
	"priority_score" integer DEFAULT 80,
	"conversion_score" integer DEFAULT 80,
	"next_best_action" text,
	"last_activity_at" timestamp DEFAULT now(),
	"last_operator_action_at" timestamp,
	"closed_at" timestamp,
	"closed_reason" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "deals_fingerprint_unique" UNIQUE("fingerprint")
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"type" text NOT NULL,
	"content" text,
	"rfq_id" text,
	"file_path" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ecosystem" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"to_email" text NOT NULL,
	"subject" text NOT NULL,
	"body" text NOT NULL,
	"status" text NOT NULL,
	"sent_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "escrow_milestones" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"milestone_name" text NOT NULL,
	"amount" text DEFAULT '0.00',
	"status" text DEFAULT 'PENDING',
	"release_date" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "export_compliance" (
	"id" text PRIMARY KEY NOT NULL,
	"entity_id" text NOT NULL,
	"standard_name" text NOT NULL,
	"certificate_no" text,
	"verified_by" text,
	"status" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inbox_messages" (
	"id" text PRIMARY KEY NOT NULL,
	"message_id" text,
	"thread_id" text,
	"deal_id" text NOT NULL,
	"sender" text NOT NULL,
	"recipient" text,
	"subject" text,
	"body" text NOT NULL,
	"reply_classification" text DEFAULT 'UNKNOWN' NOT NULL,
	"classification_reason" text,
	"extracted_terms" text,
	"received_at" timestamp DEFAULT now() NOT NULL,
	"evidence_references" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "live_opportunities" (
	"id" text PRIMARY KEY NOT NULL,
	"data_source_id" text NOT NULL,
	"product" text NOT NULL,
	"hs_code" text,
	"quantity" text,
	"unit" text,
	"buyer_region" text,
	"country" text,
	"target_price" numeric(15, 2),
	"currency" text DEFAULT 'USD',
	"required_certifications" text,
	"incoterms" text,
	"confidence_score" integer DEFAULT 0,
	"estimated_deal_value" numeric(15, 2),
	"verification_status" text DEFAULT 'PENDING_REVIEW',
	"fingerprint" text,
	"source_metadata" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "live_opportunities_fingerprint_unique" UNIQUE("fingerprint")
);
--> statement-breakpoint
CREATE TABLE "matches" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"product_name" text NOT NULL,
	"buyer_company" text NOT NULL,
	"confidence_score" integer NOT NULL,
	"urgency_level" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "nexgen_wallets" (
	"id" text PRIMARY KEY NOT NULL,
	"wallet_id" text NOT NULL,
	"company_name" text NOT NULL,
	"available_balance" numeric(15, 2) DEFAULT '0.00',
	"balance" numeric(15, 2) DEFAULT '0.00',
	"escrow_balance" numeric(15, 2) DEFAULT '0.00',
	"currency" text DEFAULT 'USD',
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "nexgen_wallets_wallet_id_unique" UNIQUE("wallet_id")
);
--> statement-breakpoint
CREATE TABLE "notification_settings" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"email_enabled" boolean DEFAULT true,
	"whatsapp_enabled" boolean DEFAULT true,
	"whatsapp_number" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "notification_settings_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"user_id" text,
	"is_read" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outreach_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"prospect_id" text NOT NULL,
	"type" text NOT NULL,
	"email" text NOT NULL,
	"subject" text,
	"status" text NOT NULL,
	"timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" text PRIMARY KEY NOT NULL,
	"amount" text DEFAULT '0.00',
	"commission" text DEFAULT '0.00',
	"commission_rate" text DEFAULT '0.00',
	"currency" text DEFAULT 'USD',
	"status" text DEFAULT 'COMPLETED',
	"gateway" text DEFAULT 'MANUAL',
	"transaction_id" text,
	"description" text,
	"buyer_name" text,
	"supplier_id" text,
	"data_mode" text DEFAULT 'DEMO',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payout_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"amount" numeric NOT NULL,
	"deal_id" text,
	"status" text DEFAULT 'PENDING_LIQUIDITY',
	"method" text DEFAULT 'PAYPAL',
	"paypal_email" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"supplier_id" text NOT NULL,
	"user_email" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"price" numeric(15, 2) DEFAULT '0.00',
	"min_order_quantity" text,
	"certifications" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prospect_buyers" (
	"id" text PRIMARY KEY NOT NULL,
	"company_name" text NOT NULL,
	"website" text,
	"country" text,
	"products" text,
	"source" text,
	"contact_email" text,
	"outreach_status" text DEFAULT 'PENDING',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prospect_suppliers" (
	"id" text PRIMARY KEY NOT NULL,
	"company_name" text NOT NULL,
	"website" text,
	"country" text,
	"products" text,
	"certifications" text,
	"contact_email" text,
	"outreach_status" text DEFAULT 'PENDING',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rfqs" (
	"id" text PRIMARY KEY NOT NULL,
	"buyer_name" text NOT NULL,
	"country" text NOT NULL,
	"product_requirement" text NOT NULL,
	"source" text NOT NULL,
	"status" text DEFAULT 'OPEN',
	"verification_status" text DEFAULT 'PENDING',
	"created_by" text DEFAULT 'user_id',
	"assigned_user_id" text,
	"buyer_contact" text,
	"commission_paid" integer DEFAULT 0,
	"is_local_trade" integer DEFAULT 0,
	"ai_coordination_status" text DEFAULT 'PENDING',
	"user_email" text,
	"category" text DEFAULT 'General',
	"trade_terms" text,
	"target_price" text,
	"deal_value" numeric(15, 2) DEFAULT '0.00',
	"commission_rate" numeric(5, 2) DEFAULT '0.00',
	"commission_earned" numeric(15, 2) DEFAULT '0.00',
	"strategy" text,
	"ai_insight" text,
	"payment_status" text DEFAULT 'PENDING',
	"closed_at" timestamp,
	"data_mode" text DEFAULT 'DEMO',
	"fingerprint" text,
	"source_metadata" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "rfqs_fingerprint_unique" UNIQUE("fingerprint")
);
--> statement-breakpoint
CREATE TABLE "rfqs_legacy_archive" (
	"id" text PRIMARY KEY NOT NULL,
	"buyer_name" text,
	"country" text,
	"product_requirement" text,
	"source" text,
	"status" text,
	"deal_value" numeric(15, 2),
	"commission_rate" numeric(5, 2),
	"commission_earned" numeric(15, 2),
	"ai_insight" text,
	"supplier_name" text,
	"category" text,
	"priority" text,
	"buyer_contact" text,
	"is_local_trade" integer DEFAULT 0,
	"created_at" timestamp,
	"updated_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "security_audit_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"action" text NOT NULL,
	"user_id" text,
	"target" text,
	"ip_address" text,
	"metadata" text,
	"timestamp" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "security_backups" (
	"id" text PRIMARY KEY NOT NULL,
	"backup_type" text NOT NULL,
	"backup_status" text DEFAULT 'PENDING' NOT NULL,
	"created_by" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"storage_location" text NOT NULL,
	"checksum" text NOT NULL,
	"size" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "security_events" (
	"id" text PRIMARY KEY NOT NULL,
	"event_type" text NOT NULL,
	"provider" text,
	"user_id" text,
	"severity" text NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "security_incidents" (
	"id" text PRIMARY KEY NOT NULL,
	"event_id" text,
	"severity" text NOT NULL,
	"category" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"status" text DEFAULT 'OPEN' NOT NULL,
	"assigned_to" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"resolved_at" timestamp,
	"resolution_note" text
);
--> statement-breakpoint
CREATE TABLE "sent_box" (
	"id" text PRIMARY KEY NOT NULL,
	"deal_id" text NOT NULL,
	"task_id" text,
	"message_id" text,
	"recipient" text NOT NULL,
	"subject" text NOT NULL,
	"body" text NOT NULL,
	"send_status" text DEFAULT 'DRAFT' NOT NULL,
	"delivery_status" text DEFAULT 'PENDING' NOT NULL,
	"provider_event" text,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"id" text PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"value" text NOT NULL,
	"description" text,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "settings_key_unique" UNIQUE("key")
);
--> statement-breakpoint
CREATE TABLE "shipping_tracking" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text,
	"deal_id" text,
	"carrier" text NOT NULL,
	"tracking_number" text NOT NULL,
	"status" text DEFAULT 'PENDING',
	"last_update" text,
	"estimated_delivery" timestamp,
	"current_lat" numeric,
	"current_lng" numeric,
	"history" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"plan_id" text NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"amount" numeric(15, 2) NOT NULL,
	"currency" text DEFAULT 'USD',
	"start_date" timestamp DEFAULT now() NOT NULL,
	"end_date" timestamp,
	"transaction_id" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "suppliers" (
	"id" text PRIMARY KEY NOT NULL,
	"company_name" text NOT NULL,
	"email" text,
	"country" text,
	"description" text,
	"match_count" integer DEFAULT 0,
	"contact_email" text,
	"is_verified" boolean DEFAULT false,
	"verification_status" text DEFAULT 'PENDING',
	"source" text DEFAULT 'ADMIN_ENTRY',
	"created_by" text DEFAULT 'admin_id',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "suppliers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "system_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"message" text NOT NULL,
	"user_id" text,
	"ip_address" text,
	"metadata" text,
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "trade_opportunities" (
	"id" text PRIMARY KEY NOT NULL,
	"company" text NOT NULL,
	"country" text,
	"product" text,
	"demand" text,
	"confidence_score" integer DEFAULT 0,
	"discovery_source" text,
	"verification_status" text DEFAULT 'VERIFIED',
	"moq" text,
	"certifications" text,
	"intelligence_summary" text,
	"hs_code" text,
	"sourcing_channel" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"uid" text NOT NULL,
	"email" text NOT NULL,
	"display_name" text,
	"photo_url" text,
	"phone_number" text,
	"stripe_account_id" text,
	"paypal_email" text,
	"settlement_method" text DEFAULT 'LIVE',
	"total_revenue" numeric DEFAULT '0.00',
	"decoder" text,
	"is_admin" boolean DEFAULT false,
	"role" text DEFAULT 'business_user',
	"company_name" text,
	"business_type" text,
	"country" text,
	"industry" text,
	"product_categories" text,
	"verification_status" text DEFAULT 'PENDING',
	"subscription_plan" text DEFAULT 'STARTER',
	"subscription_status" text DEFAULT 'ACTIVE',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_uid_unique" UNIQUE("uid")
);
--> statement-breakpoint
CREATE TABLE "wallet_audits" (
	"id" text PRIMARY KEY NOT NULL,
	"wallet_id" text NOT NULL,
	"check_date" timestamp DEFAULT now() NOT NULL,
	"ledger_balance" text NOT NULL,
	"calculated_balance" text NOT NULL,
	"discrepancy" text NOT NULL,
	"status" text NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "wallet_transactions" (
	"id" text PRIMARY KEY NOT NULL,
	"wallet_id" text NOT NULL,
	"type" text NOT NULL,
	"amount" text NOT NULL,
	"description" text,
	"status" text DEFAULT 'COMPLETED',
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "wallet" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"balance" text DEFAULT '0.00',
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "withdrawals" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"user_email" text NOT NULL,
	"amount" text NOT NULL,
	"bank_name" text NOT NULL,
	"account_number" text NOT NULL,
	"account_name" text NOT NULL,
	"status" text DEFAULT 'PENDING',
	"timestamp" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"type" text DEFAULT 'BANK_TRANSFER'
);
--> statement-breakpoint
ALTER TABLE "security_incidents" ADD CONSTRAINT "security_incidents_event_id_security_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."security_events"("id") ON DELETE no action ON UPDATE no action;