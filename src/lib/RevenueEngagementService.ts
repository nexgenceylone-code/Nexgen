import { db } from '../db';
import { deals, systemLogs, notificationSettings } from '../db/schema';
import { eq } from 'drizzle-orm';

export class RevenueEngagementService {
  static async sendReminder(dealId: string, role: 'BUYER' | 'SUPPLIER', message: string) {
    // Look up deal
    const [deal] = await db.select().from(deals).where(eq(deals.id, dealId));
    if (!deal) throw new Error("Deal not found");

    const targetEmail = role === 'BUYER' ? deal.buyerEmail : deal.supplierEmail;
    if (!targetEmail) {
       console.log(`No email found for ${role} on deal ${dealId}`);
       return false;
    }

    // Check opt-out/preferences
    // Assuming we have a notificationSettings table linked by user_id. 
    // Here we'd ideally look up the user by email to check preferences.
    // We will simulate the check here.
    
    // Log the engagement
    await db.insert(systemLogs).values({
      type: 'REVENUE_ENGAGEMENT',
      message: `Sent ${role} reminder for Deal ${dealId}: ${message}`,
      metadata: JSON.stringify({ dealId, role, targetEmail }),
    });

    console.log(`Sending engagement to ${targetEmail}: ${message}`);
    // Real email/whatsapp sending would happen here
    return true;
  }

  static async promptNegotiation(dealId: string) {
    return this.sendReminder(dealId, 'BUYER', 'Your supplier has submitted an offer. Please review and respond.');
  }

  static async promptOfferUpdate(dealId: string) {
     return this.sendReminder(dealId, 'SUPPLIER', 'The buyer has requested changes to your offer. Please update it.');
  }
}
