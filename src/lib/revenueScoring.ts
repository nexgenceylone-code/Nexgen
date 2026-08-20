
export interface RevenueOpportunity {
  id: string;
  product: string;
  company: string;
  country: string;
  confidenceScore: number;
  estimatedValue?: number;
  urgencyScore?: number; // 1-10
}

export interface ScoredOpportunity extends RevenueOpportunity {
  revenuePotentialScore: number;
  estimatedCommission: number;
}

export function calculateRevenueScore(opp: RevenueOpportunity): ScoredOpportunity {
  const estimatedValue = opp.estimatedValue || 0;
  // 5% Commission
  const estimatedCommission = estimatedValue * 0.05;
  
  // Score based on confidence (0-100) and urgency (1-10)
  // Confidence 0.6, Urgency 0.4
  const urgency = opp.urgencyScore || 5; // default 5
  const revenuePotentialScore = (opp.confidenceScore * 0.6) + (urgency * 4); // Urgency 1-10 -> 4-40
  
  return {
    ...opp,
    revenuePotentialScore,
    estimatedCommission
  };
}
