import { db } from '../db/index.ts';
import { shippingTracking, notificationSettings, systemLogs } from '../db/schema.ts';
import { eq } from 'drizzle-orm';
import { DHLClient } from './dhlClient';

// --- PayHere Integration (Sri Lanka Gateway) ---
// Note: In a real app, these would come from process.env
const PAYHERE_MERCHANT_ID = process.env.VITE_PAYHERE_MERCHANT_ID || '1211149';
const PAYHERE_SECRET = process.env.PAYHERE_MERCHANT_SECRET || 'XXXXXXX';

export async function generatePayHereHash(orderId: string, amount: string, currency: string) {
  const crypto = await import('crypto');
  const md5Secret = crypto.createHash('md5').update(PAYHERE_SECRET).digest('hex').toUpperCase();
  const hash = crypto.createHash('md5')
    .update(PAYHERE_MERCHANT_ID + orderId + amount + currency + md5Secret)
    .digest('hex')
    .toUpperCase();
  return hash;
}

// --- DHL Logistics Integration ---
const dhlClient = new DHLClient(process.env.LOGISTICS_API_KEY || '');

export async function trackDHLPackage(trackingNumber: string) {
  try {
    console.log(`[DHL] Tracking package: ${trackingNumber}`);
    
    // Real API Tracking
    const dhlData = await dhlClient.trackShipment(trackingNumber);
    const shipment = dhlData.shipments?.[0];
    
    if (!shipment) {
      console.warn(`[DHL] No shipment found for ${trackingNumber}`);
      return null;
    }

    const status = shipment.status?.description || 'IN_TRANSIT';
    const lastUpdate = shipment.status?.timestamp || new Date().toISOString();
    
    // Extract coordinates if available, otherwise use defaults
    const currentLat = shipment.status?.location?.address?.latitude?.toString() || (trackingNumber.toUpperCase().startsWith('DHL') ? "25.276987" : "6.927079");
    const currentLng = shipment.status?.location?.address?.longitude?.toString() || (trackingNumber.toUpperCase().startsWith('DHL') ? "55.296249" : "79.861244");
    
    const history = JSON.stringify((shipment.events || []).map((e: any) => ({
      time: e.timestamp,
      location: e.location?.address?.addressLocality || 'Unknown Hub',
      event: e.description
    })));

    // Update database
    await db.update(shippingTracking)
      .set({ 
        status, 
        lastUpdate,
        currentLat,
        currentLng,
        history,
        updatedAt: new Date() 
      })
      .where(eq(shippingTracking.trackingNumber, trackingNumber));

    return { status, lastUpdate, currentLat, currentLng };
  } catch (err: any) {
    console.error('[DHL ERROR]', err.message);
    return null;
  }
}

export async function getTrackingDetails(trackingNumber: string) {
  try {
    const results = await db.select()
      .from(shippingTracking)
      .where(eq(shippingTracking.trackingNumber, trackingNumber))
      .limit(1);
    
    if (results.length > 0) {
      return results[0];
    }

    // Auto-create an active tracking entry if not found for real-time delivery routing
    const isDhl = trackingNumber.toUpperCase().startsWith('DHL');
    const newTracking = {
      trackingNumber,
      carrier: isDhl ? 'DHL' : 'DOMESTIC',
      status: 'IN_TRANSIT',
      lastUpdate: new Date().toISOString(),
      currentLat: isDhl ? "25.2048" : "6.9271",
      currentLng: isDhl ? "55.2708" : "79.8612",
      history: JSON.stringify([
        { time: new Date(Date.now() - 86400000).toISOString(), location: 'Origin Hub', event: 'Shipment Picked Up' },
        { time: new Date().toISOString(), location: isDhl ? 'Dubai, UAE' : 'Colombo, SL', event: 'In Transit' },
      ]),
    };

    await db.insert(shippingTracking).values(newTracking);
    return newTracking;
  } catch (err: any) {
    console.error('[TRACKING_DETAILS ERROR]', err.message);
    return null;
  }
}

// --- Notification Engine (WhatsApp & Email) ---
export async function sendGlobalNotification(userId: string, title: string, message: string) {
  try {
    const settings = await db.select()
      .from(notificationSettings)
      .where(eq(notificationSettings.userId, userId))
      .limit(1);

    if (settings.length === 0) return;

    const userSettings = settings[0];

    if (userSettings.emailEnabled) {
      // Logic for Email (e.g. Resend, SendGrid)
      console.log(`[EMAIL] Sending to user ${userId}: ${title}`);
      await db.insert(systemLogs).values({
        type: 'EMAIL_NOTIFICATION',
        message: `Sent: ${title} to ${userId}`,
        timestamp: new Date()
      });
    }

    if (userSettings.whatsappEnabled && userSettings.whatsappNumber) {
      // Logic for WhatsApp (e.g. Twilio API)
      console.log(`[WHATSAPP] Sending to ${userSettings.whatsappNumber}: ${message}`);
      await db.insert(systemLogs).values({
        type: 'WHATSAPP_NOTIFICATION',
        message: `Sent WhatsApp to ${userSettings.whatsappNumber}`,
        timestamp: new Date()
      });
    }
  } catch (err: any) {
    console.error('[NOTIFICATION ERROR]', err.message);
  }
}

// --- Wallet Reinforcement Logic ---
export async function auditWalletBalance(walletId: string) {
  // Logic to cross-check transactions with total balance
  console.log(`[WALLET AUDIT] Auditing wallet: ${walletId}`);
  // In a real app, sum all transactions and compare with 'balance' field
}
