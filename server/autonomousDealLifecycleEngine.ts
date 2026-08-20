import { getMySQLPool } from "../src/lib/dualStorage";
import { CommunicationOrchestrator } from "./communication/communicationOrchestrator";
import { ContactIntelligenceService } from "./communication/contactIntelligenceService";
import { AIModelGateway, AITaskType, AIExecutionStatus } from "./AIModelGateway";
import crypto from 'crypto';

export enum DealStage {
  DISCOVERED = 'DISCOVERED',
  VERIFIED = 'VERIFIED',
  QUALIFIED = 'QUALIFIED',
  PRIORITIZED = 'PRIORITIZED',
  CONTACT_RESEARCH_PENDING = 'CONTACT_RESEARCH_PENDING',
  CONTACT_READY = 'CONTACT_READY',
  PROVIDER_AUTH_BLOCKED = 'PROVIDER_AUTH_BLOCKED',
  OUTREACH_READY = 'OUTREACH_READY',
  OUTREACH_SENT = 'OUTREACH_SENT',
  DELIVERY_CONFIRMED = 'DELIVERY_CONFIRMED',
  RESPONSE_PENDING = 'RESPONSE_PENDING',
  REPLY_RECEIVED = 'REPLY_RECEIVED',
  NEGOTIATION = 'NEGOTIATION',
  PAYMENT_READY = 'PAYMENT_READY',
  PAYMENT_PENDING = 'PAYMENT_PENDING',
  PAYMENT_SUCCEEDED = 'PAYMENT_SUCCEEDED',
  SETTLEMENT_PENDING = 'SETTLEMENT_PENDING',
  SETTLED = 'SETTLED',
  COMMISSION_RECORDED = 'COMMISSION_RECORDED',
  WON = 'WON',
  LOST = 'LOST',
  DISQUALIFIED = 'DISQUALIFIED',
  EXPIRED = 'EXPIRED',
  STALLED = 'STALLED'
}

export class AutonomousDealLifecycleEngine {
  private pool = getMySQLPool();

  async evaluateDeal(dealId: string): Promise<void> {
    console.log(`[LifecycleEngine] Evaluating deal: ${dealId}`);
    
    // 1. Fetch deal data from Cloud SQL
    const [rows] = await this.pool.execute(
      'SELECT * FROM autonomous_deal_lifecycle WHERE deal_id = ?',
      [dealId]
    );
    const deal = (rows as any[])[0];
    if (!deal) throw new Error(`Deal ${dealId} not found`);

    // 2. Use Gateway to decide next action
    const prompt = `Evaluate the following deal and determine the next business action.
    Deal: ${JSON.stringify(deal)}
    Current Stage: ${deal.current_stage}
    Available Stages: ${Object.values(DealStage).join(', ')}
    Return in structured JSON: { "decision": "PURSUE" | "WAIT" | "STALL", "nextStage": "...", "nextAction": "...", "reason": "...", "confidence": number }`;
    
    const response = await AIModelGateway.executeTask(AITaskType.DEAL_SCORING, prompt, dealId, true);
    
    if (response.status === AIExecutionStatus.QUOTA_LIMITED) {
        console.warn(`[LifecycleEngine] AI Model Gateway Quota Limited for deal ${dealId}. Setting state to CONTACT_RESEARCH_PENDING to avoid stopping unrelated deals if we are early, or leaving it.`);
        // We do not fail the deal. Just record and return.
        await this.pool.execute(
            'INSERT INTO deal_timeline (id, deal_id, event_type, title, description, timestamp) VALUES (?, ?, ?, ?, ?, NOW())',
            [crypto.randomUUID(), dealId, 'AI_QUOTA_LIMITED', 'AI_EVALUATION_DEFERRED', response.reason || null]
        );
        return;
    }

    if (!response.text) {
        console.warn(`[LifecycleEngine] Failed to get response from Gemini Gateway for deal ${dealId}.`);
        return;
    }

    const decision = JSON.parse(response.text!);
    console.log(`[LifecycleEngine] AI Decision:`, decision);

    // 3. Update Deal state
    const nextStage = decision.nextStage as string || 'VERIFIED';
    
    let finalStage = nextStage;
    
    // Check if we need to resolve contact details before proceeding to outreach
    const isOutreachOrBeyond = Object.values(DealStage).indexOf(nextStage as DealStage) >= Object.values(DealStage).indexOf(DealStage.CONTACT_READY);
    
    if (isOutreachOrBeyond) {
        // Evaluate contact
        const contactResult = await ContactIntelligenceService.evaluate(dealId);
        if (contactResult.status !== 'CONTACT_VERIFIED') {
             console.warn(`[LifecycleEngine] Contact missing or research failed for deal ${dealId}. Holding at CONTACT_RESEARCH_PENDING.`);
             finalStage = 'CONTACT_RESEARCH_PENDING';
        } else if (nextStage === 'CONTACT_READY' || finalStage === 'CONTACT_RESEARCH_PENDING') {
             finalStage = 'OUTREACH_READY';
        }
    } else {
        // If we are before CONTACT_READY, we don't strictly block it, but we could try to resolve it early.
        // For simplicity, we let it advance until it hits CONTACT_READY.
    }

    let confidenceVal = 0;
    if (typeof decision.confidence === 'number') {
        if (decision.confidence <= 1.0) {
            confidenceVal = Math.round(decision.confidence * 100);
        } else {
            confidenceVal = Math.round(decision.confidence);
        }
    } else if (typeof decision.confidence === 'string') {
        const parsed = parseFloat(decision.confidence);
        if (!isNaN(parsed)) {
            if (parsed <= 1.0) {
                confidenceVal = Math.round(parsed * 100);
            } else {
                confidenceVal = Math.round(parsed);
            }
        }
    }

    await this.pool.execute(
      'UPDATE autonomous_deal_lifecycle SET current_stage = ?, next_best_action = ?, action_reason = ?, confidence = ?, updated_at = NOW() WHERE deal_id = ?',
      [finalStage, decision.nextAction || null, decision.reason || null, confidenceVal, dealId]
    );

    // 4. If outreach is needed, trigger orchestrator
    if (finalStage === 'OUTREACH_READY') {
      // Fetch contact record
      const [contactData]: any = await this.pool.execute(
        'SELECT contact_value FROM autonomous_contact_intelligence WHERE deal_id = ?',
        [dealId]
      );
      const email = contactData[0]?.contact_value;
      
      if (email) {
          await CommunicationOrchestrator.initiateOutreach(dealId, {
            subject: "Commercial Opportunity with NexGen",
            body: "We have an opportunity that aligns with your requirements.",
            html: "<p>We have an opportunity that aligns with your requirements.</p>"
          }, email);
      }
    }

    // 4. Log to Timeline
    await this.pool.execute(
      'INSERT INTO deal_timeline (id, deal_id, event_type, title, description, timestamp) VALUES (?, ?, ?, ?, ?, NOW())',
      [crypto.randomUUID(), dealId, 'SCORED', 'AI_EVALUATION', decision.reason || ""]
    );
  }
}

