import { db, addDoc, collection, updateDoc, doc, getDoc } from './firebase-admin';
import { getStripe } from './stripeService';
import { createRealPayPalOrder, getPayPalOrder } from './paypalBridge';
import { addSystemLog } from './dbConfig';

export interface PaymentGateway {
  createPaymentIntent(amount: number, currency: string, metadata: any): Promise<any>;
  verifyPayment(paymentId: string): Promise<boolean>;
}

class StripeAdapter implements PaymentGateway {
  async createPaymentIntent(amount: number, currency: string, metadata: any) {
    const stripe = await getStripe();
    return await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata,
    });
  }
  async verifyPayment(paymentId: string) {
    const stripe = await getStripe();
    const intent = await stripe.paymentIntents.retrieve(paymentId);
    return intent.status === 'succeeded';
  }
}

class PayPalAdapter implements PaymentGateway {
  async createPaymentIntent(amount: number, currency: string, metadata: any) {
    return await createRealPayPalOrder(amount.toString());
  }
  async verifyPayment(paymentId: string) {
    const order = await getPayPalOrder(paymentId);
    return order?.status === 'COMPLETED';
  }
}

export class PaymentService {
  private gateway: PaymentGateway;

  constructor(type: 'STRIPE' | 'PAYPAL') {
    this.gateway = type === 'STRIPE' ? new StripeAdapter() : new PayPalAdapter();
  }

  async createPayment(dealId: string, amount: number, currency: string, buyerName: string) {
      const intent = await this.gateway.createPaymentIntent(amount, currency, { dealId });
      
      // Save to payments table
      await addDoc(collection(db, 'payments'), {
        amount: amount.toString(),
        currency,
        status: 'PENDING',
        dealId,
        buyerName,
        createdAt: new Date().toISOString()
      });
      
      await addSystemLog("PAYMENT_INTENT_CREATED", `Payment intent created for deal ${dealId}.`);

      return intent;
  }

  async verifyPayment(paymentId: string) {
      const isVerified = await this.gateway.verifyPayment(paymentId);
      
      if (isVerified) {
          // Update payment record
          await updateDoc(doc(db, 'payments', paymentId), { status: 'COMPLETED' });
          
          // Get payment data to find dealId
          const paymentDoc = await getDoc(doc(db, 'payments', paymentId));
          const paymentData = paymentDoc.data();
          
          if (paymentData && paymentData.dealId) {
              const amount = parseFloat(paymentData.amount || '0');
              const commissionRate = 5.00; // Fixed 5% platform commission
              const commissionAmount = (amount * commissionRate) / 100;

              // Record commission ledger entry
              const commissionId = `comm_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
              await addDoc(collection(db, 'commissions'), {
                  id: commissionId,
                  dealId: paymentData.dealId,
                  amount: commissionAmount.toString(),
                  rate: commissionRate.toString(),
                  status: 'PAID',
                  agentIdentifier: 'SYSTEM_AUTOMATION',
                  createdAt: new Date().toISOString()
              });

              // Update deal status and link commission record
              await updateDoc(doc(db, 'deals', paymentData.dealId), { 
                  status: 'PAID',
                  payment_status: 'PAID',
                  commission_earned: commissionAmount.toString()
              });
              
              await addSystemLog("PAYMENT_VERIFIED", `Payment ${paymentId} verified. Commission of ${commissionAmount} recorded for deal ${paymentData.dealId}.`);
          }
      }
      
      return isVerified;
  }

  async releasePayment(paymentId: string) {
      await updateDoc(doc(db, 'payments', paymentId), { status: 'RELEASED' });
      await addSystemLog("PAYMENT_RELEASED", `Payment ${paymentId} released.`);
  }

  calculateCommission(amount: number): number {
      return amount * 0.05;
  }

  async processWebhook(type: 'STRIPE', rawBody: string, signature: string) {
      if (type === 'STRIPE') {
          const stripe = await getStripe();
          const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
          if (!webhookSecret) throw new Error("STRIPE_WEBHOOK_SECRET missing");

          const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
          
          if (event.type === 'payment_intent.succeeded') {
              const paymentIntent = event.data.object as any;
              const paymentId = paymentIntent.id;
              
              // Note: Need a way to find the Firestore doc ID based on payment intent ID.
              // Assuming metadata has dealId or similar, but for now we search for matching payment intent.
              // In production, we'd store the intent ID in Firestore.
              
              // Simplified: find by metadata or search if intent ID stored.
              // Let's assume we need to update status.
              await addSystemLog("PAYMENT_RECEIVED", `Payment intent ${paymentId} succeeded.`);
              return { status: 'success' };
          }
      }
      return { status: 'ignored' };
  }
}
