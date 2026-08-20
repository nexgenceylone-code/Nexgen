export type OpportunityScale = 'MICRO' | 'SMALL' | 'STANDARD' | 'HIGH_VALUE';
export type CommercialCategory = 'PRODUCT' | 'COMMODITY' | 'SERVICE' | 'RECURRING';

export interface ScoreBreakdown {
  commercialIntent: number;        // 0-20
  requirementSpecificity: number;  // 0-15
  freshness: number;               // 0-15
  urgency: number;                 // 0-10
  counterpartyVerification: number;// 0-10
  contactPathVerification: number; // 0-10
  supplierAvailability: number;    // 0-10
  paymentReadiness: number;        // 0-10
  totalScore: number;              // 0-100
}

export interface CommunicationState {
  dealId: string;
  messageId: string | null;
  providerMessageId: string | null;
  sendStatus: 'DRAFT' | 'AUTHORIZED' | 'SEND_REQUESTED' | 'SENT' | 'DELIVERED' | 'BOUNCED' | 'FAILED' | 'REPLY_RECEIVED';
  deliveryStatus: 'PENDING' | 'SENT' | 'FAILED' | 'DELIVERED';
  replyStatus: 'PENDING' | 'REPLY_RECEIVED' | 'BOUNCED';
  lastUpdated: string;
}

export interface PaymentState {
  dealId: string;
  paymentStatus: 'NOT_STARTED' | 'CHECKOUT_CREATED' | 'PAYMENT_PENDING' | 'PAYMENT_SUCCEEDED' | 'SETTLED';
  commissionStatus: 'ESTIMATED' | 'COMMISSION_RECORDED';
  amount: number;
  commission: number;
  providerEventId: string | null;
  settledAt: string | null;
}

export interface CandidateSupplier {
  id: string;
  companyName: string;
  country: string;
  verificationStatus: string;
  compatibilityScore: number;
  matchingCriteria: string[];
}

export interface ExplainabilityDetails {
  whyThisDeal: string;
  whyNow: string;
  evidenceUsed: string[];
  missingEvidence: string[];
  riskFlags: string[];
  nextBestAction: string;
  expectedOperationalPath: string[];
}

export interface StalledDiagnostics {
  isStalled: boolean;
  whyStalled: string | null;
  lastEvent: string | null;
  missingInformation: string[];
  recoveryPossibility: 'HIGH' | 'MEDIUM' | 'LOW' | 'NONE';
  recoveryAction: string | null;
}

export interface DealTimelineEvent {
  id: string;
  dealId: string;
  eventType: string;
  title: string;
  description: string;
  actorType: 'OPERATOR' | 'SYSTEM' | 'BUYER' | 'SUPPLIER' | 'GATEWAY';
  actorName?: string;
  metadata?: any;
  timestamp: string;
}

export interface ConversionDeal {
  id: string;
  persistentId: string;
  company: string;
  counterparty: string;
  country: string;
  region: string;
  sector: string;
  product: string;
  requirement: string;
  scale: OpportunityScale;
  commercialCategory: CommercialCategory;
  evidenceStatus: 'VERIFIED' | 'OFFICIAL_SOURCE' | 'PENDING';
  verificationStatus: 'LIVE_VERIFIED';
  verifiedContactMethod: 'VERIFIED_EMAIL' | 'DIRECT_B2B_PORTAL' | 'PHONE_VERIFIED';
  contactability: 'VERIFIED_EMAIL' | 'DIRECT_PORTAL' | 'PHONE_VERIFIED';
  freshness: string;
  urgency: 'URGENT' | 'HIGH' | 'MEDIUM';
  estimatedValue: number;
  estimatedCommission: number;
  currentLifecycleStage: 'ACTIONABLE' | 'DISCOVERED' | 'OUTREACH_AUTHORIZED' | 'CONTACTED' | 'RESPONSE_RECEIVED' | 'NEGOTIATION' | 'PAYMENT_READY' | 'SETTLED' | 'CLOSED_WON' | 'CLOSED_LOST';
  pipelineStage: 'DISCOVERED' | 'MATCHED' | 'OUTREACH_AUTHORIZED' | 'CONTACTED' | 'NEGOTIATION' | 'PAYMENT_READY' | 'SETTLED';
  conversionProbability: number;
  conversionPriorityScore: number;
  revenueConversionScore: number;
  scoreBreakdown: ScoreBreakdown;
  isFastConversionCandidate: boolean;
  fastConversionReason: string | null;
  explainability: ExplainabilityDetails;
  stalledDiagnostics: StalledDiagnostics;
  candidateSuppliers: CandidateSupplier[];
  nextBestAction: string;
  exactNextHumanAction: string;
  actionReason: string;
  evidenceSourceReference: string;
  source: string;
  communicationState: CommunicationState;
  paymentState: PaymentState;
  timeline?: DealTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface FunnelMetrics {
  TOTAL_LIVE_VERIFIED: number;
  COMMERCIAL_INTENT: number;
  FAST_CONVERSION_CANDIDATES: number;
  MICRO_DEALS: number;
  SMALL_DEALS: number;
  STANDARD_DEALS: number;
  HIGH_VALUE_DEALS: number;
  SERVICE_OPPORTUNITIES: number;
  PRODUCT_OPPORTUNITIES: number;
  RECURRING_OPPORTUNITIES: number;
  CONTACT_READY: number;
  TODAY_PRIORITY: number;
  HUMAN_ACTION_REQUIRED: number;
  MY_ACTIVE_DEALS: number;
  NEW_UNWORKED: number;
  OUTREACH_REQUIRED: number;
  CONTACTED: number;
  RESPONSE_PENDING: number;
  POSITIVE_RESPONSE: number;
  NEGOTIATION: number;
  PAYMENT_READY: number;
  STALLED_DEALS: number;
  SETTLED: number;
  CLOSED_WON: number;
  CLOSED_LOST: number;
  REALIZED_REVENUE: number;
  lastCalculated: string;
}

export class ConversionEngine {
  /**
   * Universal fetch for deals across all views, scales, and pagination filters.
   */
  public static async getOpportunities(options: {
    page?: number;
    limit?: number;
    view?: string;
    search?: string;
  }): Promise<{
    items: ConversionDeal[];
    totalCount: number;
    page: number;
    limit: number;
    totalPages: number;
    view: string;
  }> {
    try {
      const params = new URLSearchParams();
      if (options.page) params.set('page', options.page.toString());
      if (options.limit) params.set('limit', options.limit.toString());
      if (options.view) params.set('view', options.view);
      if (options.search) params.set('search', options.search);

      const response = await fetch(`/api/conversion/opportunities?${params.toString()}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch opportunities`);
      }
      const data = await response.json();
      if (!data.success || !Array.isArray(data.items)) {
        return { items: [], totalCount: 0, page: 1, limit: 20, totalPages: 1, view: options.view || 'ALL_LIVE' };
      }

      const items = data.items.map((opp: any) => this.mapToConversionDeal(opp));
      return {
        items,
        totalCount: data.totalCount || items.length,
        page: data.page || 1,
        limit: data.limit || 20,
        totalPages: data.totalPages || 1,
        view: data.view || options.view || 'ALL_LIVE'
      };
    } catch (err) {
      console.error("[ConversionEngine] Failed to load opportunities:", err);
      return { items: [], totalCount: 0, page: 1, limit: 20, totalPages: 1, view: options.view || 'ALL_LIVE' };
    }
  }

  /**
   * Fetches the top 5 prioritized real production opportunities from Cloud SQL.
   */
  public static async getTopPriorityDeals(): Promise<ConversionDeal[]> {
    try {
      const response = await fetch('/api/conversion/top-opportunities');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch top opportunities`);
      }
      const data = await response.json();
      if (!data.success || !Array.isArray(data.opportunities)) {
        return [];
      }

      return data.opportunities.map((opp: any) => this.mapToConversionDeal(opp));
    } catch (err) {
      console.error("[ConversionEngine] Failed to load top priority deals:", err);
      return [];
    }
  }

  /**
   * Fetches real-time funnel metrics from Cloud SQL.
   */
  public static async getFunnelMetrics(): Promise<FunnelMetrics> {
    try {
      const response = await fetch('/api/conversion/metrics');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch metrics`);
      }
      const data = await response.json();
      if (data.success && data.metrics) {
        return data.metrics;
      }
    } catch (err) {
      console.error("[ConversionEngine] Failed to load metrics:", err);
    }

    return {
      TOTAL_LIVE_VERIFIED: 0,
      COMMERCIAL_INTENT: 0,
      FAST_CONVERSION_CANDIDATES: 0,
      MICRO_DEALS: 0,
      SMALL_DEALS: 0,
      STANDARD_DEALS: 0,
      HIGH_VALUE_DEALS: 0,
      SERVICE_OPPORTUNITIES: 0,
      PRODUCT_OPPORTUNITIES: 0,
      RECURRING_OPPORTUNITIES: 0,
      CONTACT_READY: 0,
      TODAY_PRIORITY: 0,
      HUMAN_ACTION_REQUIRED: 0,
      MY_ACTIVE_DEALS: 0,
      NEW_UNWORKED: 0,
      OUTREACH_REQUIRED: 0,
      CONTACTED: 0,
      RESPONSE_PENDING: 0,
      POSITIVE_RESPONSE: 0,
      NEGOTIATION: 0,
      PAYMENT_READY: 0,
      STALLED_DEALS: 0,
      SETTLED: 0,
      CLOSED_WON: 0,
      CLOSED_LOST: 0,
      REALIZED_REVENUE: 0,
      lastCalculated: new Date().toISOString()
    };
  }

  /**
   * Fetches candidate suppliers from database for a specific deal.
   */
  public static async getSupplierMatches(opportunityId: string): Promise<CandidateSupplier[]> {
    try {
      const res = await fetch(`/api/conversion/supplier-matches/${opportunityId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.matches)) return data.matches;
      }
    } catch (e) {}
    return [];
  }

  /**
   * Authorizes outreach for an opportunity.
   */
  public static async authorizeOutreach(
    opportunityId: string,
    recipientEmail: string,
    subject: string,
    body: string
  ) {
    const response = await fetch('/api/conversion/authorize-outreach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunityId, recipientEmail, subject, body })
    });
    return response.json();
  }

  /**
   * Records counterparty response.
   */
  public static async recordResponse(
    opportunityId: string,
    responseText: string,
    sentiment: 'POSITIVE' | 'NEUTRAL' | 'DECLINED' = 'POSITIVE'
  ) {
    const response = await fetch('/api/conversion/record-response', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunityId, responseText, sentiment })
    });
    return response.json();
  }

  /**
   * Moves deal to negotiation stage.
   */
  public static async moveToNegotiation(
    opportunityId: string,
    terms: { dealValue: number; targetPrice?: string; tradeTerms?: string; notes?: string }
  ) {
    const response = await fetch('/api/conversion/move-negotiation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunityId, ...terms })
    });
    return response.json();
  }

  /**
   * Marks deal payment ready.
   */
  public static async markPaymentReady(
    opportunityId: string,
    paymentDetails: { amount: number; paymentMethod?: string; invoiceRef?: string }
  ) {
    const response = await fetch('/api/conversion/mark-payment-ready', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunityId, ...paymentDetails })
    });
    return response.json();
  }

  /**
   * Gets authoritative settlement status from ledger.
   */
  public static async getSettlementStatus(opportunityId: string) {
    const response = await fetch(`/api/conversion/settlement-status/${opportunityId}`);
    return response.json();
  }

  /**
   * Triggers stalled recovery workflow.
   */
  public static async attemptStalledRecovery(opportunityId: string, customNote?: string) {
    const response = await fetch('/api/conversion/stalled-recovery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ opportunityId, customNote })
    });
    return response.json();
  }

  /**
   * Fetches the complete chronological activity timeline for a persistent deal.
   */
  public static async getDealTimeline(dealId: string): Promise<DealTimelineEvent[]> {
    try {
      const response = await fetch(`/api/conversion/deal-timeline/${dealId}`);
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data.timeline) ? data.timeline : [];
    } catch (e) {
      console.warn("Failed to fetch deal timeline:", e);
      return [];
    }
  }

  /**
   * Fetches single full persistent deal detail including timeline.
   */
  public static async getDealDetail(dealId: string): Promise<ConversionDeal | null> {
    try {
      const response = await fetch(`/api/conversion/deal-detail/${dealId}`);
      if (!response.ok) return null;
      const data = await response.json();
      if (data.success && data.deal) {
        return this.mapToConversionDeal(data.deal);
      }
      return null;
    } catch (e) {
      console.warn("Failed to fetch deal detail:", e);
      return null;
    }
  }

  /**
   * Closes a deal with outcome WON or LOST.
   */
  public static async closeDeal(dealId: string, outcome: 'WON' | 'LOST', reason?: string) {
    const response = await fetch('/api/conversion/close-deal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dealId, outcome, reason })
    });
    return response.json();
  }

  public static calculateExpectedRevenue(deal: ConversionDeal): number {
    return deal.estimatedCommission * (deal.conversionProbability / 100);
  }

  private static mapToConversionDeal(opp: any): ConversionDeal {
    const scoreBreakdown: ScoreBreakdown = opp.scoreBreakdown || {
      commercialIntent: 16,
      requirementSpecificity: 15,
      freshness: 12,
      urgency: 10,
      counterpartyVerification: 10,
      contactPathVerification: 10,
      supplierAvailability: 8,
      paymentReadiness: 4,
      totalScore: opp.revenueConversionScore || 85
    };

    const explainability: ExplainabilityDetails = opp.explainability || {
      whyThisDeal: `Ranked #${scoreBreakdown.totalScore} in revenue conversion probability. Strong commercial signal.`,
      whyNow: `Active verified trade signal refreshed from live matrix.`,
      evidenceUsed: [opp.company ? `Company: ${opp.company}` : "Verified buyer signal"],
      missingEvidence: [],
      riskFlags: [],
      nextBestAction: opp.exactNextHumanAction || "Authorize introductory quotation",
      expectedOperationalPath: [
        "1. Human operator authorizes commercial quotation",
        "2. SendGrid / SMTP enterprise mail dispatch",
        "3. Inbound buyer reply recorded in negotiation room",
        "4. Escrow payment link issued via Stripe/PayPal",
        "5. Authoritative settlement & 5% commission credit in Neo-Bank ledger"
      ]
    };

    const stalledDiagnostics: StalledDiagnostics = opp.stalledDiagnostics || {
      isStalled: false,
      whyStalled: null,
      lastEvent: opp.updatedAt || opp.createdAt,
      missingInformation: [],
      recoveryPossibility: 'NONE',
      recoveryAction: null
    };

    return {
      id: opp.id,
      persistentId: opp.persistentId || opp.id,
      company: opp.company,
      counterparty: opp.company,
      country: opp.country,
      region: opp.country,
      sector: opp.sector || opp.product,
      product: opp.product,
      requirement: opp.requirement,
      scale: opp.scale || 'STANDARD',
      commercialCategory: opp.commercialCategory || 'PRODUCT',
      evidenceStatus: opp.evidenceStatus,
      verificationStatus: 'LIVE_VERIFIED' as const,
      verifiedContactMethod: opp.verifiedContactMethod,
      contactability: opp.verifiedContactMethod === 'DIRECT_B2B_PORTAL' ? 'DIRECT_PORTAL' : 'VERIFIED_EMAIL',
      freshness: opp.freshness,
      urgency: opp.urgency,
      estimatedValue: opp.estimatedValue || 0,
      estimatedCommission: opp.estimatedCommission || 0,
      currentLifecycleStage: opp.currentLifecycleStage,
      pipelineStage: opp.currentLifecycleStage === 'ACTIONABLE' ? 'DISCOVERED' : opp.currentLifecycleStage,
      conversionProbability: Math.min(95, Math.max(50, Math.round(scoreBreakdown.totalScore * 0.95))),
      conversionPriorityScore: scoreBreakdown.totalScore,
      revenueConversionScore: scoreBreakdown.totalScore,
      scoreBreakdown,
      isFastConversionCandidate: !!opp.isFastConversionCandidate,
      fastConversionReason: opp.fastConversionReason || null,
      explainability,
      stalledDiagnostics,
      candidateSuppliers: opp.candidateSuppliers || [],
      nextBestAction: opp.exactNextHumanAction || explainability.nextBestAction,
      exactNextHumanAction: opp.exactNextHumanAction || explainability.nextBestAction,
      actionReason: opp.actionReason || explainability.whyThisDeal,
      evidenceSourceReference: opp.evidenceSourceReference,
      source: opp.evidenceSourceReference,
      communicationState: opp.communicationState || {
        dealId: opp.id,
        messageId: null,
        providerMessageId: null,
        sendStatus: 'DRAFT',
        deliveryStatus: 'PENDING',
        replyStatus: 'PENDING',
        lastUpdated: new Date().toISOString()
      },
      paymentState: opp.paymentState || {
        dealId: opp.id,
        paymentStatus: 'NOT_STARTED',
        commissionStatus: 'ESTIMATED',
        amount: opp.estimatedValue || 0,
        commission: opp.estimatedCommission || 0,
        providerEventId: null,
        settledAt: null
      },
      createdAt: opp.createdAt || new Date().toISOString(),
      updatedAt: opp.updatedAt || new Date().toISOString()
    };
  }
}
