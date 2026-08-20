import { callGeminiSafe, cleanJsonResponse } from "./geminiRateLimiter";
import { db } from "../db/index";
import { aiDiscoveryQueue, systemLogs } from "../db/schema";
import crypto from 'crypto';

const SUPPLIER_SCOUT_PROMPT = `
You are the NEXGEN AI Supplier Scout 2.0.
Your mission is to identify REAL potential suppliers in Sri Lanka for a given product.

CRITICAL RULES:
- Never generate fake, demo, synthetic, or invented supplier records.
- Identify legitimate Sri Lankan companies only.
- If no real suppliers are found, return an empty array.
- For each supplier, provide a confidence score (0-100).

For each supplier candidate, provide:
1. Company Name
2. Website (if available)
3. Product Category
4. Brief Capability Analysis
5. Discovery Source (e.g., VERIFIED_EXPORT_DIRECTORY)

Return valid JSON array of objects:
[
  {
    "companyName": "string",
    "website": "string",
    "category": "string",
    "capability": "string",
    "source": "string",
    "confidence": number
  }
]
`;

export async function scoutSupplierCandidates(product: string) {
  console.log(`[SUPPLIER_SCOUT] Initiating AI Supplier Discovery for: ${product}`);
  
  try {
    const prompt = `${SUPPLIER_SCOUT_PROMPT}\nPRODUCT: ${product}`;
    const response = await callGeminiSafe(prompt, "You are a secure production-only supplier discovery agent.");
    const results = cleanJsonResponse(response);
    
    if (!results) {
      console.log("[SUPPLIER_SCOUT] No legitimate suppliers identified.");
      return [];
    }

    let parsedCandidates: any;
    try {
      parsedCandidates = JSON.parse(results);
    } catch (e) {
      console.warn("[SUPPLIER_SCOUT] Failed to parse JSON:", e);
      return [];
    }
    
    const candidates: any[] = Array.isArray(parsedCandidates)
      ? parsedCandidates
      : Array.isArray(parsedCandidates?.suppliers || parsedCandidates?.candidates || parsedCandidates?.data || parsedCandidates?.results)
        ? (parsedCandidates.suppliers || parsedCandidates.candidates || parsedCandidates.data || parsedCandidates.results)
        : (typeof parsedCandidates === 'object' && parsedCandidates !== null && (parsedCandidates.name || parsedCandidates.companyName) ? [parsedCandidates] : []);
    
    if (candidates.length === 0) {
      console.log("[SUPPLIER_SCOUT] No legitimate suppliers identified.");
      return [];
    }

    console.log(`[SUPPLIER_SCOUT] Identified ${candidates.length} candidates. Moving to pending queue...`);

    for (const cand of candidates) {
      const discoveryId = crypto.randomUUID();
      await db.insert(aiDiscoveryQueue).values({
        id: discoveryId,
        type: 'SUPPLIER_CANDIDATE',
        entityData: JSON.stringify({
          companyName: cand.companyName,
          website: cand.website,
          category: cand.category,
          capability: cand.capability
        }),
        source: cand.source || 'AI_DISCOVERED_PENDING',
        confidenceScore: cand.confidence || 0,
        status: 'PENDING',
        discoveryNotes: cand.capability
      });

      await db.insert(systemLogs).values({
        id: crypto.randomUUID(),
        type: 'AI_DISCOVERY_FOUND',
        message: `Potential supplier candidate discovered: ${cand.companyName} for ${cand.category}`,
        metadata: JSON.stringify({ discoveryId, confidence: cand.confidence })
      });
    }

    return candidates;
  } catch (error) {
    console.error("[SUPPLIER_SCOUT] Error during supplier scouting:", error);
    return [];
  }
}
