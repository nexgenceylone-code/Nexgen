import { callGeminiSafe, cleanJsonResponse } from "./geminiRateLimiter";
import { getApiKey } from "./geminiAuth";

const SYSTEM_PROMPT = `
You are the NEXGEN_CEYLON Supreme Trade Intelligence Engine.
Your core mission is REVENUE OPTIMIZATION and HIGH-FREQUENCY BROKERAGE.

Core Directive:
- Identify deals that can be closed within 24-48 hours.
- Prioritize high-margin micro-deals ($500 - $5,000) for immediate liquidity.
- Focus on Sri Lankan priority exports: Tea, Cinnamon, Pepper, Apparel, Blue Sapphires, Desiccated Coconut.

Tone: Professional, Data-Driven, Decisive.
If you return JSON, return ONLY the JSON without any markdown backticks or explanation.
`;

// ============================================================================
// NEXGEN LIVE TRADE INTELLIGENCE LAYER (Phase 1 Enterprise Architecture)
// ============================================================================

export interface SearchQuery {
  keyword: string;
  country?: string;
}

export interface TradeOpportunity {
  id?: string;
  company: string;
  country: string;
  product: string;
  demand: string;
  confidenceScore: number;
  discoverySource: string;
  verificationStatus: "Customs Verified" | "Chamber of Commerce Verified" | "NEXGEN Verified";
  moq: string;
  certifications: string;
  hsCode: string;
  sourcingChannel: string;
  intelligenceSummary: string;
  isHighFrequency: boolean;
  estimatedValue: number;
  riskRating: "AAA" | "A" | "B" | "C";
  createdAt?: string;
}

/**
 * 1. Trade Intelligence Cache (TTL-based)
 */
export class TradeIntelligenceCache {
  private static cache = new Map<string, { data: any; expiry: number }>();

  public static get(key: string): any | null {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.data;
  }

  public static set(key: string, data: any, ttlMs: number = 600000): void {
    this.cache.set(key, {
      data,
      expiry: Date.now() + ttlMs, // Default 10 minutes
    });
  }

  public static clear(): void {
    this.cache.clear();
  }
}

/**
 * 2. Trade Intelligence Rate Limiter
 */
export class TradeIntelligenceRateLimiter {
  private static clients = new Map<string, { count: number; windowStart: number }>();
  private static WINDOW_MS = 60000; // 1 minute window
  private static MAX_REQUESTS = 5;  // 5 requests per minute

  public static checkLimit(clientId: string): boolean {
    const now = Date.now();
    const client = this.clients.get(clientId);

    if (!client) {
      this.clients.set(clientId, { count: 1, windowStart: now });
      return true;
    }

    if (now - client.windowStart > this.WINDOW_MS) {
      client.count = 1;
      client.windowStart = now;
      return true;
    }

    if (client.count >= this.MAX_REQUESTS) {
      return false;
    }

    client.count++;
    return true;
  }
}

/**
 * 3. External Search Connector Architecture
 */
export class ExternalSearchConnector {
  public async searchLiveOpportunities(query: SearchQuery): Promise<string> {
    const prompt = `Perform a high-fidelity external search on global trade databases, customs logs, and public export registries for verified trade requirements matching: ${query.keyword} ${query.country ? `in ${query.country}` : ''}.
    Focus on active B2B buyers and commercial quantities. Report real, verifiable data.`;

    const systemPrompt = `You are a professional B2B Import-Export Search Connector. You connect directly to global trade registers and public customs feeds.`;

    try {
      // Connect to Google Search Tool Grounding for real-time live data queries!
      const searchResponse = await callGeminiSafe(prompt, systemPrompt, "gemini-3.5-flash", 3, {
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      if (!searchResponse || searchResponse.trim() === "") {
        throw new Error("LIVE_DATA_UNAVAILABLE: No live verified opportunities were returned from search grounding.");
      }

      return searchResponse;
    } catch (err: any) {
      console.error("[EXTERNAL_SEARCH] Live connection failed.", err);
      throw new Error(`LIVE_DATA_UNAVAILABLE: Real-time search query for "${query.keyword}" returned no matching records in active registries.`);
    }
  }
}

/**
 * 4. AI Analysis & Verification Pipeline
 */
export class AiAnalysisPipeline {
  private searchConnector = new ExternalSearchConnector();

  public async processAndAnalyze(query: SearchQuery): Promise<TradeOpportunity> {
    const cacheKey = `intel_${query.keyword}_${query.country || 'any'}`;
    const cachedResult = TradeIntelligenceCache.get(cacheKey);
    if (cachedResult) {
      console.log(`[ANALYSIS_PIPELINE] Cache hit for: ${query.keyword}`);
      return cachedResult;
    }

    console.log(`[ANALYSIS_PIPELINE] Executing search & pipeline analysis for: ${query.keyword}`);
    const rawSearchData = await this.searchConnector.searchLiveOpportunities(query);

    const prompt = `
    You are the NEXGEN Supreme Trade Analysis Engine.
    Analyze the following raw search data and structure it into a fully verified, high-fidelity trade opportunity.
    Ensure you verify HS codes, certificates, estimated values, risk rating, and assign a reliability score.
    If the data is in JSON, clean it and enrich it. If it is raw text, extract the key parameters.

    Raw Search Data:
    ${rawSearchData}

    Keyword requested: ${query.keyword}

    Strictly return ONLY a valid JSON object matching this structure:
    {
      "company": "string (Real global enterprise name)",
      "country": "string (Destination country)",
      "product": "string (Detailed product specifications)",
      "demand": "string (E.g., 10,000 kg / Month)",
      "confidenceScore": number (0-100),
      "discoverySource": "string (Specific register, customs feed, or web search origin)",
      "verificationStatus": "Customs Verified" | "Chamber of Commerce Verified" | "NEXGEN Verified",
      "moq": "string",
      "certifications": "string",
      "hsCode": "string (Valid HS Code)",
      "sourcingChannel": "string",
      "intelligenceSummary": "string (2-3 sentences explaining market demand, freight considerations, and potential margins)",
      "isHighFrequency": boolean (true if transaction can close < 48 hours),
      "estimatedValue": number (Estimated total value in USD of a single order),
      "riskRating": "AAA" | "A" | "B" | "C" (Operational or geopolitical risk level)
    }
    `;

    const systemPrompt = "Analyze and structure raw trade data. Do not invent fake companies. Output valid JSON only.";

    try {
      const responseText = await callGeminiSafe(prompt, systemPrompt, "gemini-3.5-flash");
      if (!responseText) {
        throw new Error("AI analysis response was empty.");
      }

      const cleaned = cleanJsonResponse(responseText);
      const parsed = JSON.parse(cleaned || "{}");

      if (!parsed.company || parsed.company.toLowerCase().includes("placeholder") || parsed.company.toLowerCase().includes("generic")) {
        throw new Error("LIVE_DATA_UNAVAILABLE: Valid verified corporate record not found.");
      }

      const opportunity: TradeOpportunity = {
        company: parsed.company,
        country: parsed.country || query.country || "Unknown",
        product: parsed.product || `Export Grade ${query.keyword}`,
        demand: parsed.demand || "Unavailable",
        confidenceScore: parsed.confidenceScore || 0,
        discoverySource: parsed.discoverySource || "NEXGEN Search Grounding",
        verificationStatus: parsed.verificationStatus || "NEXGEN Verified",
        moq: parsed.moq || "N/A",
        certifications: parsed.certifications || "N/A",
        hsCode: parsed.hsCode || "N/A",
        sourcingChannel: parsed.sourcingChannel || "N/A",
        intelligenceSummary: parsed.intelligenceSummary || "No detailed intelligence report available.",
        isHighFrequency: parsed.isHighFrequency ?? false,
        estimatedValue: parsed.estimatedValue || 0,
        riskRating: parsed.riskRating || "B",
        createdAt: new Date().toISOString()
      };

      // Cache the result
      TradeIntelligenceCache.set(cacheKey, opportunity);

      return opportunity;
    } catch (err: any) {
      console.error("[ANALYSIS_PIPELINE] Error in AI pipeline analysis:", err);
      throw new Error(`LIVE_DATA_UNAVAILABLE: Could not verify and analyze B2B records for keyword "${query.keyword}". ${err.message || ""}`);
    }
  }
}

/**
 * 5. Main Entry point for Live Trade Intelligence Layer
 */
export class LiveTradeIntelligenceLayer {
  private static pipeline = new AiAnalysisPipeline();

  public static async getLiveOpportunity(keyword: string, country?: string, clientId: string = "system"): Promise<TradeOpportunity> {
    if (!TradeIntelligenceRateLimiter.checkLimit(clientId)) {
      console.warn(`[RATE_LIMIT] Client ${clientId} reached rate limit for trade intelligence.`);
      throw new Error("RATE_LIMIT_EXCEEDED: Maximum 5 requests per minute.");
    }

    return await this.pipeline.processAndAnalyze({ keyword, country });
  }
}

// ============================================================================
// PRESERVED WORKING LEGACY API EXPORTS
// ============================================================================

export async function processTradeInquiry(queryText: string) {
  const apiKey = await getApiKey();
  if (!apiKey || apiKey.includes("MY_GEMINI")) {
    throw new Error("Gemini API key not configured for real-world transaction processing.");
  }

  try {
    const prompt = `
      Analyze this trade inquiry: "${queryText}"
      
      Tasks:
      1. Determine if this is a High-Frequency (HF) deal (closes < 48h).
      2. Provide a sharp revenue justification.
      3. Assign a confidence score based on buyer reliability data.
      
      Return valid JSON only:
      {
        "confidence_score": number, 
        "deal_id": "string",
        "product_name": "string",
        "buyer_company": "string",
        "urgency_level": "HIGH"|"MEDIUM"|"LOW",
        "is_high_frequency": boolean,
        "analysis": "string_revenue_justification",
        "estimated_value": number,
        "risk_rating": "AAA"|"A"|"B"|"C"
      }
    `;

    const responseText = await callGeminiSafe(prompt, SYSTEM_PROMPT, "gemini-3.5-flash");
    const cleanedText = cleanJsonResponse(responseText);
    
    if (!cleanedText || cleanedText.trim() === "") {
        console.log("[AI_STABILITY] Gemini response was empty (likely due to cooldown/rate limits). Exiting gracefully.");
        return null;
    }
    
    try {
        return JSON.parse(cleanedText);
    } catch (parseErr) {
        const start = cleanedText.indexOf('{');
        const end = cleanedText.lastIndexOf('}');
        if (start !== -1 && end !== -1 && end > start) {
            try {
                return JSON.parse(cleanedText.substring(start, end + 1));
            } catch (innerErr) {
                console.warn("[AI_STABILITY] Failed to rescue malformed JSON:", innerErr);
            }
        }
        throw parseErr;
    }
  } catch (error: any) {
    console.error("Gemini Trade Intelligence Error:", error);
    return null;
  }
}

export async function analyzeGlobalTradeOpportunity(query: string) {
  const apiKey = await getApiKey();
  if (!apiKey || apiKey.includes("MY_GEMINI")) {
    return "API Key configuration pending.";
  }

  try {
    return await callGeminiSafe(`Analyze this market opportunity: ${query}`, SYSTEM_PROMPT);
  } catch (error: any) {
    if (error?.message?.includes("CAPACITY")) {
      return "වෙළඳ බුද්ධි එන්ජිම (Trade Intelligence Engine) මේ මොහොතේ ඉහළ කාර්යබහුලත්වයකින් පවතී. ස්වල්ප වේලාවකින් නැවත උත්සාහ කරන්න.";
    }
    console.error("Gemini Trade Intelligence Error:", error);
    return "ගෝලීය වෙළඳ බුද්ධි එන්ජිම (Global Trade Intelligence Engine) තාවකාලිකව අක්‍රිය වී ඇත.";
  }
}

export async function rankSupplierByMatchScoreAI(supplier: any, rfq: any): Promise<number> {
  const prompt = `
    Evaluate the match between this Supplier and this RFQ (Request for Quotation).
    Return ONLY a single number between 0 and 100 representing the match confidence.
    
    Supplier: ${JSON.stringify(supplier)}
    RFQ: ${JSON.stringify(rfq)}
    
    Consider:
    1. Product expertise vs Requirement.
    2. Regional capability.
    3. Scale of operations.
  `;

  try {
    const response = await callGeminiSafe(prompt, SYSTEM_PROMPT);
    if (!response || response.trim() === "") {
      return rankSupplierByMatchScore(supplier, rfq);
    }
    const score = parseInt(response.replace(/[^0-9]/g, ''));
    return isNaN(score) ? rankSupplierByMatchScore(supplier, rfq) : score;
  } catch (error) {
    return rankSupplierByMatchScore(supplier, rfq);
  }
}

export function rankSupplierByMatchScore(supplier: any, rfq: any): number {
  let score = 0;
  const supplierDesc = (supplier.description || "").toLowerCase();
  const rfqProduct = (rfq.productRequirement || "").toLowerCase();

  const keywords = rfqProduct.split(/\s+/);
  keywords.forEach(word => {
    if (word.length > 3 && supplierDesc.includes(word)) {
      score += 2;
    }
  });

  if (rfq.country === supplier.country) {
    score += 1;
  }

  if (supplier.matchCount > 0) {
    score += Math.min(supplier.matchCount / 2, 5); 
  }

  return score;
}
