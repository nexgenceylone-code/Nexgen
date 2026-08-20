import { RevenueOptimizationService, DealAnalysis } from './RevenueOptimizationService';
import { db } from '../db';
import { deals } from '../db/schema';
import { eq } from 'drizzle-orm';

export interface RevenueRecommendation {
  dealId: string;
  action: string;
  reason: string;
  urgency: 'HIGH' | 'MEDIUM' | 'LOW';
}

export class AIRevenueAgent {
  static async generateRecommendations(): Promise<RevenueRecommendation[]> {
    const analysis = await RevenueOptimizationService.analyzeActiveDeals();
    const recommendations: RevenueRecommendation[] = [];

    for (const deal of analysis) {
      if (deal.isStuck) {
        recommendations.push({
          dealId: deal.dealId,
          action: `Contact ${deal.missingResponseFrom === 'BUYER' ? 'Buyer' : 'Supplier'}`,
          reason: `Deal stuck in ${deal.status} for ${deal.daysInStatus} days without response.`,
          urgency: deal.priorityScore > 75 ? 'HIGH' : (deal.priorityScore > 50 ? 'MEDIUM' : 'LOW')
        });
      } else if (deal.status === 'MATCHED' && deal.daysInStatus > 1) {
        recommendations.push({
          dealId: deal.dealId,
          action: `Generate Offer`,
          reason: `Deal is MATCHED but no offer generated for ${deal.daysInStatus} days.`,
          urgency: 'MEDIUM'
        });
      } else if (deal.status === 'NEGOTIATION' && deal.priorityScore > 80) {
         recommendations.push({
          dealId: deal.dealId,
          action: `Offer Concession / Fast-track`,
          reason: `High value deal (${deal.value}) in negotiation.`,
          urgency: 'HIGH'
        });
      }
    }

    return recommendations;
  }
}
