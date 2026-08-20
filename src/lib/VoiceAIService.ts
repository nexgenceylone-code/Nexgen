import { db } from "../db";
import { rfqs, deals, suppliers, payments } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { AIModelRouter, AITaskCategory } from "./AIModelRouter";
import { SecurityEventService } from "./SecurityEventService";

export interface VoiceCommandResponse {
  success: boolean;
  message: string;
  intent: string;
  language: "en-US" | "si-LK";
  actionStatus: "COMPLETED" | "CONFIRMATION_REQUIRED" | "DENIED" | "FAILED";
  navigationTarget?: string; // Tab ID or route name to trigger frontend transition
  data?: any;
}

export class VoiceAIService {
  /**
   * Main entry point to process a natural voice transcript
   */
  public static async processVoiceCommand(
    transcript: string,
    user: { uid: string; email: string; role?: string; companyName?: string; country?: string },
    currentLanguage: "en-US" | "si-LK" = "en-US"
  ): Promise<VoiceCommandResponse> {
    const startTime = Date.now();
    console.log(`[VoiceAIService] Processing command: "${transcript}" (User: ${user.email}, Role: ${user.role})`);

    // 1. Intent Detection & Entity Extraction using AIModelRouter
    let routingResult;
    try {
      routingResult = await this.classifyIntentAndExtract(transcript, currentLanguage);
    } catch (e: any) {
      console.error("[VoiceAIService] AI classification failed:", e);
      await SecurityEventService.logEvent(
        "VOICE_COMMAND_FAILED",
        "AI_ROUTER",
        user.uid,
        "WARNING",
        `Voice command classification failed for "${transcript}". Error: ${e.message}`
      );
      return {
        success: false,
        message: "Unable to process voice command right now. Please repeat clearly.",
        intent: "UNKNOWN",
        language: currentLanguage,
        actionStatus: "FAILED"
      };
    }

    const { intent, entities, actionRecommended, confirmationRequired } = routingResult;
    console.log(`[VoiceAIService] Detected Intent: ${intent}`, entities);

    let responseMessage = "";
    let actionStatus: "COMPLETED" | "CONFIRMATION_REQUIRED" | "DENIED" | "FAILED" = "COMPLETED";
    let navigationTarget: string | undefined = undefined;
    let dataPayload: any = null;

    // 2. Intent-Based Authorization & Execution
    try {
      switch (intent) {
        case "SHOW_DEALS": {
          // Authorization check: Buyer, Supplier, Admin
          let activeDeals: any[] = [];
          if (user.role === "admin" || user.email === "nethsaraexport45@gmail.com") {
            activeDeals = await db.select().from(deals).limit(5);
          } else if (user.role === "supplier") {
            activeDeals = await db.select().from(deals).where(eq(deals.supplierEmail, user.email)).limit(5);
          } else {
            // Default: Buyer owns / claims
            activeDeals = await db.select().from(deals).where(eq(deals.dealOwner, user.uid)).limit(5);
          }

          dataPayload = activeDeals;
          navigationTarget = "deals";

          if (activeDeals.length === 0) {
            responseMessage = currentLanguage === "si-LK" 
              ? "සක්‍රීය ගනුදෙනු කිසිවක් හමු වූයේ නැත."
              : "No active deals found in your portfolio.";
          } else {
            const dealList = activeDeals.map((d: any, idx: number) => 
              `${idx + 1}. ${d.productName || "Product"} with value of $${d.dealValue || "0"}`
            ).join(", ");
            
            responseMessage = currentLanguage === "si-LK"
              ? `ඔබට සක්‍රීය ගනුදෙනු ${activeDeals.length} ක් තිබේ. ඒවා නම්: ${dealList}`
              : `You have ${activeDeals.length} active deals: ${dealList}.`;
          }
          break;
        }

        case "FIND_SUPPLIERS": {
          const productKeyword = entities.product || "cinnamon";
          const allSuppliers = await db.select().from(suppliers);
          
          // Case-insensitive filtering
          const matched = allSuppliers.filter((s: any) => 
            String(s.companyName || "").toLowerCase().includes(productKeyword.toLowerCase()) ||
            String(s.description || "").toLowerCase().includes(productKeyword.toLowerCase())
          ).slice(0, 5);

          dataPayload = matched;
          navigationTarget = "suppliers";

          if (matched.length === 0) {
            responseMessage = currentLanguage === "si-LK"
              ? `සඳහන් කළ නිෂ්පාදනය සඳහා සැපයුම්කරුවන් කිසිවෙකු හමු වූයේ නැත.`
              : `I searched the verified registries but couldn't find any suppliers for "${productKeyword}".`;
          } else {
            const list = matched.map((s: any) => `${s.companyName} (${s.country || "Global"})`).join(", ");
            responseMessage = currentLanguage === "si-LK"
              ? `තහවුරු කරන ලද සැපයුම්කරුවන් ${matched.length} ක් සොයා ගත්තා: ${list}`
              : `I found ${matched.length} verified suppliers for ${productKeyword}: ${list}.`;
          }
          break;
        }

        case "CHECK_RFQ_STATUS": {
          let userRfqs: any[] = [];
          if (user.role === "admin" || user.email === "nethsaraexport45@gmail.com") {
            userRfqs = await db.select().from(rfqs).limit(5);
          } else {
            userRfqs = await db.select().from(rfqs).where(eq(rfqs.assignedUserId, user.uid)).limit(5);
          }

          dataPayload = userRfqs;
          navigationTarget = "rfqs";

          if (userRfqs.length === 0) {
            responseMessage = currentLanguage === "si-LK"
              ? "ඔබ වෙනුවෙන් ඉදිරිපත් කළ මිල කැඳවීම් කිසිවක් හමු වූයේ නැත."
              : "You do not have any active RFQs in your tracking pipeline.";
          } else {
            const list = userRfqs.map((r: any) => 
              `${r.productRequirement || "Requirement"} is ${r.status || "OPEN"}`
            ).join(". ");
            
            responseMessage = currentLanguage === "si-LK"
              ? `මිල කැඳවීම් පිළිබඳ විස්තර මෙසේය: ${list}`
              : `Here is your RFQ status: ${list}.`;
          }
          break;
        }

        case "EXPLAIN_OPPORTUNITY": {
          // Fetch some recent market opportunities or RFQs to explain
          const recentRfqs = await db.select().from(rfqs).limit(1);
          if (recentRfqs.length === 0) {
            responseMessage = currentLanguage === "si-LK"
              ? "පැහැදිලි කිරීමට සක්‍රීය වෙළඳ අවස්ථා කිසිවක් නැත."
              : "There are no active trade opportunities currently available to analyze.";
            break;
          }

          const target = recentRfqs[0];
          const explanationPrompt = `Write a clean, easy-to-understand voice-assistant script explaining this trade requirement to a user:
          Buyer Name: ${target.buyerName}
          Country: ${target.country}
          Required Product: ${target.productRequirement}
          Estimated Value: $${target.dealValue}
          AI Strategy: ${target.strategy || "Manual trade clearance recommended."}`;

          const aiExplanation = await AIModelRouter.routeRequest({
            prompt: explanationPrompt,
            systemPrompt: "You are the NEXGEN Trade Advisor voice assistant. Keep your explanation structured, elegant, professional, and under 80 words."
          }, AITaskCategory.TRADE_RESEARCH);

          responseMessage = aiExplanation.text || "This is an active export requirement with high priority clearance status.";
          dataPayload = target;
          navigationTarget = "rfqs";
          break;
        }

        case "CREATE_RFQ_DRAFT": {
          // Transactional Safety limit check
          if (confirmationRequired) {
            actionStatus = "CONFIRMATION_REQUIRED";
            responseMessage = currentLanguage === "si-LK"
              ? `මිල කැඳවීමේ කෙටුම්පතක් සෑදීමට මට ඔබගේ තහවුරු කිරීම අවශ්‍යයි.`
              : `To safely draft this RFQ in your production system, please confirm this action.`;
            break;
          }

          const productRequirement = entities.product || "Organic Spices & Cinnamon export batch";
          const rfqId = Math.random().toString(36).substring(2, 9).toUpperCase();

          // Construct draft RFQ securely
          const draftRfq = {
            id: rfqId,
            buyerName: user.companyName || user.email.split("@")[0],
            country: user.country || "Sri Lanka",
            productRequirement,
            status: "DRAFT",
            dealValue: "5000.00", // Standard baseline
            assignedUserId: user.uid,
            source: "Voice Assistant draft",
            createdAt: new Date().toISOString()
          };

          await db.insert(rfqs).values(draftRfq);

          responseMessage = currentLanguage === "si-LK"
            ? `මිල කැඳවීමේ කෙටුම්පත සාර්ථකව සාදන ලදී. අංකය ${rfqId}`
            : `Draft RFQ has been securely created for ${productRequirement}. RFQ identifier: ${rfqId}.`;
          
          actionStatus = "COMPLETED";
          navigationTarget = "rfqs";
          dataPayload = draftRfq;
          break;
        }

        case "SHOW_REVENUE": {
          // Strict Role-based authorization check
          if (user.role !== "admin" && user.email !== "nethsaraexport45@gmail.com") {
            actionStatus = "DENIED";
            responseMessage = currentLanguage === "si-LK"
              ? "මෙම තොරතුරු බැලීමට ඔබට අවසර නැත. එය පරිපාලකයින්ට පමණක් සීමා කර ඇත."
              : "Access denied. Only system administrators can access platform revenue analytics.";
            break;
          }

          const allPayments = await db.select().from(payments);
          const totalRevenue = allPayments.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);
          const totalCommission = allPayments.reduce((sum, p) => sum + parseFloat(p.commission || 0), 0);

          dataPayload = { totalRevenue, totalCommission, count: allPayments.length };
          navigationTarget = "revenue-dashboard";

          responseMessage = currentLanguage === "si-LK"
            ? `වේදිකාවේ මුළු ආදායම ඩොලර් ${totalRevenue.toFixed(2)} කි. මුළු කොමිස් මුදල ඩොලර් ${totalCommission.toFixed(2)} කි.`
            : `Platform revenue check completed. Total transaction volume is $${totalRevenue.toFixed(2)}, generating $${totalCommission.toFixed(2)} in platform commissions across ${allPayments.length} completed trades.`;
          break;
        }

        case "NAVIGATE_FEATURE": {
          const feature = String(entities.featureName || "").toLowerCase();
          
          if (feature.includes("wallet") || feature.includes("finance") || feature.includes("මුදල්")) {
            navigationTarget = "wallet";
            responseMessage = currentLanguage === "si-LK" ? "මම ඔබව පසුම්බිය වෙත රැගෙන යන්නෙමි." : "Opening your secure digital ledger wallet.";
          } else if (feature.includes("revenue") || feature.includes("admin") || feature.includes("ආදායම")) {
            if (user.role !== "admin" && user.email !== "nethsaraexport45@gmail.com") {
              actionStatus = "DENIED";
              responseMessage = "Access denied. Admin role required.";
            } else {
              navigationTarget = "revenue-dashboard";
              responseMessage = "Navigating to global revenue monitor.";
            }
          } else if (feature.includes("supplier") || feature.includes("සැපයුම්")) {
            navigationTarget = "suppliers";
            responseMessage = "Opening supplier network registry.";
          } else if (feature.includes("rfq") || feature.includes("මිල")) {
            navigationTarget = "rfqs";
            responseMessage = "Opening active RFQs.";
          } else {
            navigationTarget = "dashboard";
            responseMessage = "Navigating to global command center dashboard.";
          }
          break;
        }

        default: {
          responseMessage = currentLanguage === "si-LK"
            ? "මට එම විධානය තේරුම් ගත නොහැක. කරුණාකර නැවත උත්සාහ කරන්න."
            : "I didn't quite catch that. Try asking to show deals, find suppliers, check RFQs, or draft a requirement.";
          actionStatus = "FAILED";
        }
      }
    } catch (e: any) {
      console.error("[VoiceAIService] Command execution failed:", e);
      responseMessage = `Execution error: ${e.message}`;
      actionStatus = "FAILED";
    }

    // 3. Structured Audit Log & Security Events Logging
    const latency = Date.now() - startTime;
    await SecurityEventService.logEvent(
      "VOICE_COMMAND_EXECUTION",
      "VOICE_AI",
      user.uid,
      actionStatus === "DENIED" ? "WARNING" : "INFO",
      `Voice intent ${intent} executed for user ${user.email}. Action status: ${actionStatus}. Latency: ${latency}ms`
    );

    return {
      success: actionStatus !== "FAILED" && actionStatus !== "DENIED",
      message: responseMessage,
      intent,
      language: currentLanguage,
      actionStatus,
      navigationTarget,
      data: dataPayload
    };
  }

  /**
   * Helper to perform low-latency model classification
   */
  private static async classifyIntentAndExtract(transcript: string, currentLanguage: string): Promise<any> {
    const classificationPrompt = `
    Analyze this user voice-command transcript from the NEXGEN Global B2B system:
    "${transcript}"

    Detect the correct intent out of this strict list:
    - "SHOW_DEALS" (user wants to see active deals)
    - "FIND_SUPPLIERS" (user wants to search suppliers for a product)
    - "CHECK_RFQ_STATUS" (user wants to check active RFQs / requirements)
    - "EXPLAIN_OPPORTUNITY" (user wants explanation/analysis of an export or trade lead)
    - "CREATE_RFQ_DRAFT" (user wants to create, draft, or post a product requirement)
    - "SHOW_REVENUE" (user wants admin platform performance / revenue overview)
    - "NAVIGATE_FEATURE" (user wants to navigate to wallet, settings, logs, etc.)
    - "UNKNOWN" (none of the above)

    Extract product keywords or features being asked.
    Determine if this represents a critical system action requiring user confirmation.

    Return strictly a valid JSON object matching this TypeScript structure:
    {
      "intent": string,
      "entities": {
        "product": string or null,
        "featureName": string or null
      },
      "confirmationRequired": boolean,
      "actionRecommended": string
    }
    `;

    const response = await AIModelRouter.routeRequest({
      prompt: classificationPrompt,
      systemPrompt: "You are the core intelligence router of NEXGEN. Respond only with raw JSON. No markdown."
    }, AITaskCategory.FAST_CLASSIFICATION);

    let parsed;
    try {
      const cleanJson = response.text.replace(/```json/g, "").replace(/```/g, "").trim();
      parsed = JSON.parse(cleanJson);
    } catch {
      // Fallback manual heuristic if JSON parsing fails
      parsed = this.fallbackHeuristics(transcript);
    }

    return parsed;
  }

  private static fallbackHeuristics(transcript: string): any {
    const text = transcript.toLowerCase();
    let intent = "UNKNOWN";
    let product = null;
    let featureName = null;

    if (text.includes("deal") || text.includes("ගනුදෙනු")) {
      intent = "SHOW_DEALS";
    } else if (text.includes("supplier") || text.includes("සැපයුම්") || text.includes("find")) {
      intent = "FIND_SUPPLIERS";
      if (text.includes("cinnamon") || text.includes("කුරුඳු")) product = "cinnamon";
    } else if (text.includes("rfq") || text.includes("මිල")) {
      if (text.includes("create") || text.includes("draft") || text.includes("හදන්න")) {
        intent = "CREATE_RFQ_DRAFT";
      } else {
        intent = "CHECK_RFQ_STATUS";
      }
    } else if (text.includes("explain") || text.includes("පැහැදිලි")) {
      intent = "EXPLAIN_OPPORTUNITY";
    } else if (text.includes("revenue") || text.includes("ආදායම")) {
      intent = "SHOW_REVENUE";
    } else if (text.includes("wallet") || text.includes("navigate") || text.includes("පසුම්බිය")) {
      intent = "NAVIGATE_FEATURE";
      featureName = text.includes("wallet") ? "wallet" : "dashboard";
    }

    return {
      intent,
      entities: { product, featureName },
      confirmationRequired: intent === "CREATE_RFQ_DRAFT",
      actionRecommended: "Executed via fallback router logic."
    };
  }
}
