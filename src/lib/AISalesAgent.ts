import { db } from '../db';
import { deals, rfqs, users } from '../db/schema';
import { eq, inArray } from 'drizzle-orm';
import { RevenueOptimizationService, DealAnalysis } from './RevenueOptimizationService';

export interface DealRecommendation {
  dealId: string;
  conversionScore: number;
  health: 'GOOD' | 'WARNING' | 'CRITICAL';
  suggestedActions: string[];
  analysis: string;
}

export class AISalesAgent {
  static async analyzeDealLifecycle(dealId: string): Promise<DealAnalysis | null> {
    const analysisList = await RevenueOptimizationService.analyzeActiveDeals();
    return analysisList.find(d => d.dealId === dealId) || null;
  }

  static async generateRecommendations(): Promise<DealRecommendation[]> {
    const activeDealsAnalysis = await RevenueOptimizationService.analyzeActiveDeals();
    
    return activeDealsAnalysis.map(deal => {
      let conversionScore = deal.priorityScore;
      let health: 'GOOD' | 'WARNING' | 'CRITICAL' = 'GOOD';
      let suggestedActions: string[] = [];
      let analysis = '';

      if (deal.isStuck) {
        health = deal.daysInStatus > 7 ? 'CRITICAL' : 'WARNING';
      }

      if (deal.status === 'MATCHED') {
        suggestedActions = [
          'Contact buyer for initial engagement',
          'Generate preliminary quotation',
          'Request supplier capacity confirmation'
        ];
        analysis = `Deal is in MATCHED stage for ${deal.daysInStatus} days. Immediate engagement required to maintain momentum.`;
      } else if (deal.status === 'NEGOTIATION') {
        suggestedActions = [
          'Generate revised offer draft',
          'Send follow-up message to pending party'
        ];
        analysis = `Active negotiation. ${deal.missingResponseFrom !== 'NONE' ? `Waiting on ${deal.missingResponseFrom}.` : ''}`;
      } else if (deal.status === 'CONTRACT_PENDING') {
        suggestedActions = [
          'Send contract signature reminder',
          'Prepare payment schedule'
        ];
        analysis = 'Contract sent, awaiting signatures.';
      } else if (deal.status === 'PAYMENT_PENDING') {
        suggestedActions = [
          'Send payment reminder',
          'Confirm fund clearance'
        ];
        analysis = 'Awaiting payment confirmation to close deal.';
      }

      return {
        dealId: deal.dealId,
        conversionScore,
        health,
        suggestedActions,
        analysis
      };
    });
  }
}
