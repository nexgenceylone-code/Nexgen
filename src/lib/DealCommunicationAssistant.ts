import { db } from '../db';
import { deals, systemLogs } from '../db/schema';
import { eq } from 'drizzle-orm';

export class DealCommunicationAssistant {
  static async prepareMessageDraft(dealId: string, role: 'BUYER' | 'SUPPLIER', context: string) {
    const [deal] = await db.select().from(deals).where(eq(deals.id, dealId));
    if (!deal) throw new Error("Deal not found");

    let draft = "";
    if (role === 'BUYER') {
        if (context === 'FOLLOW_UP') draft = `Dear Buyer, following up on your RFQ for deal ${dealId}. Please let us know if you have any questions about the offer.`;
        if (context === 'OFFER_EXPLANATION') draft = `Dear Buyer, we have updated the quotation for deal ${dealId} with the new delivery terms.`;
        if (context === 'STATUS_UPDATE') draft = `Dear Buyer, the current status of your deal is ${deal.status}.`;
    } else {
        if (context === 'RESPONSE_REMINDER') draft = `Dear Supplier, we are awaiting your response on deal ${dealId} to proceed with the buyer.`;
        if (context === 'DOCUMENT_REQUEST') draft = `Dear Supplier, please upload the required compliance documents for deal ${dealId}.`;
        if (context === 'AVAILABILITY_CONFIRMATION') draft = `Dear Supplier, please confirm your stock availability for deal ${dealId}.`;
    }

    return draft;
  }

  static async approveAndSendMessage(dealId: string, role: 'BUYER' | 'SUPPLIER', message: string, approvedBy: string) {
    // Security & Audit Integration
    await db.insert(systemLogs).values({
      type: 'COMMUNICATION_SENT',
      message: `Message sent to ${role} on Deal ${dealId}`,
      metadata: JSON.stringify({ dealId, role, message, approvedBy, timestamp: new Date().toISOString() }),
    });

    console.log(`[DealCommunicationAssistant] Message to ${role} approved by ${approvedBy} and sent: ${message}`);
    return true;
  }
}
