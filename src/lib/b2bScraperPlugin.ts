import axios from 'axios';
import * as cheerio from 'cheerio';
import { callGeminiStructured, cleanJsonResponse } from './geminiRateLimiter';
import { GlobalQueryMatrix, QueryMatrixItem } from './globalQueryMatrix';

export interface RealB2BLead {
  buyerName: string;
  country: string;
  productRequirement: string;
  buyerContact?: string;
  timestamp: string;
  source?: string;
  sector?: string;
  commercialIntent?: string;
}

export async function fetchLiveGlobalRFQs(customQuery?: QueryMatrixItem): Promise<RealB2BLead[]> {
  const queryItem = customQuery || GlobalQueryMatrix.getNextQuery();
  console.log(`[SCRAPER] Initiating real-world B2B lead discovery for sector: "${queryItem.sector}" in "${queryItem.region}"...`);
  
  const prompt = `Search the live web for 3-5 real, verifiable current B2B commercial import requirements, active RFQs, or procurement inquiries matching:
  Sector: ${queryItem.sector} (${queryItem.subCategory})
  Region: ${queryItem.region}
  Commercial Intent: ${queryItem.intent}
  
  Search authoritative global B2B trade portals, tender notices, commercial chamber directories, or corporate procurement disclosures.
  
  CRITICAL REQUIREMENTS:
  - Real, identifiable company/organization names only (NO generic placeholders like "Global Importer LLC" or "ABC Trading").
  - Specific commercial product requirements with stated or implied volume.
  - Return a JSON array of objects with these exact keys:
    - buyerName: (verified company name)
    - country: (country or destination market)
    - productRequirement: (exact specifications, e.g. "50 MT Organic Ceylon Cinnamon C5 grade")
    - buyerContact: (portal link, procurement contact email, or official inquiry URL if public)
    - source: (URL or authoritative trade portal name where this signal was located)
  
  Return ONLY valid JSON. If no real verifiable data is found on the live web, return [].`;

  try {
    const outcome = await callGeminiStructured(prompt, "You are a specialized international trade procurement scout with access to live search.", "gemini-3.5-flash", 2, {
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    if (outcome.status === 'QUOTA_LIMITED') {
      console.warn(`[SCRAPER] Search paused due to Gemini quota limit. Retry after: ${Math.round(outcome.retryAfterMs / 1000)}s`);
      return [];
    }

    if (outcome.status !== 'SUCCESS' || !outcome.text) {
      return [];
    }
    
    const cleaned = cleanJsonResponse(outcome.text);
    if (!cleaned) return [];
    
    let parsed: any;
    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.warn("[SCRAPER] Failed to parse JSON response:", e);
      return [];
    }

    const leadsArray = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.leads || parsed?.inquiries || parsed?.data || parsed?.results || parsed?.rfqs)
        ? (parsed.leads || parsed.inquiries || parsed.data || parsed.results || parsed.rfqs)
        : (typeof parsed === 'object' && parsed !== null && (parsed.buyerName || parsed.companyName || parsed.productRequirement) ? [parsed] : []);

    if (!Array.isArray(leadsArray)) return [];

    return leadsArray
      .filter((l: any) => {
        const name = (l.buyerName || l.companyName || l.buyer || '').trim();
        const prod = (l.productRequirement || l.product || '').trim();
        return name.length > 2 && !name.toLowerCase().includes('sample') && !name.toLowerCase().includes('placeholder') && prod.length > 2;
      })
      .map((l: any) => ({
        buyerName: (l.buyerName || l.companyName || l.buyer || 'UNKNOWN').trim(),
        country: (l.country || queryItem.region).trim(),
        productRequirement: (l.productRequirement || l.product || queryItem.subCategory).trim(),
        buyerContact: l.buyerContact || l.email || l.contact || 'PORTAL_INQUIRY',
        source: l.source || `LIVE_SEARCH_${queryItem.sector.toUpperCase().replace(/\s+/g, '_')}`,
        sector: queryItem.sector,
        commercialIntent: queryItem.intent,
        timestamp: new Date().toISOString()
      }));
  } catch (error) {
    console.error("[SCRAPER] Search discovery failed:", error);
    return [];
  }
}
