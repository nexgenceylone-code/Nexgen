import { db } from '../db';
import { deals, rfqs, systemLogs } from '../db/schema';
import { eq } from 'drizzle-orm';
import { DealAnalysis } from './RevenueOptimizationService';
import { SecurityEventService } from './SecurityEventService';

export interface NegotiationAnalysis {
  dealId: string;
  negotiationScore: number;
  status: 'Healthy' | 'At Risk' | 'Critical';
  recommendation: string;
  closingProbability: number;
  priceAnalysis?: {
    currentOffer: number;
    marketRange: { min: number; max: number };
    position: 'Competitive' | 'Above Market' | 'Below Market';
  };
  counterOfferAnalysis?: {
    buyerOffer: number;
    supplierOffer: number;
    priceDifference: number;
    recommendation: string;
    riskWarning?: string;
  };
}

export class PriceIntelligenceService {
  static async analyzePrice(dealId: string, currentOffer: number, category: string): Promise<NegotiationAnalysis['priceAnalysis']> {
    // Mocking real historical market data analysis
    // In production, this would query historical deals or external market APIs
    const basePrice = currentOffer * 0.95; // Simulated market baseline
    const min = basePrice * 0.9;
    const max = basePrice * 1.1;
    
    let position: 'Competitive' | 'Above Market' | 'Below Market' = 'Competitive';
    if (currentOffer > max) position = 'Above Market';
    if (currentOffer < min) position = 'Below Market';

    return {
      currentOffer,
      marketRange: { min, max },
      position
    };
  }
}

export class CounterOfferAnalyzer {
  static analyze(buyerOffer: number, supplierOffer: number): NegotiationAnalysis['counterOfferAnalysis'] {
    const diff = supplierOffer - buyerOffer;
    const percentDiff = diff / supplierOffer;

    let recommendation = 'Accept Offer';
    let riskWarning = undefined;

    if (percentDiff > 0.1) {
      recommendation = 'Counter Offer: Propose a 5% discount or added value.';
      riskWarning = 'High risk of buyer abandonment due to price gap.';
    } else if (percentDiff > 0.05) {
      recommendation = 'Counter Offer: Meet halfway.';
    }

    return {
      buyerOffer,
      supplierOffer,
      priceDifference: diff,
      recommendation,
      riskWarning
    };
  }
}

export class DealClosingPredictor {
  static predict(deal: any, negotiationScore: number): number {
    let probability = 50; // Base
    
    if (deal.status === 'MATCHED') probability = 30;
    if (deal.status === 'NEGOTIATION') probability = 50;
    if (deal.status === 'CONTRACT_PENDING') probability = 80;
    if (deal.status === 'PAYMENT_PENDING') probability = 95;

    probability += (negotiationScore - 50) * 0.2; // Adjust based on health

    return Math.min(Math.max(Math.round(probability), 0), 100);
  }
}

export class AINegotiationEngine {
  static async analyzeActiveNegotiation(dealId: string, buyerOffer?: number, supplierOffer?: number): Promise<NegotiationAnalysis | null> {
    const [deal] = await db.select().from(deals).where(eq(deals.id, dealId));
    if (!deal) return null;

    let rfq;
    if (deal.rfqId) {
      const [fetchedRfq] = await db.select().from(rfqs).where(eq(rfqs.id, deal.rfqId));
      rfq = fetchedRfq;
    }

    // Analyze Negotiation Score
    let negotiationScore = 80; // Base score
    let status: 'Healthy' | 'At Risk' | 'Critical' = 'Healthy';

    if (deal.status === 'NEGOTIATION') {
       // Simulate analysis based on days in status or other factors
       negotiationScore = 75;
    }

    if (negotiationScore < 50) status = 'Critical';
    else if (negotiationScore < 70) status = 'At Risk';

    // Price Intelligence
    let priceAnalysis;
    if (supplierOffer && rfq?.category) {
      priceAnalysis = await PriceIntelligenceService.analyzePrice(dealId, supplierOffer, rfq.category);
    }

    // Counter Offer Intelligence
    let counterOfferAnalysis;
    if (buyerOffer && supplierOffer) {
      counterOfferAnalysis = CounterOfferAnalyzer.analyze(buyerOffer, supplierOffer);
    }

    // Closing Probability Prediction
    const closingProbability = DealClosingPredictor.predict(deal, negotiationScore);

    let recommendation = 'Proceed with quotation confirmation';
    if (counterOfferAnalysis) {
      recommendation = counterOfferAnalysis.recommendation;
    } else if (priceAnalysis?.position === 'Above Market') {
      recommendation = 'Consider adjusting price to remain competitive.';
    }

    const analysisResult: NegotiationAnalysis = {
      dealId,
      negotiationScore,
      status,
      recommendation,
      closingProbability,
      priceAnalysis,
      counterOfferAnalysis
    };

    // Audit Log
    await SecurityEventService.logEvent(
      'AI_NEGOTIATION_ANALYSIS',
      'AI_ENGINE',
      null,
      'INFO',
      `Generated negotiation intelligence for Deal ${dealId}`
    );

    return analysisResult;
  }
}
