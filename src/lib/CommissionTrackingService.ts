import { db } from '../db';
import { commissions, deals, payments } from '../db/schema';
import { eq } from 'drizzle-orm';

export class CommissionTrackingService {
  static async recordDealWon(dealId: string) {
    const [deal] = await db.select().from(deals).where(eq(deals.id, dealId));
    if (!deal) throw new Error("Deal not found");
    
    // Update deal status
    await db.update(deals).set({ status: 'WON' }).where(eq(deals.id, dealId));
    return deal;
  }

  static async generateCommission(dealId: string) {
    const [deal] = await db.select().from(deals).where(eq(deals.id, dealId));
    if (!deal) throw new Error("Deal not found");

    const dealValue = parseFloat(deal.dealValue || '0');
    const rate = parseFloat(deal.commissionRate || '0.05');
    const amount = (dealValue * rate).toFixed(2);

    const [commission] = await db.insert(commissions).values({
      dealId,
      amount,
      rate: rate.toString(),
      status: 'PENDING', // PENDING -> GENERATED -> SETTLED
      dataMode: deal.dataMode,
    }).returning();

    return commission;
  }

  static async recordPaymentCompleted(paymentId: string) {
    const [payment] = await db.update(payments)
      .set({ status: 'COMPLETED' })
      .where(eq(payments.id, paymentId))
      .returning();
    
    return payment;
  }

  static async recordSettlement(commissionId: string) {
    const [commission] = await db.update(commissions)
      .set({ status: 'SETTLED' })
      .where(eq(commissions.id, commissionId))
      .returning();
      
    // Update deal commissionEarned
    if (commission) {
      const [deal] = await db.select().from(deals).where(eq(deals.id, commission.dealId));
      if (deal) {
         const currentEarned = parseFloat(deal.commissionEarned || '0');
         const newEarned = currentEarned + parseFloat(commission.amount || '0');
         await db.update(deals).set({ commissionEarned: newEarned.toFixed(2) }).where(eq(deals.id, deal.id));
      }
    }
    return commission;
  }
}
