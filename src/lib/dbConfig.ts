import { db } from "../db/index.ts";
import { buyers, systemLogs, rfqs, matches } from "../db/schema.ts";

function generateUUID(): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export async function addSystemLog(type: string, message: string) {
  try {
    await db.insert(systemLogs).values({ id: generateUUID(), type, message });
  } catch (error) {
    console.error("Failed to add system log:", error);
  }
}

export async function addRFQ(buyerName: string, country: string, productRequirement: string, source: string, buyerContact?: string, isLocalTrade: number = 0) {
  try {
    const rfqId = generateUUID();
    await db.insert(rfqs).values({ 
      id: rfqId, 
      buyerName, 
      country, 
      productRequirement, 
      source, 
      buyerContact,
      isLocalTrade
    });
    return rfqId;
  } catch (error) {
    console.error("Failed to add RFQ:", error);
    return null;
  }
}

export async function addMatch(dealId: string, productName: string, buyerCompany: string, confidenceScore: number, urgencyLevel: string) {
  try {
    await db.insert(matches).values({ 
      id: generateUUID(), 
      dealId: dealId || `DEAL_${Date.now()}`, 
      productName: productName || 'General Trade Requirement', 
      buyerCompany: buyerCompany || 'Confidential Buyer', 
      confidenceScore: confidenceScore || 70, 
      urgencyLevel: urgencyLevel || 'MEDIUM' 
    });
  } catch (error) {
    console.error("Failed to add Match:", error);
  }
}

export async function getAllBuyers() {
  try {
    return await db.select().from(buyers).limit(50);
  } catch (error) {
    console.error("Failed to fetch buyers:", error);
    return [];
  }
}

export async function getAllRfqs() {
  try {
    return await db.select().from(rfqs).limit(50);
  } catch (error) {
    console.error("Failed to fetch RFQs:", error);
    return [];
  }
}

export async function getAllSystemLogs() {
  try {
    return await db.select().from(systemLogs).limit(50);
  } catch (error) {
    console.error("Failed to fetch system logs:", error);
    return [];
  }
}

export async function getAllMatches() {
  try {
    return await db.select().from(matches).limit(50);
  } catch (error) {
    console.error("Failed to fetch matches:", error);
    return [];
  }
}

export async function saveVerifiedBuyerToMySQL(buyer: { name: string; country: string; requiredProduct: string; email: string }) {
  try {
    const result = await db.insert(buyers)
      .values({
        id: generateUUID(),
        buyerName: buyer.name,
        country: buyer.country,
        requiredProduct: buyer.requiredProduct,
        email: buyer.email,
        syncStatus: 'LIVE_PRODUCTION',
      })
      .onConflictDoUpdate({
        target: buyers.email,
        set: {
          requiredProduct: buyer.requiredProduct,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error("[AGENT_13: AEGIS_HEALER] Database Save Fault:", error);
    throw new Error("Failed to save verified buyer", { cause: error });
  }
}
