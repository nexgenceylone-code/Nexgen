import { db } from '../db';
import { deals, rfqs } from '../db/schema';
import { eq } from 'drizzle-orm';

export interface OfferDraft {
  dealId: string;
  quotationRef: string;
  productSummary: string;
  deliveryTerms: string;
  estimatedTotal: number;
  negotiationSuggestions: string[];
}

export class OfferGenerationService {
  static async generateDraft(dealId: string): Promise<OfferDraft> {
    const [deal] = await db.select().from(deals).where(eq(deals.id, dealId));
    if (!deal) throw new Error("Deal not found");

    let productSummary = "Standard Export Goods";
    if (deal.rfqId) {
        const [rfq] = await db.select().from(rfqs).where(eq(rfqs.id, deal.rfqId));
        if (rfq) {
            productSummary = `${rfq.category} - ${rfq.quantity} ${rfq.targetPrice ? `(Target: ${rfq.targetPrice})` : ''}`;
        }
    }

    const value = deal.dealValue ? parseFloat(deal.dealValue) : 0;

    return {
      dealId,
      quotationRef: `QT-${dealId.substring(0, 8).toUpperCase()}`,
      productSummary,
      deliveryTerms: 'FOB - Port of Origin (Requires Confirmation)',
      estimatedTotal: value,
      negotiationSuggestions: [
         'Offer 5% discount for immediate payment',
         'Propose split shipment if capacity is constrained'
      ]
    };
  }
}
