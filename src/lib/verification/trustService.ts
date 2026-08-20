
export interface TrustScoreFactors {
    isVerified: boolean;
    hasProfileName: boolean;
    hasCountry: boolean;
    isRecent: boolean;
}

export interface TrustScoreResult {
    supplierId: string;
    trustScore: number;
    trustLevel: 'EXCELLENT' | 'GOOD' | 'MODERATE' | 'LOW';
    factors: TrustScoreFactors;
    warnings: string[];
}

export function calculateTrustScore(supplier: any): TrustScoreResult {
    let score = 0;
    const factors: TrustScoreFactors = {
        isVerified: !!supplier.isVerified,
        hasProfileName: !!supplier.companyName,
        hasCountry: !!supplier.country,
        isRecent: false,
    };

    if (factors.isVerified) score += 50;
    if (factors.hasProfileName) score += 20;
    if (factors.hasCountry) score += 20;

    // Check if created recently (within last 30 days)
    if (supplier.createdAt) {
        const createdDate = new Date(supplier.createdAt);
        const now = new Date();
        const diffInDays = (now.getTime() - createdDate.getTime()) / (1000 * 3600 * 24);
        if (diffInDays < 30) {
            factors.isRecent = true;
            // Penalize new suppliers slightly
            score -= 10;
        } else {
            score += 10;
        }
    }

    const warnings: string[] = [];
    if (!factors.isVerified) warnings.push("Supplier verification pending.");
    if (!factors.hasProfileName) warnings.push("Missing company name.");
    if (!factors.hasCountry) warnings.push("Missing country information.");
    if (factors.isRecent) warnings.push("New supplier account, limited history.");

    let level: TrustScoreResult['trustLevel'] = 'LOW';
    if (score >= 80) level = 'EXCELLENT';
    else if (score >= 60) level = 'GOOD';
    else if (score >= 40) level = 'MODERATE';

    return {
        supplierId: supplier.id || 'unknown',
        trustScore: Math.max(0, Math.min(100, score)),
        trustLevel: level,
        factors,
        warnings
    };
}
