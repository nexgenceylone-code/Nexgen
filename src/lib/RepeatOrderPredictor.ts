import { db } from '../db';
import { users, deals, rfqs, systemLogs } from '../db/schema';
import { eq, or, and, desc } from 'drizzle-orm';
import { callGeminiSafe, cleanJsonResponse } from './geminiRateLimiter';
import { SecurityEventService } from './SecurityEventService';

export interface RepeatOrderPrediction {
  userId: string;
  email: string;
  companyName: string | null;
  reorderProbability: number; // 0-100
  suggestedTiming: string; // e.g., "In 15 Days", "Immediate", "Next Month"
  predictedCategory: string;
  recommendedActions: string[];
  insights: string;
}

export class RepeatOrderPredictor {
  /**
   * Predicts repeat orders for a specific customer
   */
  static async predictRepeatOrders(userEmail: string): Promise<RepeatOrderPrediction | null> {
    try {
      // 1. Fetch user info
      const userList = await db.select().from(users).where(eq(users.email, userEmail)).limit(1);
      if (userList.length === 0) return null;
      const user = userList[0];

      // 2. Fetch completed or payment pending deals (signifying successful transactions)
      const transactions = await db.select().from(deals).where(
        and(
          eq(deals.buyerEmail, userEmail),
          or(
            eq(deals.status, 'COMPLETED'),
            eq(deals.status, 'CLOSED'),
            eq(deals.status, 'PAYMENT_PENDING')
          )
        )
      ).orderBy(desc(deals.createdAt));

      // 3. Extract product categories and purchase times
      const purchaseDates = transactions.map(t => new Date(t.createdAt));
      const categories = transactions.map(t => t.productName || 'General Goods').filter(Boolean);
      
      // Calculate average purchase interval in days
      let avgIntervalDays = 45; // default benchmark
      if (purchaseDates.length >= 2) {
        // Chronological order for calculating intervals
        const sortedDates = [...purchaseDates].sort((a, b) => a.getTime() - b.getTime());
        let totalDiffDays = 0;
        for (let i = 1; i < sortedDates.length; i++) {
          const diffTime = sortedDates[i].getTime() - sortedDates[i - 1].getTime();
          totalDiffDays += diffTime / (1000 * 60 * 60 * 24);
        }
        avgIntervalDays = Math.round(totalDiffDays / (sortedDates.length - 1));
      }

      // Check seasonality (if orders tend to happen in the same month/quarter)
      const currentMonth = new Date().getMonth();
      let matchesSeasonality = false;
      if (purchaseDates.length > 0) {
        matchesSeasonality = purchaseDates.some(date => {
          const m = date.getMonth();
          return Math.abs(m - currentMonth) <= 1 || Math.abs(m - currentMonth) >= 11; // within 1 month
        });
      }

      // 4. Calculate a baseline reorder probability
      let reorderProbability = 10; // low baseline if no previous purchases
      
      if (transactions.length > 0) {
        reorderProbability = 30; // base probability for past purchasers
        
        // Frequent buyers get high base probability
        if (transactions.length >= 3) reorderProbability += 25;
        
        // If we are around the average interval time from the last purchase
        const lastPurchaseDate = purchaseDates[0];
        const daysSinceLastPurchase = Math.floor((Date.now() - lastPurchaseDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysSinceLastPurchase >= avgIntervalDays - 10 && daysSinceLastPurchase <= avgIntervalDays + 20) {
          reorderProbability += 30; // optimal purchase window
        } else if (daysSinceLastPurchase > avgIntervalDays + 20) {
          reorderProbability -= 15; // window passed, slightly colder lead
        }

        if (matchesSeasonality) reorderProbability += 15;
      }

      reorderProbability = Math.max(5, Math.min(95, reorderProbability)); // clamp 5-95%

      // Determine predicted category
      const predictedCategory = categories.length > 0 ? categories[0] : (user.productCategories || 'General B2B Goods');

      // Determine fallback timing
      let suggestedTiming = 'In 30 Days';
      if (transactions.length > 0) {
        const lastPurchaseDate = purchaseDates[0];
        const daysSinceLastPurchase = Math.floor((Date.now() - lastPurchaseDate.getTime()) / (1000 * 60 * 60 * 24));
        const daysUntilNextOrder = avgIntervalDays - daysSinceLastPurchase;

        if (daysUntilNextOrder <= 5) {
          suggestedTiming = 'Immediate';
        } else if (daysUntilNextOrder <= 15) {
          suggestedTiming = 'Next 14 Days';
        } else if (daysUntilNextOrder <= 45) {
          suggestedTiming = 'Next Month';
        } else {
          suggestedTiming = 'Quarterly';
        }
      }

      // 5. Query Gemini to refine predictions and suggest actions
      const prompt = `Analyze B2B buyer history and predict the next repeat purchase opportunity:
User Email: ${userEmail}
Company: ${user.companyName || 'N/A'}
Product Categories: ${user.productCategories || 'N/A'}

Transaction Context:
- Completed purchases (orders): ${transactions.length}
- Previous products purchased: ${categories.join(', ') || 'N/A'}
- Average purchase interval: ${avgIntervalDays} days
- Last purchase date: ${purchaseDates[0]?.toISOString() || 'No previous purchase'}
- Seasonality matching: ${matchesSeasonality ? 'YES' : 'NO'}
- Rules-based reorder probability: ${reorderProbability}%
- Default suggested timing: ${suggestedTiming}

Generate:
1. Reorder Probability (0-100)
2. Suggested Timing (e.g., "Immediate", "In 10 Days", "Next Month", "Quarterly")
3. Recommended Actions (array of strings, max 3)
4. AI Prediction Insights (explaining the seasonality, frequency, or interval logic in 2 sentences)

Return your response strictly in the following JSON format without any markdown backticks or explaining text:
{
  "reorderProbability": 75,
  "suggestedTiming": "Next 14 Days",
  "recommendedActions": ["Action 1", "Action 2"],
  "insights": "Insight text here"
}`;

      const systemPrompt = "You are the NEXGEN AI Retention & Order Predictor. You optimize repeat B2B ordering and trade conversion.";
      let aiResponseObj = {
        reorderProbability,
        suggestedTiming,
        recommendedActions: [
          'Send personalized stock re-order reminders via email',
          'Coordinate supplier discount incentives for repeat purchase',
          'Highlight matching active RFQs in their category'
        ],
        insights: transactions.length > 0
          ? `Buyer has a transaction interval of ${avgIntervalDays} days. They are approaching their typical purchasing window for ${predictedCategory}.`
          : `No transaction history recorded yet. Advise initial onboarding and profile verification to kickstart purchase intent.`
      };

      try {
        const aiResponse = await callGeminiSafe(prompt, systemPrompt, 'gemini-3.5-flash', 3, { priority: 3 });
        if (aiResponse) {
          const cleaned = cleanJsonResponse(aiResponse);
          if (cleaned) {
            const parsed = JSON.parse(cleaned);
            if (parsed && typeof parsed.reorderProbability === 'number') {
              aiResponseObj = {
                reorderProbability: parsed.reorderProbability,
                suggestedTiming: parsed.suggestedTiming,
                recommendedActions: parsed.recommendedActions || [],
                insights: parsed.insights
              };
            }
          }
        }
      } catch (geminiError) {
        console.error('[RepeatOrderPredictor] Gemini error, using fallback predictions:', geminiError);
      }

      // 6. Security & Audit Logs
      await SecurityEventService.logEvent(
        'REORDER_PREDICTION_GENERATED',
        'GEMINI',
        user.id,
        'INFO',
        `Generated repeat order prediction for ${userEmail}. Probability: ${aiResponseObj.reorderProbability}%, Timing: ${aiResponseObj.suggestedTiming}`
      );

      await db.insert(systemLogs).values({
        type: 'REPEAT_ORDER_PREDICTOR',
        message: `Calculated repeat purchase prediction for ${userEmail} with ${aiResponseObj.reorderProbability}% probability.`,
        userId: user.id,
        metadata: JSON.stringify({
          email: userEmail,
          reorderProbability: aiResponseObj.reorderProbability,
          suggestedTiming: aiResponseObj.suggestedTiming,
          transactionCount: transactions.length,
          avgIntervalDays
        })
      });

      return {
        userId: user.id,
        email: user.email,
        companyName: user.companyName,
        reorderProbability: aiResponseObj.reorderProbability,
        suggestedTiming: aiResponseObj.suggestedTiming,
        predictedCategory,
        recommendedActions: aiResponseObj.recommendedActions,
        insights: aiResponseObj.insights
      };

    } catch (err) {
      console.error('[RepeatOrderPredictor] Error in predictRepeatOrders:', err);
      return null;
    }
  }

  /**
   * Predicts repeat orders for all buyers
   */
  static async getAllRepeatOrderPredictions(): Promise<RepeatOrderPrediction[]> {
    try {
      const allBuyers = await db.select().from(users).where(eq(users.role, 'buyer')).limit(50);
      
      // If there are no buyers yet, try checking all users in case they act as buyers
      const usersToAnalyze = allBuyers.length > 0 ? allBuyers : await db.select().from(users).limit(50);
      
      const results: RepeatOrderPrediction[] = [];
      for (const u of usersToAnalyze) {
        const res = await this.predictRepeatOrders(u.email);
        if (res) {
          results.push(res);
        }
      }

      return results;
    } catch (err) {
      console.error('[RepeatOrderPredictor] Error in getAllRepeatOrderPredictions:', err);
      return [];
    }
  }
}
