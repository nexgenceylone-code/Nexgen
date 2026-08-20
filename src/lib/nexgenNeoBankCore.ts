import { db } from "../db/index";
import { nexgenWallets, walletTransactions } from "../db/schema";
import { eq, sql, desc } from "drizzle-orm";
import crypto from 'crypto';

export interface NexgenWallet {
  walletId: string;
  companyName: string;
  availableBalance: string;
  escrowBalance: string;
  currency: string;
}

export async function createProprietaryWallet(companyName: string): Promise<string> {
  // First, check if a wallet for this company already exists to avoid redundant creation
  try {
    const existing = await db.select()
      .from(nexgenWallets)
      .where(eq(nexgenWallets.companyName, companyName))
      .limit(1);
    
    if (existing && existing.length > 0) {
      console.log(`[BANKING_CORE] Secure Vault already exists for: ${companyName} (${existing[0].walletId})`);
      return existing[0].walletId;
    }
  } catch (err) {
    console.warn("[BANKING_CORE] Pre-creation check failed (continuing path):", err);
  }

  // Generate an absolutely unique wallet ID using timestamp and cryptographically secure random bytes
  const secureSuffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  const walletId = `NX_WAL_${Date.now()}_${secureSuffix}`;
  console.log(`[AGENT_10: CHRONICLE_LEDGER] Creating Secure Vault for: ${companyName}`);
  
  try {
    await db.insert(nexgenWallets).values({
      id: crypto.randomUUID(),
      walletId,
      companyName,
      availableBalance: "0.00",
      escrowBalance: "0.00",
      currency: "USD",
    });
    
    await recordTransaction(walletId, 'CREDIT', "0.00", "Initial account provisioning");
    return walletId;
  } catch (error) {
    console.error("[BANKING_CORE] Creation error:", error);
    throw error;
  }
}

export async function recordTransaction(walletId: string, type: 'CREDIT' | 'DEBIT' | 'ESCROW_LOCK' | 'ESCROW_RELEASE', amount: string, description: string) {
  try {
    await db.insert(walletTransactions).values({
      id: crypto.randomUUID(),
      walletId,
      type,
      amount,
      description,
      status: 'COMPLETED'
    });
  } catch (err) {
    console.error("[BANKING_CORE] Transaction archive error:", err);
  }
}

export async function lockFundsInNexgenVault(dealId: string, buyerWalletId: string, amount: number) {
  console.log(`[AGENT_05: VANGUARD_ESCROW] Securing $${amount} USD in Escrow for deal ${dealId}.`);
  
  try {
    await db.update(nexgenWallets)
      .set({
        escrowBalance: sql`CAST(escrow_balance AS DECIMAL(15,2)) + ${amount}`
      })
      .where(eq(nexgenWallets.walletId, buyerWalletId));
    
    await recordTransaction(buyerWalletId, 'ESCROW_LOCK', amount.toFixed(2), `Escrow lock for deal ${dealId}`);
    return { status: "FUNDS_SECURED" };
  } catch (error) {
    console.error("[BANKING_CORE] Escrow lock failed:", error);
    throw error;
  }
}

export async function processInternalPayout(walletId: string, amount: number, description: string) {
  console.log(`[BANKING_CORE] Disbursing payout: $${amount} to ${walletId}`);
  try {
    await db.update(nexgenWallets)
      .set({
        availableBalance: sql`CAST(available_balance AS DECIMAL(15,2)) + ${amount}`
      })
      .where(eq(nexgenWallets.walletId, walletId));
    
    await recordTransaction(walletId, 'CREDIT', amount.toFixed(2), description);
    return true;
  } catch (err) {
    console.error("[BANKING_CORE] Payout failed:", err);
    return false;
  }
}

export async function getTransactionHistory(walletId: string) {
  try {
    return await db.select()
      .from(walletTransactions)
      .where(eq(walletTransactions.walletId, walletId))
      .orderBy(desc(walletTransactions.timestamp))
      .limit(50);
  } catch (err) {
    console.error("[BANKING_CORE] History fetch error:", err);
    return [];
  }
}

export async function applyAutomatedYield(walletId: string) {
  try {
    const result = await db.select().from(nexgenWallets).where(eq(nexgenWallets.walletId, walletId)).limit(1);
    const wallet = result[0];
    if (!wallet) return;
    
    const balance = parseFloat(wallet.availableBalance || "0");
    if (balance <= 100) return; // Minimum balance for yield

    const dailyYield = balance * 0.000137; // 5% APY equivalent daily compounding
    
    await db.update(nexgenWallets)
      .set({
        availableBalance: sql`CAST(available_balance AS DECIMAL(15,2)) + ${dailyYield}`
      })
      .where(eq(nexgenWallets.walletId, walletId));

    await recordTransaction(walletId, 'CREDIT', dailyYield.toFixed(4), "NEXGEN AI Daily Staking Yield Distribution");
  } catch (err) {
    console.error("[BANKING_CORE] Yield distribution error:", err);
  }
}
