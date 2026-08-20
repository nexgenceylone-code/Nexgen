import { analyzeGlobalTradeOpportunity, rankSupplierByMatchScore } from './tradeIntelligence';

export async function runAIPredictiveScout(input?: any) {
  console.log("[INTELLIGENCE] AI Predictive Scout disabled to ensure only real market deals are discovered.");
  return []; 
}

export async function getIntelligentMatchSuggestions(rfq: any, suppliers: any[]) {
  // Combine trade intelligence with scoring logic
  const analysis = await analyzeGlobalTradeOpportunity(`Find best matches for ${rfq.productRequirement} from ${suppliers.length} suppliers.`);
  
  // Use rankSupplierByMatchScore for better scoring
  const scored = suppliers.map(s => ({
    ...s,
    matchScore: rankSupplierByMatchScore(s, rfq)
  })).sort((a, b) => b.matchScore - a.matchScore);

  return {
    analysis,
    topMatches: scored
  };
}
