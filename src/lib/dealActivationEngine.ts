import { db } from '../db/index';
import { aiDiscoveryQueue } from '../db/schema';
import { eq } from 'drizzle-orm';

export type DealLifecycleStage =
  | 'COLLECTED'
  | 'VERIFICATION_PENDING'
  | 'LIVE_VERIFIED'
  | 'ACTIONABLE'
  | 'CONTACT_READY'
  | 'OUTREACH_PREPARED'
  | 'OUTREACH_AUTHORIZED'
  | 'CONTACTED'
  | 'RESPONSE_PENDING'
  | 'POSITIVE_RESPONSE'
  | 'NEGOTIATION'
  | 'AGREEMENT_PENDING'
  | 'PAYMENT_PENDING'
  | 'SETTLED'
  | 'COMMISSION_RECORDED';

export interface ActivatedDeal {
  id: string;
  source: string;
  sector: string;
  country: string;
  region: string;
  counterparty: string;
  requirement: string;
  estimatedValue: number;
  estimatedCommission: number;
  verificationStatus: 'LIVE_VERIFIED' | 'VERIFICATION_PENDING' | 'COLLECTED';
  currentStage: DealLifecycleStage;
  conversionScore: number; // 0-100
  urgency: 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
  contactability: 'VERIFIED_EMAIL' | 'DIRECT_PORTAL' | 'PHONE_VERIFIED' | 'PENDING';
  nextBestAction: string;
  actionReason: string;
  lastActivity: string;
  nextFollowUp: string;
  followUpCount: number;
  aiPreparedDraft?: string;
  responseStatus?: 'NONE' | 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';
}

export class DealActivationEngine {
  private static cachedDbStats: any = null;
  private static activeDeals: ActivatedDeal[] = [];

  public static ingestOpportunity(deal: ActivatedDeal): boolean {
    const exists = this.activeDeals.some(d => d.id === deal.id);
    if (exists) {
      return false;
    }
    this.activeDeals.unshift(deal);
    return true;
  }

  public static setDeals(deals: ActivatedDeal[]): void {
    this.activeDeals = deals;
  }

  public static getDeals(): ActivatedDeal[] {
    return this.activeDeals;
  }

  public static getTopFiveDeals(): ActivatedDeal[] {
    return [...this.activeDeals]
      .filter(d => d.verificationStatus === 'LIVE_VERIFIED' && d.currentStage !== 'SETTLED' && d.currentStage !== 'COMMISSION_RECORDED')
      .sort((a, b) => b.conversionScore - a.conversionScore)
      .slice(0, 5);
  }

  public static getPipelineStats() {
    if (this.cachedDbStats) {
      return this.cachedDbStats;
    }
    const deals = this.activeDeals;
    const verifiedDeals = deals.filter(d => d.verificationStatus === 'LIVE_VERIFIED');
    return {
      totalCollected: deals.length,
      totalVerified: verifiedDeals.length,
      actionable: deals.filter(d => d.currentStage === 'ACTIONABLE').length,
      contactable: deals.filter(d => d.contactability !== 'PENDING').length,
      contacted: deals.filter(d => d.currentStage === 'OUTREACH_AUTHORIZED' || d.currentStage === 'CONTACTED').length,
      responsePending: deals.filter(d => d.currentStage === 'RESPONSE_PENDING').length,
      positiveResponse: deals.filter(d => d.currentStage === 'POSITIVE_RESPONSE' || d.currentStage === 'NEGOTIATION').length,
      negotiation: deals.filter(d => d.currentStage === 'NEGOTIATION').length,
      paymentReady: deals.filter(d => d.currentStage === 'PAYMENT_PENDING').length,
      settled: deals.filter(d => d.currentStage === 'SETTLED' || d.currentStage === 'COMMISSION_RECORDED').length,
    };
  }

  public static async fetchDatabaseStats(): Promise<any> {
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch('/api/deals/stats');
        if (response.ok) {
          const data = await response.json();
          if (data.stats) {
            this.cachedDbStats = data.stats;
            return data.stats;
          }
        }
      } catch (err) {
        console.warn("[DEAL_ACTIVATION_ENGINE] Stats fetch failed:", err);
      }
    }
    return this.getPipelineStats();
  }

  public static async syncFromDiscoveryQueue(): Promise<number> {
    let synced = 0;

    // Browser client environment: fetch live sync from Express API
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch('/api/deals/sync-activation');
        if (response.ok) {
          const data = await response.json();
          if (data.stats) {
            this.cachedDbStats = data.stats;
          }
          if (data.deals && Array.isArray(data.deals)) {
            for (const deal of data.deals) {
              if (this.ingestOpportunity(deal)) {
                synced++;
              }
            }
          }
          return data.syncedCount || synced;
        }
      } catch (err) {
        console.warn("[DEAL_ACTIVATION_ENGINE] Browser API sync fetch failed:", err);
      }
      return synced;
    }

    // Node Server environment: query database directly
    try {
      const pendingItems = await db.select().from(aiDiscoveryQueue).where(eq(aiDiscoveryQueue.status, 'PENDING'));
      for (const item of pendingItems) {
        if (item.dataMode === 'LIVE' || item.confidenceScore > 75) {
          let entity: any = {};
          try {
            entity = JSON.parse(item.entityData || '{}');
          } catch (e) {
            // ignore
          }
          const dealVal = parseFloat(entity.dealValue || '45000');
          const newDeal: ActivatedDeal = {
            id: `ACT-2026-${item.id.slice(0, 6)}`,
            source: item.source || 'AI Discovery Queue',
            sector: entity.product || 'Global Export',
            country: entity.country || 'International',
            region: entity.country || 'Global',
            counterparty: entity.companyName || 'Verified Buyer',
            requirement: `${entity.product || 'Requirement'}: ${entity.quantity || 'Bulk Order'}`,
            estimatedValue: dealVal,
            estimatedCommission: Math.round(dealVal * 0.05),
            verificationStatus: 'LIVE_VERIFIED',
            currentStage: 'ACTIONABLE',
            conversionScore: item.confidenceScore || 85,
            urgency: 'HIGH',
            contactability: 'VERIFIED_EMAIL',
            nextBestAction: `Authorize initial outreach to ${entity.companyName || 'procurement desk'}.`,
            actionReason: `Live verified micro-deal opportunity (${item.dataMode}).`,
            lastActivity: 'Discovered just now',
            nextFollowUp: 'Today, 18:00 UTC',
            followUpCount: 0
          };
          if (this.ingestOpportunity(newDeal)) {
            synced++;
            await db.update(aiDiscoveryQueue).set({ status: 'ACTIVATED', processedAt: new Date() }).where(eq(aiDiscoveryQueue.id, item.id));
          }
        }
      }
    } catch (err) {
      // Graceful fallback for non-DB environment
    }
    return synced;
  }

  public static advanceDealStage(id: string, newStage: DealLifecycleStage): void {
    const deal = this.activeDeals.find(d => d.id === id);
    if (deal) {
      deal.currentStage = newStage;
      deal.lastActivity = 'Just now';
    }
  }
}
