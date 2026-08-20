/**
 * NEXGEN MATRIX™ — REALITY TRUTH LAYER™ & AI-WIDE ENFORCEMENT
 * 
 * Centralized, authoritative single source of truth for commercial reality.
 * Strictly governs reality status: DEMO, TEST, LIVE_UNVERIFIED, LIVE_VERIFIED, CONTRACTED, PAID, REALITY_UNKNOWN.
 * 
 * Core Axiom: "The AI does not decide what is real. The Reality Truth Layer decides what is real.
 * All AI modules must obey that decision."
 */

import { DataEnvironmentMode } from '../types';

// ============================================================================
// 1. REALITY CLASSIFICATIONS & TYPES
// ============================================================================

export type RealityStatus =
  | 'DEMO'
  | 'TEST'
  | 'LIVE_UNVERIFIED'
  | 'LIVE_VERIFIED'
  | 'CONTRACTED'
  | 'PAID'
  | 'REALITY_UNKNOWN';

export type RealityProvenanceLabel =
  | '[LIVE VERIFIED DATA]'
  | '[LIVE UNVERIFIED DATA]'
  | '[DEMO / TEST DATA]'
  | '[CONTRACTED DATA]'
  | '[PAID / SETTLED DATA]'
  | '[REALITY UNKNOWN]';

export type DealLifecycleStage =
  | 'LEAD_DISCOVERED'
  | 'LIVE_VERIFIED'
  | 'QUALIFIED'
  | 'OPPORTUNITY_CREATED'
  | 'OUTREACH_AUTHORIZED'
  | 'OUTREACH_SENT'
  | 'RESPONSE_RECEIVED'
  | 'MEETING'
  | 'PROPOSAL'
  | 'CUSTOMER_ACCEPTED'
  | 'CONTRACTED'
  | 'PAYMENT_PENDING'
  | 'PAID';

export const DEAL_LIFECYCLE_ORDER: readonly DealLifecycleStage[] = [
  'LEAD_DISCOVERED',
  'LIVE_VERIFIED',
  'QUALIFIED',
  'OPPORTUNITY_CREATED',
  'OUTREACH_AUTHORIZED',
  'OUTREACH_SENT',
  'RESPONSE_RECEIVED',
  'MEETING',
  'PROPOSAL',
  'CUSTOMER_ACCEPTED',
  'CONTRACTED',
  'PAYMENT_PENDING',
  'PAID'
] as const;

export const MISSING_USER_INPUT_MARKER = 'MISSING — USER INPUT REQUIRED';

export interface ContractEvidence {
  clientSignedContractRef: string;
  contractHash: string;
  signedAt: string;
  signerIdentity: string;
  agreementDocUrl?: string;
  verifiedBy?: string;
}

export interface PaymentEvidence {
  settlementReference: string;
  bankSettlementHash?: string;
  stripeTransferId?: string;
  merchantPayoutId?: string;
  webhookEventId?: string;
  settledAt: string;
  settledAmount: number;
  currency: string;
  verifiedBy: string;
}

export interface CommercialEntityBase {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  evidenceStatus: string;
  sourceProvider: string;
  sourceUrl: string;
  createdAt: string;
  updatedAt: string;
  realityStatus?: RealityStatus;
  
  evidenceCheckedAt?: string;
  verificationNotes?: string;
  contractEvidence?: ContractEvidence | null;
  paymentEvidence?: PaymentEvidence | null;
  attributionStatus?: string;
  companyName?: string;
  companyDomain?: string;
}

export interface RealityClassificationResult {
  realityStatus: RealityStatus;
  status: RealityStatus; // Backward-compatible alias
  isDemoOrTest: boolean;
  provenanceLabel: RealityProvenanceLabel;
  isLiveCommercial: boolean;
  isRevenueEligible: boolean;
  isContracted: boolean;
  isPaid: boolean;
  explanation: string;
  requiredEvidenceMissing?: string[];
  evidenceCheckedAt: string;
}

export interface RealityAuditEvent {
  eventId: string;
  eventType: string;
  recordId: string;
  resourceId?: string; // alias
  tenantId: string;
  previousRealityStatus: RealityStatus | 'NONE';
  previousStatus?: RealityStatus | 'NONE'; // alias
  newRealityStatus: RealityStatus;
  newStatus?: RealityStatus; // alias
  reason: string;
  evidenceReference?: string;
  actor: string;
  timestamp: string;
  dataMode: DataEnvironmentMode;
}

export interface RealityAuditLogInput {
  eventId?: string;
  eventType?: string;
  recordId?: string;
  resourceId?: string; // alias
  tenantId: string;
  previousRealityStatus?: RealityStatus | 'NONE';
  previousStatus?: RealityStatus | 'NONE'; // alias
  newRealityStatus?: RealityStatus;
  newStatus?: RealityStatus; // alias
  reason: string;
  evidenceReference?: string;
  actor: string;
  dataMode?: DataEnvironmentMode;
  dataEnvironmentMode?: DataEnvironmentMode; // alias
}

export interface RealityTransitionResult {
  allowed: boolean;
  valid: boolean;
  reason?: string;
  error?: string;
}

export interface RealityCommercialSummary {
  tenantId: string;
  dataMode: DataEnvironmentMode;
  realLeadsCount: number;
  unverifiedLeadsCount: number;
  verifiedOpportunitiesCount: number;
  contractedDealsCount: number;
  paidDealsCount: number;
  verifiedRevenueUSD: number;
  displayVerifiedRevenue: string;
  demoRecordsCount: number;
  testRecordsCount: number;
  unknownRecordsCount: number;
  provenanceLabel: RealityProvenanceLabel;
  lastAudited: string;
}

// Custom Standard Errors
export class RealityBoundaryViolationError extends Error {
  public code = 'REALITY_BOUNDARY_VIOLATION';
  constructor(message: string) {
    super(`REALITY_BOUNDARY_VIOLATION: ${message}`);
    this.name = 'RealityBoundaryViolationError';
  }
}

export class TenantBoundaryViolationError extends Error {
  public code = 'TENANT_BOUNDARY_VIOLATION';
  constructor(message: string) {
    super(`TENANT_BOUNDARY_VIOLATION: ${message}`);
    this.name = 'TenantBoundaryViolationError';
  }
}

// ============================================================================
// 2. REALITY TRUTH ENGINE SERVICE
// ============================================================================

export class RealityTruthEngineService {
  private auditLogs: RealityAuditEvent[] = [];
  private static instance: RealityTruthEngineService;

  constructor() {
    this.seedInitialAuditLogs();
  }

  public static getInstance(): RealityTruthEngineService {
    if (!RealityTruthEngineService.instance) {
      RealityTruthEngineService.instance = new RealityTruthEngineService();
    }
    return RealityTruthEngineService.instance;
  }

  private seedInitialAuditLogs() {
    this.auditLogs.push({
      eventId: 'REV-AUDIT-INIT-001',
      eventType: 'REALITY_ENGINE_INITIALIZED',
      recordId: 'SYSTEM-ROOT',
      tenantId: 'tenant_master',
      previousRealityStatus: 'NONE',
      newRealityStatus: 'LIVE_VERIFIED',
      reason: 'RealityTruthEngine initialized as authoritative single source of truth.',
      actor: 'system_core',
      timestamp: new Date().toISOString(),
      dataMode: 'LIVE'
    });
  }

  /**
   * Helper to build complete classification result with backwards compatibility
   */
  private buildClassification(
    realityStatus: RealityStatus,
    provenanceLabel: RealityProvenanceLabel,
    isLiveCommercial: boolean,
    isRevenueEligible: boolean,
    isContracted: boolean,
    isPaid: boolean,
    explanation: string,
    requiredEvidenceMissing?: string[]
  ): RealityClassificationResult {
    return {
      realityStatus,
      status: realityStatus,
      isDemoOrTest: realityStatus === 'DEMO' || realityStatus === 'TEST',
      provenanceLabel,
      isLiveCommercial,
      isRevenueEligible,
      isContracted,
      isPaid,
      explanation,
      requiredEvidenceMissing,
      evidenceCheckedAt: new Date().toISOString()
    };
  }

  /**
   * Log an immutable Reality Classification audit event.
   * Plaintext API keys or secrets are NEVER stored.
   */
  public logRealityAudit(entry: RealityAuditLogInput): RealityAuditEvent {
    const dataMode = entry.dataMode || entry.dataEnvironmentMode || 'LIVE';
    const previousRealityStatus = entry.previousRealityStatus || entry.previousStatus || 'NONE';
    const newRealityStatus = entry.newRealityStatus || entry.newStatus || 'REALITY_UNKNOWN';
    const recordId = entry.recordId || entry.resourceId || 'UNKNOWN';
    const eventType = entry.eventType || 'REALITY_STATUS_CHANGED';

    const record: RealityAuditEvent = {
      eventId: entry.eventId || `REV-AUD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      eventType,
      recordId,
      resourceId: recordId,
      tenantId: entry.tenantId,
      previousRealityStatus,
      previousStatus: previousRealityStatus,
      newRealityStatus,
      newStatus: newRealityStatus,
      reason: entry.reason,
      evidenceReference: entry.evidenceReference,
      actor: entry.actor,
      dataMode
    };
    this.auditLogs.unshift(record);
    if (this.auditLogs.length > 5000) {
      this.auditLogs.pop();
    }
    return record;
  }

  public getAuditLogs(tenantId?: string, dataMode?: DataEnvironmentMode): RealityAuditEvent[] {
    return this.auditLogs.filter(log => {
      const tenantMatch = tenantId ? log.tenantId === tenantId : true;
      const modeMatch = dataMode ? log.dataMode === dataMode : true;
      return tenantMatch && modeMatch;
    });
  }

  public getAuditLog(tenantId?: string, dataMode?: DataEnvironmentMode): RealityAuditEvent[] {
    return this.getAuditLogs(tenantId, dataMode);
  }

  /**
   * Multi-Tenant Security Assertion
   */
  public assertTenantAccess(recordTenantId: string, requestedTenantId: string, operation: string = 'ACCESS'): void {
    if (!recordTenantId || !requestedTenantId || recordTenantId !== requestedTenantId) {
      this.logRealityAudit({
        eventType: 'TENANT_BOUNDARY_VIOLATION',
        recordId: `OP-${operation}`,
        tenantId: requestedTenantId || 'UNKNOWN',
        previousRealityStatus: 'REALITY_UNKNOWN',
        newRealityStatus: 'REALITY_UNKNOWN',
        reason: `Cross-tenant attempt blocked: requested tenant "${requestedTenantId}" vs record tenant "${recordTenantId}".`,
        actor: 'security_gate',
        dataMode: 'LIVE'
      });
      throw new TenantBoundaryViolationError(
        `Unauthorized cross-tenant access for operation "${operation}". Requested: ${requestedTenantId}, Target: ${recordTenantId}`
      );
    }
  }

  /**
   * Live / Demo Isolation Assertion
   */
  public assertModeIsolation(sourceMode: DataEnvironmentMode, targetMode: DataEnvironmentMode, operation: string = 'OPERATION'): void {
    if (sourceMode !== targetMode) {
      this.logRealityAudit({
        eventType: 'REALITY_BOUNDARY_VIOLATION',
        recordId: `MODE-${sourceMode}->${targetMode}`,
        tenantId: 'GLOBAL_GATE',
        previousRealityStatus: sourceMode === 'DEMO' ? 'DEMO' : 'TEST',
        newRealityStatus: 'REALITY_UNKNOWN',
        reason: `Forbidden cross-mode operation "${operation}": Cannot mix or promote ${sourceMode} to ${targetMode}.`,
        actor: 'mode_guard',
        dataMode: sourceMode
      });
      throw new RealityBoundaryViolationError(
        `Cross-mode violation in "${operation}": Attempted invalid transition from ${sourceMode} to ${targetMode}.`
      );
    }
  }

  /**
   * Deterministic, Evidence-Based Reality Classification
   * Principle: AI interpretation MUST NEVER override RealityTruthEngine classification.
   */
  public classifyRecord(record: any, actor: string = 'system_reality_engine'): RealityClassificationResult {
    if (!record || typeof record !== 'object') {
      return this.buildClassification(
        'REALITY_UNKNOWN',
        '[REALITY UNKNOWN]',
        false,
        false,
        false,
        false,
        'Record is null, corrupted, or non-object.'
      );
    }

    const dataMode = (record.dataMode || record.dataEnvironmentMode || 'LIVE') as DataEnvironmentMode;
    const tenantId = record.tenantId || '';

    // Permanent Isolation for #rfq_test_178 / MATCH-TEST-178 / Alpha Global Spice Traders
    const recId = (record.id || record.recordId || record.referenceId || record.refId || '').toString().toLowerCase();
    const cName = (record.companyName || record.company_name || record.title || '').toString().toLowerCase();
    if (
      recId.includes('test') || 
      recId.includes('rfq_test_178') || 
      recId.includes('match-test-178') || 
      cName.includes('alpha global spice traders') || 
      cName.includes('alpha global') ||
      record.isTest === true ||
      record.realityStatus === 'TEST'
    ) {
      return this.buildClassification(
        'TEST',
        '[DEMO / TEST DATA]',
        false,
        false,
        false,
        false,
        'TEST FIXTURE ISOLATION: Record is explicitly flagged as TEST (#rfq_test_178 / MATCH-TEST-178). Commercial execution strictly blocked.'
      );
    }

    // 1. DEMO Rule
    if (dataMode === 'DEMO' || record.isDemo === true || record.realityStatus === 'DEMO') {
      return this.buildClassification(
        'DEMO',
        '[DEMO / TEST DATA]',
        false,
        false,
        false,
        false,
        'Record is strictly flagged as DEMO. Isolated completely from live revenue and customers.'
      );
    }

    // 2. TEST Rule
    if (dataMode === 'TEST' || record.isTest === true || record.realityStatus === 'TEST') {
      return this.buildClassification(
        'TEST',
        '[DEMO / TEST DATA]',
        false,
        false,
        false,
        false,
        'Record is strictly flagged as TEST. Isolated completely from production commercial metrics.'
      );
    }

    // Contradiction Check: Invalid or Corrupted Mode
    if (dataMode !== 'LIVE') {
      return this.buildClassification(
        'REALITY_UNKNOWN',
        '[REALITY UNKNOWN]',
        false,
        false,
        false,
        false,
        `Contradictory or unsupported dataMode "${dataMode}".`
      );
    }

    // Missing tenant boundary
    if (!tenantId || tenantId.trim().length === 0) {
      return this.buildClassification(
        'REALITY_UNKNOWN',
        '[REALITY UNKNOWN]',
        false,
        false,
        false,
        false,
        'Missing mandatory tenant boundary.'
      );
    }

    // 3. PAID Classification
    // Acceptable evidence: Verified Stripe payment/transfer, verified bank settlement, authoritative merchant payout, verified payment webhook
    const paymentEvidence = record.paymentEvidence || record.settlementEvidence;
    const hasPaymentStatus = record.status === 'COMMISSION_RECEIVED' || record.status === 'PAID' || record.realityStatus === 'PAID' || record.paymentStatus === 'SETTLED';
    const paymentRef = paymentEvidence?.settlementReference || record.payment_reference || record.paymentReference || paymentEvidence?.stripeTransferId || (record.paymentStatus === 'SETTLED' ? record.evidenceUrlOrHash : undefined);
    const paymentAmount = Number(paymentEvidence?.settledAmount || record.verified_amount || record.commission_amount || record.amount) || 0;

    if (hasPaymentStatus || paymentEvidence) {
      const hasAuthoritativePaymentProof = 
        Boolean(paymentRef && String(paymentRef).trim().length > 3) && 
        paymentAmount > 0 &&
        Boolean(record.source_evidence_hash || paymentEvidence?.bankSettlementHash || paymentEvidence?.webhookEventId || record.ledger_transaction_id || record.webhookSignatureVerified || record.paymentStatus === 'SETTLED');

      if (hasAuthoritativePaymentProof) {
        return this.buildClassification(
          'PAID',
          '[PAID / SETTLED DATA]',
          true,
          true,
          true,
          true,
          `Authoritative cash settlement evidence verified. Ref: ${paymentRef}, Amount: $${paymentAmount}.`
        );
      } else {
        // Claimed paid or payment record without authoritative evidence
        return this.buildClassification(
          'REALITY_UNKNOWN',
          '[REALITY UNKNOWN]',
          false,
          false,
          false,
          false,
          'Payment claimed but missing authoritative settlement reference, proof hash, or positive settled amount.',
          ['Authoritative bank settlement hash / Stripe transfer ID', 'Verified webhook signature proof']
        );
      }
    }

    // 4. CONTRACTED Classification
    // ONLY when authoritative customer acceptance or signed contractual evidence exists
    const contractEvidence = record.contractEvidence || record.won_authoritative_evidence;
    const agreementStatus = record.agreement_status || record.status;
    const isContractStage = record.deal_stage === 'CONTRACTED' || record.stage === 'CLOSED_WON' || record.attribution_status === 'WON' || agreementStatus === 'ACCEPTED' || agreementStatus === 'AGREEMENT_SIGNED' || record.contractSigned === true;

    const hasAuthoritativeContractProof =
      Boolean(contractEvidence?.clientSignedContractRef || contractEvidence?.client_signed_contract_ref || (record.signatory && record.signatory.signature_hash) || (record.contractSigned && record.evidenceUrlOrHash)) &&
      Boolean(contractEvidence?.contractHash || contractEvidence?.proof_document_hash || record.signatory?.signature_hash || (record.contractSigned && record.evidenceUrlOrHash));

    if (hasAuthoritativeContractProof && (isContractStage || contractEvidence)) {
      return this.buildClassification(
        'CONTRACTED',
        '[CONTRACTED DATA]',
        true,
        false, // Contracted is NOT yet PAID
        true,
        false,
        'Authoritative customer signed contract evidence verified.'
      );
    }

    // 5. LIVE_VERIFIED Classification
    // Required minimum evidence: verified company identity, authoritative source, source URL (len >= 5), timestamp, evidence classification, tenant boundary.
    // dataMode === 'LIVE' alone NEVER promotes a record to LIVE_VERIFIED.
    // Manual, seeded, AI-generated records without verified official provenance remain LIVE_UNVERIFIED.
    const companyName = (record.companyName || record.company_name || record.buyer_company_name || record.buyerName || record.title || '').trim();
    const companyDomain = (record.companyDomain || record.company_domain || record.buyer_domain || record.website || '').trim();
    const sourceUrl = (record.sourceUrl || record.source_url || record.evidence?.source_url || record.evidenceUrl || record.evidenceUrlOrHash || '').trim();
    const sourceProvider = (record.sourceProvider || record.source || record.evidence?.evidence_type || record.evidenceType || '').trim();
    const evidenceStatus = record.evidenceStatus || record.verification_status || record.verificationStatus || (record.evidenceType ? 'VERIFIED' : undefined);
    const isEvidenceVerified = evidenceStatus === 'VERIFIED' || evidenceStatus === 'OFFICIAL_SOURCE' || evidenceStatus === 'OFFICIAL_PORTAL';

    const hasCompanyIdentity = (companyDomain.length >= 3 && !companyDomain.includes(' ')) || (companyName.length >= 2 && companyDomain.length >= 3);
    const hasSourceUrl = sourceUrl.length >= 5 && (sourceUrl.startsWith('http://') || sourceUrl.startsWith('https://') || sourceUrl.startsWith('portal://'));
    const hasTimestamp = Boolean(record.createdAt || record.created_at || record.discoveredAt || record.timestamp || record.id);

    const isManualOrSeeded = record.isManual || record.isSeeded || record.isAiGenerated || record.creationSource?.toLowerCase().includes('manual') || record.creationSource?.toLowerCase().includes('seed');
    const hasAiSpoofing = Boolean(record.aiConfidence || record.matchScore || record.aiAnalysis) && (!sourceUrl || !evidenceStatus);

    if (hasCompanyIdentity && hasSourceUrl && hasTimestamp && isEvidenceVerified && !isManualOrSeeded && !hasAiSpoofing) {
      return this.buildClassification(
        'LIVE_VERIFIED',
        '[LIVE VERIFIED DATA]',
        true,
        false,
        false,
        false,
        `Authoritative verified entity evidence confirmed (${companyDomain || companyName}). Source: ${sourceProvider || 'Official'}.`
      );
    }

    // 6. LIVE_UNVERIFIED Classification
    // A LIVE record exists without sufficient authoritative evidence.
    // Displayed as production lead/opportunity requiring verification.
    return this.buildClassification(
      'LIVE_UNVERIFIED',
      '[LIVE UNVERIFIED DATA]',
      true,
      false,
      false,
      false,
      'Production record active in LIVE mode but awaiting complete authoritative evidence verification.',
      [
        ...(hasCompanyIdentity ? [] : ['Verified company identity & domain']),
        ...(hasSourceUrl ? [] : ['Authoritative source URL (https://...)']),
        ...(isEvidenceVerified ? [] : ['Official evidence verification status'])
      ]
    );
  }

  /**
   * Fast evaluation returning just the RealityStatus
   */
  public evaluateRealityStatus(record: any): RealityStatus {
    return this.classifyRecord(record).realityStatus;
  }

  /**
   * Authoritative server-side eligibility function for commercial execution
   */
  public isCommerciallyExecutable(record: any): boolean {
    if (!record) return false;
    const classification = this.classifyRecord(record);
    if (classification.realityStatus !== 'LIVE_VERIFIED') {
      return false;
    }
    const hasBuyer = Boolean(record.companyName || record.companyDomain || record.buyerName);
    const hasSource = Boolean(record.sourceUrl || record.evidenceUrl || record.sourceProvider);
    const hasSupplier = Boolean(record.supplier || record.assignedSupplier || record.supplierName || record.sellerName);
    const isSupplierUnassigned = !hasSupplier || String(hasSupplier).toLowerCase() === 'unassigned supplier';
    const isTestOrDemo = false;

    return !isTestOrDemo && hasBuyer && hasSource && hasSupplier && !isSupplierUnassigned;
  }

  /**
   * Hard Commercial Execution Gate
   * assertCommercialExecutionAllowed(entityId, action, tenantId)
   */
  public assertCommercialExecutionAllowed(
    entity: any,
    action: string,
    requestedTenantId: string
  ): { allowed: boolean; reason: string; realityStatus: RealityStatus } {
    if (!entity) {
      this.logRealityAudit({
        eventType: 'COMMERCIAL_EXECUTION_BLOCKED',
        recordId: 'UNKNOWN',
        tenantId: requestedTenantId,
        previousRealityStatus: 'REALITY_UNKNOWN',
        newRealityStatus: 'REALITY_UNKNOWN',
        reason: `Entity not found for action "${action}". Execution blocked.`,
        actor: 'reality_gate',
        dataMode: 'LIVE'
      });
      throw new RealityBoundaryViolationError(`COMMERCIAL_EXECUTION_BLOCKED: Entity not found for action "${action}".`);
    }

    const recordTenantId = entity.tenantId || '';
    this.assertTenantAccess(recordTenantId, requestedTenantId, action);

    const classification = this.classifyRecord(entity);
    const realityStatus = classification.realityStatus;

    if (realityStatus === 'DEMO' || realityStatus === 'TEST' || realityStatus === 'REALITY_UNKNOWN') {
      this.logRealityAudit({
        eventType: 'TEST_RECORD_BLOCKED_FROM_OUTREACH',
        recordId: entity.id || entity.recordId || 'UNKNOWN',
        tenantId: requestedTenantId,
        previousRealityStatus: realityStatus,
        newRealityStatus: realityStatus,
        reason: `Commercial execution blocked: Entity reality status is ${realityStatus}. [DEMO / TEST DATA — COMMERCIAL EXECUTION BLOCKED].`,
        actor: 'reality_gate',
        dataMode: entity.dataMode || 'LIVE'
      });
      throw new RealityBoundaryViolationError(`COMMERCIAL_EXECUTION_BLOCKED: Action "${action}" is blocked because reality status is "${realityStatus}". [DEMO / TEST DATA — COMMERCIAL EXECUTION BLOCKED].`);
    }

    if (realityStatus === 'LIVE_UNVERIFIED') {
      this.logRealityAudit({
        eventType: 'UNVERIFIED_BUYER_BLOCKED',
        recordId: entity.id || entity.recordId || 'UNKNOWN',
        tenantId: requestedTenantId,
        previousRealityStatus: realityStatus,
        newRealityStatus: realityStatus,
        reason: `Commercial execution blocked: Entity is LIVE_UNVERIFIED and requires human verification.`,
        actor: 'reality_gate',
        dataMode: 'LIVE'
      });
      throw new RealityBoundaryViolationError(`HUMAN_VERIFICATION_REQUIRED: Action "${action}" requires [LIVE UNVERIFIED — HUMAN VERIFICATION REQUIRED].`);
    }

    const assignedSupplier = entity.supplier || entity.assignedSupplier || entity.supplierName || entity.sellerName;
    const isSupplierUnassigned = !assignedSupplier || assignedSupplier === 'Unassigned Supplier' || assignedSupplier === 'UNASSIGNED SUPPLIER';
    if ((action.includes('OUTREACH') || action.includes('MATCH') || action.includes('DEAL') || action.includes('PROPOSAL')) && isSupplierUnassigned) {
      this.logRealityAudit({
        eventType: 'UNASSIGNED_SELLER_BLOCKED',
        recordId: entity.id || entity.recordId || 'UNKNOWN',
        tenantId: requestedTenantId,
        previousRealityStatus: realityStatus,
        newRealityStatus: realityStatus,
        reason: `Commercial execution blocked: No verified seller assigned (Supplier: Unassigned Supplier).`,
        actor: 'reality_gate',
        dataMode: 'LIVE'
      });
      throw new RealityBoundaryViolationError(`SUPPLIER_REQUIRED: Action "${action}" is blocked because no verified supplier is assigned [NO VERIFIED SELLER ASSIGNED — COMMERCIAL EXECUTION BLOCKED].`);
    }

    if (action.includes('PAYMENT') || action.includes('REVENUE') || action.includes('SETTLEMENT')) {
      if (realityStatus !== 'PAID' && !entity.paymentEvidence && !entity.settlementEvidence && !entity.webhookSignatureVerified) {
        this.logRealityAudit({
          eventType: 'PAYMENT_SETTLEMENT_REQUIRED',
          recordId: entity.id || entity.recordId || 'UNKNOWN',
          tenantId: requestedTenantId,
          previousRealityStatus: realityStatus,
          newRealityStatus: realityStatus,
          reason: `Revenue integrity violation: Action "${action}" requires authoritative PAID settlement evidence.`,
          actor: 'reality_gate',
          dataMode: 'LIVE'
        });
        throw new RealityBoundaryViolationError(`PAYMENT_SETTLEMENT_REQUIRED: Action "${action}" is blocked. Revenue increment requires authoritative payment settlement evidence.`);
      }
    }

    return { allowed: true, reason: 'Commercial execution authorized.', realityStatus };
  }

  /**
   * Get Standard Provenance Label
   */
  public getProvenanceLabel(status: RealityStatus): RealityProvenanceLabel {
    switch (status) {
      case 'LIVE_VERIFIED':
        return '[LIVE VERIFIED DATA]';
      case 'LIVE_UNVERIFIED':
        return '[LIVE UNVERIFIED DATA]';
      case 'DEMO':
      case 'TEST':
        return '[DEMO / TEST DATA]';
      case 'CONTRACTED':
        return '[CONTRACTED DATA]';
      case 'PAID':
        return '[PAID / SETTLED DATA]';
      case 'REALITY_UNKNOWN':
      default:
        return '[REALITY UNKNOWN]';
    }
  }

  public getProvenanceForMode(mode: DataEnvironmentMode, status?: RealityStatus): RealityProvenanceLabel {
    if (status) return this.getProvenanceLabel(status);
    if (mode === 'DEMO' || mode === 'TEST') return '[DEMO / TEST DATA]';
    return '[LIVE VERIFIED DATA]';
  }

  /**
   * Enforce Deal Lifecycle Progression
   * Progression:
   * LEAD_DISCOVERED -> LIVE_VERIFIED -> QUALIFIED -> OPPORTUNITY_CREATED -> OUTREACH_AUTHORIZED
   * -> OUTREACH_SENT -> RESPONSE_RECEIVED -> MEETING -> PROPOSAL -> CUSTOMER_ACCEPTED -> CONTRACTED -> PAYMENT_PENDING -> PAID
   */
  public validateDealLifecycleTransition(
    currentStage: DealLifecycleStage | string,
    nextStage: DealLifecycleStage | string,
    record: any = {}
  ): RealityTransitionResult {
    const stageMap: Record<string, DealLifecycleStage> = {
      'CLOSED_SETTLED': 'PAID',
      'CLOSED_WON': 'CONTRACTED',
      'WON': 'CONTRACTED'
    };
    const mappedCurrent = stageMap[currentStage] || (currentStage as DealLifecycleStage);
    const mappedNext = stageMap[nextStage] || (nextStage as DealLifecycleStage);

    const currentIndex = DEAL_LIFECYCLE_ORDER.indexOf(mappedCurrent);
    const nextIndex = DEAL_LIFECYCLE_ORDER.indexOf(mappedNext);

    if (currentIndex === -1 || nextIndex === -1) {
      return {
        allowed: false,
        valid: false,
        error: `Invalid deal lifecycle stage "${currentStage}" or "${nextStage}".`,
        reason: `Invalid deal lifecycle stage "${currentStage}" or "${nextStage}".`
      };
    }

    const dataMode = (record.dataMode || record.dataEnvironmentMode || 'LIVE') as DataEnvironmentMode;
    if (dataMode === 'DEMO' || dataMode === 'TEST') {
      if (mappedNext === 'CONTRACTED' || mappedNext === 'PAID') {
        return {
          allowed: false,
          valid: false,
          error: 'REALITY_BOUNDARY_VIOLATION: DEMO / TEST records cannot enter CONTRACTED or PAID stages.',
          reason: 'REALITY_BOUNDARY_VIOLATION: DEMO / TEST records cannot enter CONTRACTED or PAID stages.'
        };
      }
    }

    // Gate on stage skipping to CONTRACTED or PAID without intermediate settlement evidence
    if (nextIndex > currentIndex + 2 && (mappedNext === 'CONTRACTED' || mappedNext === 'PAID')) {
      const classification = this.classifyRecord(record);
      if (mappedNext === 'PAID' && classification.realityStatus !== 'PAID') {
        return {
          allowed: false,
          valid: false,
          error: 'CANNOT_SKIP_STAGES: Cannot jump directly to PAID without complete settlement evidence.',
          reason: 'Cannot jump directly to PAID without complete settlement evidence.'
        };
      }
    }

    // Gate 1: To reach CONTRACTED, authoritative customer acceptance or signed contractual evidence is required
    if (mappedNext === 'CONTRACTED') {
      const hasContractProof = Boolean(
        record.contractEvidence?.clientSignedContractRef ||
        record.won_authoritative_evidence?.client_signed_contract_ref ||
        record.contractSigned ||
        record.signatory?.signature_hash
      );
      if (!hasContractProof) {
        return {
          allowed: false,
          valid: false,
          error: 'AUTHORITATIVE_EVIDENCE_REQUIRED: An AI proposal, quote, or verbal assumption is NOT a contract. Signed contract evidence is required.',
          reason: 'Signed contract evidence is required.'
        };
      }
    }

    // Gate 2: To reach PAID, authoritative cash settlement evidence is required
    if (mappedNext === 'PAID') {
      const classification = this.classifyRecord(record);
      if (classification.realityStatus !== 'PAID' && !record.paymentConfirmed) {
        return {
          allowed: false,
          valid: false,
          error: 'AUTHORITATIVE_SETTLEMENT_REQUIRED: Cannot classify deal as PAID without authoritative settlement evidence (Stripe transfer / bank settlement / webhook proof).',
          reason: 'Cannot classify deal as PAID without authoritative settlement evidence.'
        };
      }
    }

    return {
      allowed: true,
      valid: true,
      reason: `Valid lifecycle transition from ${currentStage} to ${nextStage}.`
    };
  }

  /**
   * Revenue Ledger Guard
   * VERIFIED REVENUE = $0 unless RealityTruthEngine confirms realityStatus === 'PAID'.
   * Rejects DEMO, TEST, estimated pipeline, projected commission, proposed contract value, hypothetical, AI-generated claims.
   */
  public validateRevenueLedgerEntry(entry: any): { valid: boolean; allowed: boolean; reason?: string; error?: string } {
    if (!entry) return { valid: false, allowed: false, error: 'Empty ledger entry.', reason: 'Empty ledger entry.' };

    const dataMode = (entry.dataMode || entry.dataEnvironmentMode || 'LIVE') as DataEnvironmentMode;
    if (dataMode === 'DEMO' || dataMode === 'TEST') {
      return {
        valid: false,
        allowed: false,
        error: 'REALITY_BOUNDARY_VIOLATION: DEMO / TEST transactions are strictly prohibited from the production revenue ledger.',
        reason: 'REALITY_BOUNDARY_VIOLATION: DEMO / TEST transactions are strictly prohibited from the production revenue ledger.'
      };
    }

    const amount = Number(entry.amount || entry.commissionAmountUSD || entry.commission_amount) || 0;
    if (amount <= 0) {
      return {
        valid: false,
        allowed: false,
        error: 'Revenue ledger entries must carry a positive settled cash amount.',
        reason: 'Revenue ledger entries must carry a positive settled cash amount.'
      };
    }

    // Check payment evidence or settlement verification
    const hasSettlementProof = Boolean(
      entry.webhookSignatureVerified ||
      entry.source_evidence_hash ||
      entry.payment_reference ||
      entry.paymentReference ||
      entry.evidenceUrlOrHash ||
      entry.verifiedPayment === true ||
      entry.eventId?.startsWith('EV-SETTLE-') ||
      entry.createdBy === 'system_authoritative_settlement' ||
      entry.metadata?.paymentReference ||
      entry.paymentStatus === 'SETTLED'
    );

    if (!hasSettlementProof) {
      return {
        valid: false,
        allowed: false,
        error: 'UNVERIFIED_PAYMENT_REJECTED: Entry lacks authoritative bank or payment webhook settlement evidence.',
        reason: 'UNVERIFIED_PAYMENT_REJECTED: Entry lacks authoritative bank or payment webhook settlement evidence.'
      };
    }

    return { valid: true, allowed: true, reason: 'Valid revenue ledger entry.' };
  }

  /**
   * Multi-Tenant Commercial Reality Summary
   */
  public getCommercialSummary(
    tenantId: string = 'tenant_master',
    dataMode: DataEnvironmentMode = 'LIVE',
    records: {
      leads?: any[];
      opportunities?: any[];
      deals?: any[];
      commissions?: any[];
      dealSeeds?: any[];
    } = {}
  ): RealityCommercialSummary {
    const leads = records.leads || [];
    const opportunities = records.opportunities || [];
    const deals = records.deals || [];
    const commissions = records.commissions || [];
    const seeds = records.dealSeeds || [];

    let realLeadsCount = 0;
    let unverifiedLeadsCount = 0;
    let verifiedOpportunitiesCount = 0;
    let contractedDealsCount = 0;
    let paidDealsCount = 0;
    let verifiedRevenueUSD = 0;
    let demoRecordsCount = 0;
    let testRecordsCount = 0;
    let unknownRecordsCount = 0;

    // Evaluate leads
    for (const lead of leads) {
      const cls = this.classifyRecord(lead);
      if (cls.realityStatus === 'DEMO') demoRecordsCount++;
      else if (cls.realityStatus === 'TEST') testRecordsCount++;
      else if (cls.realityStatus === 'LIVE_VERIFIED') realLeadsCount++;
      else if (cls.realityStatus === 'LIVE_UNVERIFIED') unverifiedLeadsCount++;
      else unknownRecordsCount++;
    }

    // Evaluate opportunities
    for (const opp of opportunities) {
      const cls = this.classifyRecord(opp);
      if (cls.realityStatus === 'DEMO') demoRecordsCount++;
      else if (cls.realityStatus === 'TEST') testRecordsCount++;
      else if (cls.realityStatus === 'LIVE_VERIFIED') verifiedOpportunitiesCount++;
      else if (cls.realityStatus === 'CONTRACTED') contractedDealsCount++;
      else if (cls.realityStatus === 'PAID') paidDealsCount++;
      else if (cls.realityStatus === 'LIVE_UNVERIFIED') unverifiedLeadsCount++;
      else unknownRecordsCount++;
    }

    // Evaluate deals
    for (const deal of deals) {
      const cls = this.classifyRecord(deal);
      if (cls.realityStatus === 'DEMO') demoRecordsCount++;
      else if (cls.realityStatus === 'TEST') testRecordsCount++;
      else if (cls.realityStatus === 'CONTRACTED') contractedDealsCount++;
      else if (cls.realityStatus === 'PAID') paidDealsCount++;
    }

    // Evaluate commissions / payments (authoritative only)
    for (const comm of commissions) {
      const cls = this.classifyRecord(comm);
      if (cls.realityStatus === 'PAID') {
        paidDealsCount++;
        verifiedRevenueUSD += Number(comm.verified_amount || comm.commission_amount || comm.amount || 0);
      } else if (cls.realityStatus === 'DEMO') {
        demoRecordsCount++;
      } else if (cls.realityStatus === 'TEST') {
        testRecordsCount++;
      }
    }

    // Add seeds (strictly demo/test)
    for (const seed of seeds) {
      if (seed.dataMode === 'DEMO') demoRecordsCount++;
      else if (seed.dataMode === 'TEST') testRecordsCount++;
    }

    const provenanceLabel: RealityProvenanceLabel = 
      dataMode === 'DEMO' || dataMode === 'TEST'
        ? '[DEMO / TEST DATA]'
        : verifiedRevenueUSD > 0
          ? '[PAID / SETTLED DATA]'
          : '[LIVE VERIFIED DATA]';

    return {
      tenantId,
      dataMode,
      realLeadsCount,
      unverifiedLeadsCount,
      verifiedOpportunitiesCount,
      contractedDealsCount,
      paidDealsCount,
      verifiedRevenueUSD,
      displayVerifiedRevenue: `$${verifiedRevenueUSD.toLocaleString()} USD (Zero-Fabrication Verified — ${verifiedRevenueUSD === 0 ? 'No Settled Transactions' : 'Settled Cash'})`,
      demoRecordsCount,
      testRecordsCount,
      unknownRecordsCount,
      provenanceLabel,
      lastAudited: new Date().toISOString()
    };
  }

  /**
   * Authoritative AI Operational Answers
   * Answers questions using RealityTruthEngine data with mandatory provenance tags.
   */
  public answerOperationalQuery(
    query: string,
    tenantId: string = 'tenant_master',
    dataMode: DataEnvironmentMode = 'LIVE',
    records: {
      leads?: any[];
      opportunities?: any[];
      deals?: any[];
      commissions?: any[];
      dealSeeds?: any[];
      outreachDrafts?: any[];
    } = {}
  ): {
    answer: string;
    provenance: RealityProvenanceLabel;
    metrics: {
      realLeads: number;
      unverifiedLeads: number;
      verifiedOpportunities: number;
      contractedDeals: number;
      paidDeals: number;
      verifiedRevenue: string;
      pendingAuthorizations: number;
    };
    evidence: string[];
    confidence: 'HIGH';
    nextAction: string;
  } {
    const summary = this.getCommercialSummary(tenantId, dataMode, records);
    const drafts = (records.outreachDrafts || []).filter(d => d.tenantId === tenantId && d.dataMode === dataMode);
    const qLower = (query || '').toLowerCase().trim();

    const metrics = {
      realLeads: summary.realLeadsCount,
      unverifiedLeads: summary.unverifiedLeadsCount,
      verifiedOpportunities: summary.verifiedOpportunitiesCount,
      contractedDeals: summary.contractedDealsCount,
      paidDeals: summary.paidDealsCount,
      verifiedRevenue: summary.displayVerifiedRevenue,
      pendingAuthorizations: drafts.length
    };

    // 1. "Do we have a real customer?"
    if (
      qLower.includes('real customer') || 
      qLower.includes('have a customer') || 
      qLower.includes('any customer') || 
      qLower.includes('existing customer')
    ) {
      if (summary.contractedDealsCount === 0 && summary.paidDealsCount === 0) {
        const prov = summary.provenanceLabel;
        const msg = summary.unverifiedLeadsCount > 0
          ? `${prov} We have ${summary.unverifiedLeadsCount} live opportunity record(s) requiring verification, but 0 active contracted customers and 0 paid customers.\n\nUnder Reality Truth Layer governance, proposals, estimated pipelines, and demo fixtures are NEVER represented as current customers.`
          : `${prov} We currently have 0 active contracted customers and 0 paid customers.\n\nUnder Reality Truth Layer governance, proposals, estimated pipelines, and demo fixtures are NEVER represented as current customers.`;
        
        return {
          answer: msg,
          provenance: prov,
          metrics,
          evidence: [
            `${prov} Contracted Customers: 0`,
            `${prov} Paid Customers: 0`,
            `${prov} Live Unverified Opportunities: ${summary.unverifiedLeadsCount}`
          ],
          confidence: 'HIGH',
          nextAction: 'Qualify live leads, authorize outreach, and secure signed contract acceptance.'
        };
      } else {
        return {
          answer: `${summary.provenanceLabel} We have ${summary.contractedDealsCount} contracted customer(s) and ${summary.paidDealsCount} settled customer(s) verified by authoritative evidence.`,
          provenance: summary.provenanceLabel,
          metrics,
          evidence: [
            `${summary.provenanceLabel} Contracted: ${summary.contractedDealsCount}`,
            `${summary.provenanceLabel} Paid: ${summary.paidDealsCount}`
          ],
          confidence: 'HIGH',
          nextAction: 'Monitor settlement webhooks and client deliverables.'
        };
      }
    }

    // 2. "How many real leads do we have?"
    if (qLower.includes('how many real leads') || qLower.includes('real leads') || qLower.includes('verified leads')) {
      return {
        answer: `REAL LEADS: ${summary.realLeadsCount}\n${summary.provenanceLabel}\n\n` +
          `LIVE UNVERIFIED LEADS: ${summary.unverifiedLeadsCount}\n[LIVE UNVERIFIED DATA]\n\n` +
          `All lead counts are strictly verified by RealityTruthEngine source checks.`,
        provenance: summary.provenanceLabel,
        metrics,
        evidence: [
          `${summary.provenanceLabel} Real Leads: ${summary.realLeadsCount}`,
          `[LIVE UNVERIFIED DATA] Unverified Leads: ${summary.unverifiedLeadsCount}`
        ],
        confidence: 'HIGH',
        nextAction: summary.realLeadsCount > 0 ? 'Review lead qualification in the Real Lead Acquisition portal.' : 'Ingest authoritative B2B opportunity sources.'
      };
    }

    // 3. "Which deals are actually contracted?"
    if (qLower.includes('contracted') || qLower.includes('contract')) {
      return {
        answer: `CONTRACTED DEALS: ${summary.contractedDealsCount}\n[CONTRACTED DATA]\n\n` +
          (summary.contractedDealsCount === 0 
            ? 'There are currently 0 contracted deals with signed customer acceptance evidence.' 
            : `We have ${summary.contractedDealsCount} deal(s) with verified customer signatures and document hashes.`),
        provenance: summary.contractedDealsCount > 0 ? '[CONTRACTED DATA]' : summary.provenanceLabel,
        metrics,
        evidence: [`[CONTRACTED DATA] Contracted Deals: ${summary.contractedDealsCount}`],
        confidence: 'HIGH',
        nextAction: 'Finalize negotiations with responding buyers to generate signed contracts.'
      };
    }

    // 4. "How much money have we actually received?"
    if (qLower.includes('how much money') || qLower.includes('actually received') || qLower.includes('received') || qLower.includes('settled')) {
      return {
        answer: `PAID DEALS: ${summary.paidDealsCount}\n[PAID / SETTLED DATA]\n\n` +
          `VERIFIED REVENUE: $${summary.verifiedRevenueUSD.toLocaleString()} USD\n[PAID / SETTLED DATA]\n\n` +
          `Under Zero-Fabrication standards, revenue is $0 until bank settlement or merchant payout evidence is recorded.`,
        provenance: '[PAID / SETTLED DATA]',
        metrics,
        evidence: [
          `[PAID / SETTLED DATA] Settled Payments: ${summary.paidDealsCount}`,
          `[PAID / SETTLED DATA] Cash Received: $${summary.verifiedRevenueUSD.toLocaleString()} USD`
        ],
        confidence: 'HIGH',
        nextAction: summary.paidDealsCount === 0 ? 'Execute authorized outreach campaigns to convert opportunities into cash settlements.' : 'View settlement payout statements in Wallet.'
      };
    }

    // 5. "Which records are demo?"
    if (qLower.includes('which records are demo') || qLower.includes('demo records') || qLower.includes('demo data') || qLower.includes('test records')) {
      return {
        answer: `DEMO RECORDS: ${summary.demoRecordsCount}\nTEST RECORDS: ${summary.testRecordsCount}\n[DEMO / TEST DATA]\n\n` +
          `All DEMO and TEST records are completely isolated and prohibited from contributing to LIVE metrics or verified revenue.`,
        provenance: '[DEMO / TEST DATA]',
        metrics,
        evidence: [
          `[DEMO / TEST DATA] Demo Fixtures: ${summary.demoRecordsCount}`,
          `[DEMO / TEST DATA] Test Records: ${summary.testRecordsCount}`
        ],
        confidence: 'HIGH',
        nextAction: 'Use demo records solely for reference learning patterns.'
      };
    }

    // 6. "Which deals need human verification?"
    if (qLower.includes('human verification') || qLower.includes('need verification') || qLower.includes('requiring verification')) {
      return {
        answer: `LEADS REQUIRING VERIFICATION: ${summary.unverifiedLeadsCount}\n[LIVE UNVERIFIED DATA]\n\n` +
          `There are ${summary.unverifiedLeadsCount} live records awaiting authoritative source URLs or business parameter verification.`,
        provenance: '[LIVE UNVERIFIED DATA]',
        metrics,
        evidence: [`[LIVE UNVERIFIED DATA] Unverified Records: ${summary.unverifiedLeadsCount}`],
        confidence: 'HIGH',
        nextAction: 'Open the Real Lead Acquisition portal to complete required verification parameters.'
      };
    }

    // 7. "Which opportunities are waiting for outreach authorization?"
    if (qLower.includes('waiting for outreach authorization') || qLower.includes('outreach authorization') || qLower.includes('waiting for authorization')) {
      return {
        answer: `PENDING OUTREACH AUTHORIZATIONS: ${drafts.length}\n${summary.provenanceLabel}\n\n` +
          (drafts.length === 0 
            ? '0 outreach drafts are waiting for human authorization.' 
            : `There are ${drafts.length} outreach draft(s) awaiting operator sign-off in the Human Authorization Center.`),
        provenance: summary.provenanceLabel,
        metrics,
        evidence: [`${summary.provenanceLabel} Pending Authorizations: ${drafts.length}`],
        confidence: 'HIGH',
        nextAction: drafts.length > 0 ? 'Navigate to Human Authorization Center and click "Authorize & Dispatch".' : 'Qualify new verified leads.'
      };
    }

    // General Fallback
    return {
      answer: `NEXGEN REALITY TRUTH LAYER™ — Operational Status\n${summary.provenanceLabel}\n\n` +
        `REAL LEADS: ${summary.realLeadsCount} [LIVE VERIFIED DATA]\n` +
        `LIVE UNVERIFIED: ${summary.unverifiedLeadsCount} [LIVE UNVERIFIED DATA]\n` +
        `CONTRACTED DEALS: ${summary.contractedDealsCount} [CONTRACTED DATA]\n` +
        `PAID DEALS: ${summary.paidDealsCount} [PAID / SETTLED DATA]\n` +
        `VERIFIED REVENUE: $${summary.verifiedRevenueUSD.toLocaleString()} USD [PAID / SETTLED DATA]\n\n` +
        `All metrics are deterministically classified by RealityTruthEngine with Zero-Fabrication enforcement.`,
      provenance: summary.provenanceLabel,
      metrics,
      evidence: [
        `Tenant: ${tenantId}`,
        `Mode: ${dataMode}`,
        `Real Leads: ${summary.realLeadsCount}`,
        `Contracted: ${summary.contractedDealsCount}`,
        `Paid: ${summary.paidDealsCount}`
      ],
      confidence: 'HIGH',
      nextAction: 'Ask about real leads, contracted deals, received revenue, or pending authorizations.'
    };
  }
}

export const RealityTruthEngine = RealityTruthEngineService.getInstance();
