import { db } from '../db';
import { deals, rfqs, dealMessages, dealActivityLogs, commissions, payments } from '../db/schema';
import { eq, inArray, and, gte, sql, desc, isNull, sql as dSql } from 'drizzle-orm';
import crypto from 'crypto';

export interface DealAnalysis {
  dealId: string;
  status: string;
  daysInStatus: number;
  priorityScore: number;
  isStuck: boolean;
  missingResponseFrom: 'BUYER' | 'SUPPLIER' | 'NONE';
  value: number;
}

export class RevenueOptimizationService {
  static async analyzeActiveDeals(): Promise<DealAnalysis[]> {
    // 1. Fetch all active deals
    const activeDeals = await db.select().from(deals).where(
      inArray(deals.status, ['MATCHED', 'NEGOTIATION', 'CONTRACT_PENDING', 'PAYMENT_PENDING', 'OPEN'])
    );

    const analysis: DealAnalysis[] = [];

    for (const deal of activeDeals) {
      const updatedAt = new Date(deal.updatedAt);
      const now = new Date();
      const daysInStatus = Math.floor((now.getTime() - updatedAt.getTime()) / (1000 * 3600 * 24));
      
      const isStuck = daysInStatus > 3;

      let missingResponseFrom: 'BUYER' | 'SUPPLIER' | 'NONE' = 'NONE';
      if (isStuck) {
        // Find last message to determine who needs to reply
        const messages = await db.select().from(dealMessages)
          .where(eq(dealMessages.dealId, deal.id))
          .orderBy(desc(dealMessages.createdAt))
          .limit(1);

        if (messages.length > 0) {
          const lastMsg = messages[0];
          missingResponseFrom = lastMsg.senderRole.toLowerCase() === 'buyer' ? 'SUPPLIER' : 'BUYER';
        } else {
           missingResponseFrom = 'SUPPLIER'; // default to supplier if no messages
        }
      }

      // Priority Score Calculation
      const priorityScore = this.calculatePriorityScore(deal.dealValue ? parseFloat(deal.dealValue) : 0, deal.status, daysInStatus);

      analysis.push({
        dealId: deal.id,
        status: deal.status || 'OPEN',
        daysInStatus,
        priorityScore,
        isStuck,
        missingResponseFrom,
        value: deal.dealValue ? parseFloat(deal.dealValue) : 0
      });
    }

    return analysis.sort((a, b) => b.priorityScore - a.priorityScore);
  }

  // 7. High Value Deal Priority Engine
  static calculatePriorityScore(dealValue: number, status: string | null, daysInStatus: number): number {
    let score = 50; // base score
    
    // Value factor (up to 30 points)
    if (dealValue > 100000) score += 30;
    else if (dealValue > 50000) score += 20;
    else if (dealValue > 10000) score += 10;
    else if (dealValue > 1000) score += 5;

    // Status momentum (up to 20 points)
    if (status === 'PAYMENT_PENDING') score += 20;
    else if (status === 'CONTRACT_PENDING') score += 15;
    else if (status === 'NEGOTIATION') score += 10;
    else if (status === 'MATCHED') score += 5;

    // Response speed penalty
    if (daysInStatus > 7) score -= 15;
    else if (daysInStatus > 3) score -= 5;

    return Math.max(0, Math.min(100, score)); // clamp 0-100
  }

  static async getRevenueForecast() {
    const activeDeals = await db.select().from(deals).where(
      inArray(deals.status, ['MATCHED', 'NEGOTIATION', 'CONTRACT_PENDING', 'PAYMENT_PENDING'])
    );

    let totalPipeline = 0;
    let expectedRevenue = 0;

    activeDeals.forEach(deal => {
      const val = parseFloat(deal.dealValue || '0');
      const commissionRate = parseFloat(deal.commissionRate || '0.05');
      totalPipeline += val;

      let probability = 0.1;
      if (deal.status === 'PAYMENT_PENDING') probability = 0.9;
      else if (deal.status === 'CONTRACT_PENDING') probability = 0.6;
      else if (deal.status === 'NEGOTIATION') probability = 0.3;
      else if (deal.status === 'MATCHED') probability = 0.15;

      expectedRevenue += val * commissionRate * probability;
    });

    return {
      totalPipeline,
      expectedRevenue
    };
  }
}
