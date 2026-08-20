import { calculateRevenueScore } from "./revenueScoring";
import { db as pgDb } from '../db/index';
import { rfqs, suppliers, matches, notifications, systemLogs, aiDiscoveryQueue } from '../db/schema';
import { eq, and, or, inArray, sql } from 'drizzle-orm';
import { runMatchingAgent, generateLegalContract } from './agents';
import { runGlobalMarketDiscovery } from './marketDiscovery';
import { scoutSupplierCandidates } from './supplierAcquisition';
import { processOutreachQueue } from './outreachSystem';
import { isGeminiInCooldown } from './geminiRateLimiter';
import crypto from 'crypto';

export async function runAutonomousDealOrchestrator() {
  if (isGeminiInCooldown()) {
    console.log("[AUTONOMOUS] Gemini API is currently in cooldown due to quota limits. Pausing autonomous orchestrator cycle.");
    return;
  }

  try {
    console.log("[AUTONOMOUS] Starting real-world market advisory cycle 2.0...");
    
    // 1. Run Market Discovery (Discovery 2.0 flow: identifies signals -> queue)
    await runGlobalMarketDiscovery();

    // 2. Process Outreach Queue (Outreach for verified prospects)
    await processOutreachQueue();
    
    // 3. Fetch real RFQs that are verified or production-ready
    // RULE: Only process LIVE records for revenue-generating cycles
    // Simplified query for fallback compatibility
    const allRfqs = await pgDb.select().from(rfqs).where(eq(rfqs.dataMode, 'LIVE'));
    
    const activeStatuses = ['OPEN', 'UNDER_REVIEW', 'NEGOTIATION', 'READY_FOR_CONTRACT'];
    const validSources = ['LIVE_PRODUCTION', 'MANUAL_ENTRY', 'USER_SUBMISSION', 'ADMIN_ENTRY', 'AI_DISCOVERY'];
    
    const activeRfqs = allRfqs.filter(r => 
      activeStatuses.includes(r.status || '') && 
      validSources.includes(r.source || '')
    ).slice(0, 50);

    if (activeRfqs.length === 0) {
      console.log("[AUTONOMOUS] Waiting for verified market data (No active production RFQs found)");
      return;
    }

    // 4. STRICT: Only use verified suppliers for matching
    const verifiedSuppliersList = await pgDb.select().from(suppliers).where(eq(suppliers.isVerified, true));

    if (verifiedSuppliersList.length === 0) {
      console.log("[AUTONOMOUS] Waiting for verified suppliers to activate matching engine.");
      return;
    }

    console.log(`[AUTONOMOUS] Loaded ${activeRfqs.length} active RFQs and ${verifiedSuppliersList.length} verified suppliers.`);

    for (const rfqData of activeRfqs) {
      const rfqId = rfqData.id;
      const status = rfqData.status;

      if (status === 'OPEN' && verifiedSuppliersList.length > 0) {
          // 1. Autonomous Matching
          console.log(`[AUTONOMOUS] Triggering AI Matcher for RFQ: ${rfqId}`);
          const matchResult = await runMatchingAgent(rfqData, verifiedSuppliersList);
          
          if (matchResult && matchResult.confidenceScore > 80) {
              await pgDb.update(rfqs).set({
                  status: 'UNDER_REVIEW',
                  aiInsight: `[AI READINESS EVALUATION] High confidence supplier match identified (${matchResult.confidenceScore}%). Pending Admin Approval for Deal Creation: ${matchResult.justification}`,
                  updatedAt: new Date()
              }).where(eq(rfqs.id, rfqId));

              // Notification for High Value Pending Review
              const scored = calculateRevenueScore({
                id: rfqId,
                product: rfqData.productRequirement,
                company: rfqData.buyerName,
                country: rfqData.country || "Global",
                confidenceScore: matchResult.confidenceScore,
                estimatedValue: parseFloat(rfqData.dealValue || '0'),
                urgencyScore: 8 
              });

              if (scored.revenuePotentialScore > 80) {
                await pgDb.insert(notifications).values({
                  id: crypto.randomUUID(),
                  title: "High Revenue Opportunity",
                  message: `New high-value opportunity: ${scored.product} for ${scored.company}. Score: ${scored.revenuePotentialScore.toFixed(0)}`,
                  isRead: false,
                  createdAt: new Date()
                });
              }

              await pgDb.insert(systemLogs).values({
                  id: crypto.randomUUID(),
                  type: "MATCH_EXECUTED",
                  message: `Successfully matched RFQ ${rfqId} with Supplier ${matchResult.bestMatchId} (Score: ${matchResult.confidenceScore})`,
                  metadata: JSON.stringify({ rfqId, supplierId: matchResult.bestMatchId, confidence: matchResult.confidenceScore }),
                  createdAt: new Date()
              });
          }
      } else if (status === 'READY_FOR_CONTRACT') {
          // 2. Autonomous Contract Generation
          console.log(`[AUTONOMOUS] Generating Legal Contract for RFQ: ${rfqId}`);
          const contractText = await generateLegalContract(rfqData);
          
          if (contractText) {
              // Note: We don't have a documents table in schema.ts yet that we imported, 
              // but we can use system logs or a new table if needed.
              // For now, update RFQ status.
              await pgDb.update(rfqs).set({
                  status: 'CONTRACT_DRAFTED',
                  aiCoordinationStatus: 'CONTRACT_READY',
                  aiInsight: (rfqData.aiInsight || '') + `\n[CONTRACT] Drafted on ${new Date().toISOString()}`,
                  updatedAt: new Date()
              }).where(eq(rfqs.id, rfqId));

              await pgDb.insert(systemLogs).values({
                  id: crypto.randomUUID(),
                  type: "AI_CONTRACT_GENERATED",
                  message: `Autonomous Legal Contract drafted for Deal ${rfqId}`,
                  createdAt: new Date()
              });
          }
      }
    }
  } catch (err: any) {
    console.error("[AUTONOMOUS] Orchestrator error:", err.message);
  }
}
