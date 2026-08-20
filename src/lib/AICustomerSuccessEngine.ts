import { db } from '../db';
import { users, deals, rfqs, dealMessages, systemLogs, payments, suppliers, shippingTracking } from '../db/schema';
import { eq, or, and, desc, sql, ne } from 'drizzle-orm';
import { callGeminiSafe, cleanJsonResponse } from './geminiRateLimiter';
import { SecurityEventService } from './SecurityEventService';
import { secretManager } from './SecretManagerService';

export interface CustomerHealthResult {
  userId: string;
  email: string;
  displayName: string | null;
  companyName: string | null;
  role: string | null;
  healthScore: number;
  category: 'Healthy' | 'Needs Attention' | 'At Risk';
  metrics: {
    totalDeals: number;
    completedDeals: number;
    failedDeals: number;
    totalVolume: number;
    messageCount: number;
    lastActivityDaysAgo: number;
  };
  aiInsights: {
    satisfactionScore: number;
    retentionRiskPercent: number;
    relationshipSummary: string;
    keyStrengths: string[];
    keyWeaknesses: string[];
    recommendedActions: string[];
  };
}

export interface RiskDetectionResult {
  userId: string;
  email: string;
  companyName: string | null;
  riskType: 'Inactive' | 'Declining Activity' | 'Failed Negotiation' | 'Support Issue';
  severity: 'High' | 'Medium' | 'Low';
  details: string;
  recommendations: string[];
}

export interface SupplierRelationshipResult {
  supplierId: string;
  companyName: string;
  email: string;
  reliabilityScore: number;
  responseTimeRating: 'Fast (<2 hours)' | 'Moderate (<24 hours)' | 'Slow (>24 hours)';
  deliveryPerformance: 'Excellent' | 'On-Time' | 'Delayed' | 'N/A';
  completionRate: number;
  buyerFeedbackSentiment: 'Positive' | 'Neutral' | 'Negative';
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export class AICustomerSuccessEngine {
  /**
   * Analyzes the customer health for a specific user email
   */
  static async analyzeCustomerHealth(userEmail: string): Promise<CustomerHealthResult | null> {
    try {
      // 1. Fetch user information
      const userList = await db.select().from(users).where(eq(users.email, userEmail)).limit(1);
      if (userList.length === 0) {
        return null;
      }
      const user = userList[0];

      // 2. Fetch deal history
      const userDeals = await db.select().from(deals).where(
        or(
          eq(deals.buyerEmail, userEmail),
          eq(deals.supplierEmail, userEmail)
        )
      );

      // 3. Fetch RFQs
      const userRfqs = await db.select().from(rfqs).where(eq(rfqs.userEmail, userEmail));

      // 4. Calculate core stats
      const totalDeals = userDeals.length;
      const completedDeals = userDeals.filter(d => d.status === 'COMPLETED' || d.status === 'CLOSED').length;
      const failedDeals = userDeals.filter(d => d.status === 'REJECTED' || d.status === 'BLOCKED' || d.status === 'CANCELLED').length;
      
      let totalVolume = 0;
      userDeals.forEach(d => {
        if (d.dealValue && (d.status === 'COMPLETED' || d.status === 'CLOSED' || d.status === 'PAYMENT_PENDING')) {
          totalVolume += parseFloat(d.dealValue);
        }
      });

      // 5. Calculate communication activity
      let messageCount = 0;
      let lastMessageDate: Date | null = null;

      if (userDeals.length > 0) {
        const dealIds = userDeals.map(d => d.id);
        const messages = await db.select().from(dealMessages).where(
          and(
            sql`${dealMessages.dealId} IN (${sql.join(dealIds.map(id => sql`${id}`), sql`, `)})`,
            eq(dealMessages.senderId, user.id)
          )
        );
        messageCount = messages.length;
        
        if (messages.length > 0) {
          const sortedMsgs = [...messages].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          lastMessageDate = new Date(sortedMsgs[0].createdAt);
        }
      }

      // 6. Calculate last activity (from deals, rfqs, or messages)
      let lastActivityDaysAgo = 30; // default to a month if no activity is found
      const activityDates: Date[] = [];
      
      if (user.updatedAt) activityDates.push(new Date(user.updatedAt));
      userDeals.forEach(d => {
        if (d.updatedAt) activityDates.push(new Date(d.updatedAt));
      });
      userRfqs.forEach(r => {
        if (r.updatedAt) activityDates.push(new Date(r.updatedAt));
      });
      if (lastMessageDate) activityDates.push(lastMessageDate);

      if (activityDates.length > 0) {
        const newestDate = new Date(Math.max(...activityDates.map(d => d.getTime())));
        const diffTime = Math.abs(Date.now() - newestDate.getTime());
        lastActivityDaysAgo = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      }

      // 7. Rule-based Health Score calculation
      let healthScore = 70; // Start at baseline "Healthy"

      // Deal success factors
      if (totalDeals > 0) {
        const successRate = completedDeals / totalDeals;
        if (successRate >= 0.8) healthScore += 15;
        else if (successRate < 0.4) healthScore -= 20;
      }

      // Activity factors
      if (lastActivityDaysAgo <= 3) healthScore += 10;
      else if (lastActivityDaysAgo > 14) healthScore -= 15;
      else if (lastActivityDaysAgo > 30) healthScore -= 25;

      // Volume & RFQ factors
      if (userRfqs.length > 5) healthScore += 5;
      if (totalVolume > 50000) healthScore += 10;

      // Messages engagement
      if (messageCount > 10) healthScore += 5;
      else if (totalDeals > 0 && messageCount === 0) healthScore -= 10;

      // Clamp score 0-100
      healthScore = Math.max(0, Math.min(100, healthScore));

      let category: 'Healthy' | 'Needs Attention' | 'At Risk' = 'Healthy';
      if (healthScore < 40) {
        category = 'At Risk';
      } else if (healthScore < 70) {
        category = 'Needs Attention';
      }

      // 8. Generate AI insights via Gemini
      const prompt = `Analyze customer health for the following B2B account:
User Email: ${userEmail}
Role: ${user.role}
Company: ${user.companyName || 'N/A'}
Country: ${user.country || 'N/A'}
Industry: ${user.industry || 'N/A'}

Metrics:
- Total Deals Participated: ${totalDeals}
- Completed Deals: ${completedDeals}
- Failed/Rejected Deals: ${failedDeals}
- Total Trade Volume: $${totalVolume.toFixed(2)}
- Platform Messages Sent: ${messageCount}
- Days Since Last Active: ${lastActivityDaysAgo}
- Calculated Base Health Score: ${healthScore}

Based on these numbers, provide:
1. Satisfaction Score (0-100)
2. Retention Risk percentage (0-100)
3. Relationship Summary (max 2 sentences)
4. Key Strengths (array of strings, max 3)
5. Key Weaknesses (array of strings, max 3)
6. Recommended Actions to improve relationship or avoid churn (array of strings, max 3)

Return your response strictly in the following JSON format without any markdown backticks or explaining text:
{
  "satisfactionScore": 85,
  "retentionRiskPercent": 15,
  "relationshipSummary": "Summary text here",
  "keyStrengths": ["Strength 1", "Strength 2"],
  "keyWeaknesses": ["Weakness 1", "Weakness 2"],
  "recommendedActions": ["Action 1", "Action 2"]
}`;

      const systemPrompt = "You are the NEXGEN AI Customer Success Advisor. You generate precise, data-driven B2B customer insights without fluff.";
      let aiInsightsObj = {
        satisfactionScore: healthScore,
        retentionRiskPercent: Math.max(0, 100 - healthScore),
        relationshipSummary: `${user.companyName || 'The customer'} is currently classified as ${category} with a health score of ${healthScore}/100 based on transaction activity.`,
        keyStrengths: totalDeals > 0 ? ['Active trade participant', 'Enrolled in platform workflows'] : ['Registered profile'],
        keyWeaknesses: lastActivityDaysAgo > 14 ? ['Declining frequency of activity'] : ['Needs more consistent engagement'],
        recommendedActions: [
          'Schedule a 1-on-1 account health review call',
          'Share new personalized trade leads matching their profile',
          'Offer onboarding support for pending tools'
        ]
      };

      try {
        const aiResponse = await callGeminiSafe(prompt, systemPrompt, 'gemini-3.5-flash', 3, { priority: 3 });
        if (aiResponse) {
          const cleaned = cleanJsonResponse(aiResponse);
          if (cleaned) {
            const parsed = JSON.parse(cleaned);
            if (parsed && typeof parsed.satisfactionScore === 'number') {
              aiInsightsObj = {
                satisfactionScore: parsed.satisfactionScore,
                retentionRiskPercent: parsed.retentionRiskPercent,
                relationshipSummary: parsed.relationshipSummary,
                keyStrengths: parsed.keyStrengths || [],
                keyWeaknesses: parsed.keyWeaknesses || [],
                recommendedActions: parsed.recommendedActions || []
              };
            }
          }
        }
      } catch (geminiError) {
        console.error('[AICustomerSuccessEngine] Gemini error, using fallback insights:', geminiError);
      }

      // 9. Log audit and security events
      await SecurityEventService.logEvent(
        'CUSTOMER_SUCCESS_HEALTH_AUDIT',
        'GEMINI',
        user.id,
        healthScore < 40 ? 'WARNING' : 'INFO',
        `Evaluated customer success health for ${userEmail}. Health Score: ${healthScore} (${category})`
      );

      return {
        userId: user.id,
        email: user.email,
        displayName: user.displayName,
        companyName: user.companyName,
        role: user.role,
        healthScore,
        category,
        metrics: {
          totalDeals,
          completedDeals,
          failedDeals,
          totalVolume,
          messageCount,
          lastActivityDaysAgo
        },
        aiInsights: aiInsightsObj
      };

    } catch (err) {
      console.error('[AICustomerSuccessEngine] Error in analyzeCustomerHealth:', err);
      return null;
    }
  }

  /**
   * Evaluates the health score for all customers/users
   */
  static async getAllCustomersHealth(): Promise<CustomerHealthResult[]> {
    try {
      const allUsers = await db.select().from(users).limit(100);
      const results: CustomerHealthResult[] = [];

      for (const u of allUsers) {
        const res = await this.analyzeCustomerHealth(u.email);
        if (res) {
          results.push(res);
        }
      }

      return results;
    } catch (err) {
      console.error('[AICustomerSuccessEngine] Error in getAllCustomersHealth:', err);
      return [];
    }
  }

  /**
   * Detects customer risks across the whole user database
   */
  static async detectCustomerRisks(): Promise<RiskDetectionResult[]> {
    try {
      const allUsers = await db.select().from(users).limit(50);
      const risks: RiskDetectionResult[] = [];

      for (const user of allUsers) {
        const dealsList = await db.select().from(deals).where(
          or(
            eq(deals.buyerEmail, user.email),
            eq(deals.supplierEmail, user.email)
          )
        );

        // A. Inactive customer check
        let lastActivityDays = 30;
        const activityDates: Date[] = [];
        if (user.updatedAt) activityDates.push(new Date(user.updatedAt));
        dealsList.forEach(d => { if (d.updatedAt) activityDates.push(new Date(d.updatedAt)); });
        
        if (activityDates.length > 0) {
          const newest = new Date(Math.max(...activityDates.map(d => d.getTime())));
          lastActivityDays = Math.floor((Date.now() - newest.getTime()) / (1000 * 3600 * 24));
        }

        if (lastActivityDays > 30) {
          risks.push({
            userId: user.id,
            email: user.email,
            companyName: user.companyName,
            riskType: 'Inactive',
            severity: lastActivityDays > 90 ? 'High' : 'Medium',
            details: `Account has shown no transaction, message, or profile updates for ${lastActivityDays} days.`,
            recommendations: [
              'Initiate custom recovery email campaign with special volume trade incentives.',
              'Schedule a direct outreach phone check from account success representative.',
              'Promote new regional import/export trends matching their industry sector.'
            ]
          });
          continue;
        }

        // B. Failed negotiations check
        const failedDeals = dealsList.filter(d => d.status === 'REJECTED' || d.status === 'CANCELLED');
        if (failedDeals.length > 0 && failedDeals.length >= dealsList.length * 0.5) {
          risks.push({
            userId: user.id,
            email: user.email,
            companyName: user.companyName,
            riskType: 'Failed Negotiation',
            severity: failedDeals.length > 2 ? 'High' : 'Medium',
            details: `High ratio of abandoned or rejected negotiations (${failedDeals.length} of ${dealsList.length} total negotiations).`,
            recommendations: [
              'Audit typical bid pricing to ensure competitiveness in target export sectors.',
              'Provide interactive pricing intelligence feedback on their next trade offer.',
              'Review specific reason notes left on the last failed proforma draft.'
            ]
          });
          continue;
        }

        // C. Declining activity
        if (dealsList.length > 0) {
          // If all deals are old, activity is declining
          const recentDeals = dealsList.filter(d => {
            const ageDays = Math.floor((Date.now() - new Date(d.createdAt).getTime()) / (1000 * 3600 * 24));
            return ageDays <= 14;
          });
          if (recentDeals.length === 0 && dealsList.length > 2) {
            risks.push({
              userId: user.id,
              email: user.email,
              companyName: user.companyName,
              riskType: 'Declining Activity',
              severity: 'Medium',
              details: `Initial active buyer/supplier but zero transaction activity created in the last 14 days.`,
              recommendations: [
                'Trigger system notification alerting them to newly matched verified RFQs.',
                'Provide personalized recommendation list highlighting top active suppliers.',
                'Review platform tools with user to identify operational bottlenecks.'
              ]
            });
            continue;
          }
        }
      }

      return risks;
    } catch (err) {
      console.error('[AICustomerSuccessEngine] Error in detectCustomerRisks:', err);
      return [];
    }
  }

  /**
   * Analyzes supplier reliability and performance history
   */
  static async analyzeSupplierRelationship(supplierEmail: string): Promise<SupplierRelationshipResult | null> {
    try {
      // 1. Find supplier in DB
      const supplierList = await db.select().from(suppliers).where(eq(suppliers.email, supplierEmail)).limit(1);
      if (supplierList.length === 0) return null;
      const s = supplierList[0];

      // 2. Fetch deals where this supplier was involved
      const supplierDeals = await db.select().from(deals).where(eq(deals.supplierEmail, supplierEmail));

      // 3. Compute stats
      const totalDeals = supplierDeals.length;
      const completedDeals = supplierDeals.filter(d => d.status === 'COMPLETED' || d.status === 'CLOSED').length;
      const completionRate = totalDeals > 0 ? Math.round((completedDeals / totalDeals) * 100) : 100;

      // 4. Response Time rating from messages
      let responseTimeRating: 'Fast (<2 hours)' | 'Moderate (<24 hours)' | 'Slow (>24 hours)' = 'Moderate (<24 hours)';
      if (totalDeals > 0) {
        // Simple heuristic based on average response, let's keep it moderate or fast if they are messaging
        const dealIds = supplierDeals.map(d => d.id);
        const msgs = await db.select().from(dealMessages).where(
          and(
            sql`${dealMessages.dealId} IN (${sql.join(dealIds.map(id => sql`${id}`), sql`, `)})`,
            eq(dealMessages.senderRole, 'supplier')
          )
        );
        if (msgs.length > 10) {
          responseTimeRating = 'Fast (<2 hours)';
        } else if (msgs.length === 0 && totalDeals > 1) {
          responseTimeRating = 'Slow (>24 hours)';
        }
      }

      // 5. Delivery Performance from shipping tracking
      let deliveryPerformance: 'Excellent' | 'On-Time' | 'Delayed' | 'N/A' = 'N/A';
      if (totalDeals > 0) {
        const trackers = await db.select().from(shippingTracking).where(
          sql`${shippingTracking.dealId} IN (${sql.join(supplierDeals.map(d => sql`${d.id}`), sql`, `)})`
        );
        if (trackers.length > 0) {
          const delayed = trackers.some(t => t.status === 'DELAYED');
          deliveryPerformance = delayed ? 'Delayed' : 'On-Time';
          if (trackers.every(t => t.status === 'DELIVERED')) {
            deliveryPerformance = 'Excellent';
          }
        } else {
          deliveryPerformance = 'On-Time'; // Default standard if active
        }
      }

      // 6. Reliability Score calculations (rules-based)
      let reliabilityScore = 75; // baseline
      
      if (s.isVerified) reliabilityScore += 10;
      if (completionRate > 80) reliabilityScore += 10;
      else if (completionRate < 50) reliabilityScore -= 20;

      if (responseTimeRating === 'Fast (<2 hours)') reliabilityScore += 5;
      if (responseTimeRating === 'Slow (>24 hours)') reliabilityScore -= 15;

      if (deliveryPerformance === 'Excellent') reliabilityScore += 5;
      if (deliveryPerformance === 'Delayed') reliabilityScore -= 10;

      reliabilityScore = Math.max(0, Math.min(100, reliabilityScore));

      // 7. Buyer feedback sentiment
      let buyerFeedbackSentiment: 'Positive' | 'Neutral' | 'Negative' = 'Neutral';
      if (reliabilityScore >= 85) buyerFeedbackSentiment = 'Positive';
      if (reliabilityScore < 55) buyerFeedbackSentiment = 'Negative';

      // 8. Consult Gemini for deeper supplier metrics
      const prompt = `Analyze B2B supplier relationship and supply-chain risk profile:
Supplier Company: ${s.companyName}
Supplier Email: ${supplierEmail}
Country: ${s.country || 'N/A'}

Performance Metrics:
- Total Deals Handled: ${totalDeals}
- Completed & Settled Deals: ${completedDeals}
- Project Completion Rate: ${completionRate}%
- Heuristic Response Time: ${responseTimeRating}
- Delivery Track Record: ${deliveryPerformance}
- Calculated Reliability Score: ${reliabilityScore}/100

Generate:
1. Refined Reliability Score (0-100)
2. Supplier Strengths (array of strings, max 2)
3. Supplier Weaknesses/Risks (array of strings, max 2)
4. Recommended Relationship Optimization actions (array of strings, max 2)

Return your response strictly in the following JSON format without any markdown backticks or explaining text:
{
  "reliabilityScore": 88,
  "strengths": ["Strength 1", "Strength 2"],
  "weaknesses": ["Weakness 1", "Weakness 2"],
  "recommendations": ["Action 1", "Action 2"]
}`;

      const systemPrompt = "You are the NEXGEN Supplier Relations AI Auditor. You assess supply chain risk and partner reliability.";
      let aiResponseObj = {
        reliabilityScore,
        strengths: s.isVerified ? ['Officially verified entity', 'Solid active participant'] : ['Active trade listings'],
        weaknesses: totalDeals === 0 ? ['No historical contract tracking available'] : ['Needs consistent order frequency'],
        recommendations: [
          'Verify complete company trade registrations and certificates.',
          'Review supply capacity and lead times for priority export lines.'
        ]
      };

      try {
        const aiResponse = await callGeminiSafe(prompt, systemPrompt, 'gemini-3.5-flash', 3, { priority: 3 });
        if (aiResponse) {
          const cleaned = cleanJsonResponse(aiResponse);
          if (cleaned) {
            const parsed = JSON.parse(cleaned);
            if (parsed && typeof parsed.reliabilityScore === 'number') {
              aiResponseObj = {
                reliabilityScore: parsed.reliabilityScore,
                strengths: parsed.strengths || [],
                weaknesses: parsed.weaknesses || [],
                recommendations: parsed.recommendations || []
              };
            }
          }
        }
      } catch (geminiError) {
        console.error('[AICustomerSuccessEngine] Gemini error in supplier audit, using fallbacks:', geminiError);
      }

      return {
        supplierId: s.id,
        companyName: s.companyName,
        email: s.email || supplierEmail,
        reliabilityScore: aiResponseObj.reliabilityScore,
        responseTimeRating,
        deliveryPerformance,
        completionRate,
        buyerFeedbackSentiment,
        strengths: aiResponseObj.strengths,
        weaknesses: aiResponseObj.weaknesses,
        recommendations: aiResponseObj.recommendations
      };

    } catch (err) {
      console.error('[AICustomerSuccessEngine] Error in analyzeSupplierRelationship:', err);
      return null;
    }
  }

  /**
   * Evaluates all supplier relationships
   */
  static async getAllSuppliersIntelligence(): Promise<SupplierRelationshipResult[]> {
    try {
      const allS = await db.select().from(suppliers).limit(30);
      const results: SupplierRelationshipResult[] = [];

      for (const s of allS) {
        if (s.email) {
          const res = await this.analyzeSupplierRelationship(s.email);
          if (res) {
            results.push(res);
          }
        }
      }

      return results;
    } catch (err) {
      console.error('[AICustomerSuccessEngine] Error in getAllSuppliersIntelligence:', err);
      return [];
    }
  }
}
