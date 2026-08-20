import Stripe from 'stripe';
import { db } from '../db/index';
import { apiSecrets } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { decrypt } from './encryption';

export async function getStripe(): Promise<Stripe> {
  try {
    const activeStripeKeys = await db.select().from(apiSecrets).where(
      and(
        eq(apiSecrets.provider, 'STRIPE'),
        eq(apiSecrets.status, 'ACTIVE'),
        eq(apiSecrets.isActive, true)
      )
    );
    if (activeStripeKeys.length > 0) {
      const decryptedKey = await decrypt(activeStripeKeys[0].encryptedValue);
      if (decryptedKey) {
        return new Stripe(decryptedKey);
      }
    }
  } catch (err) {
    console.warn("Stripe Database Key Resolution Fallback:", err);
  }

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY environment variable or database record is required");
  return new Stripe(key);
}
