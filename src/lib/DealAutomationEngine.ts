import { AISalesAgent } from './AISalesAgent';
import { OfferGenerationService } from './OfferGenerationService';
import { DealCommunicationAssistant } from './DealCommunicationAssistant';
import { db } from '../db';
import { systemLogs } from '../db/schema';

export class DealAutomationEngine {
  static async analyzeAndSuggest(dealId: string) {
    const analysis = await AISalesAgent.analyzeDealLifecycle(dealId);
    return analysis;
  }

  static async prepareOfferDraft(dealId: string) {
    return await OfferGenerationService.generateDraft(dealId);
  }
  
  static async generateReports() {
    return await AISalesAgent.generateRecommendations();
  }

  static async logAutonomousAction(dealId: string, action: string, recommendation: string, userApproval: string) {
     await db.insert(systemLogs).values({
      type: 'AI_AUTONOMOUS_ACTION',
      message: `AI Action on Deal ${dealId}: ${action}`,
      metadata: JSON.stringify({ dealId, action, recommendation, userApproval, timestamp: new Date().toISOString() }),
    });
  }
}
