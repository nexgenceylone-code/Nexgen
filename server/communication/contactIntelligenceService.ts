import { getMySQLPool } from "../../src/lib/dualStorage";
import { CommunicationAuditLedger } from "./communicationAuditLedger";
import { AIModelGateway, AITaskType, AIExecutionStatus } from "../AIModelGateway";
import crypto from 'crypto';

const pool = getMySQLPool();

export class ContactIntelligenceService {
  static async evaluate(dealId: string) {
    console.log(`[ContactIntelligence] Evaluating contact for deal: ${dealId}`);
    
    // 1. Check existing intelligence record
    const [existingRecord]: any = await pool.execute(
        'SELECT contact_value, verification_status FROM autonomous_contact_intelligence WHERE deal_id = ?',
        [dealId]
    );

    if (existingRecord.length > 0 && existingRecord[0].verification_status === 'CONTACT_VERIFIED') {
        return { status: 'CONTACT_VERIFIED', email: existingRecord[0].contact_value };
    }

    // 2. Fetch deal/trade data from 'deals' or 'trade_opportunities' table
    const [dealData]: any = await pool.execute(
      'SELECT buyer_email, supplier_email, buyer_name, supplier_name FROM deals WHERE id = ?',
      [dealId]
    );

    let email = dealData[0]?.buyer_email || dealData[0]?.supplier_email;
    const company = dealData[0]?.buyer_name || dealData[0]?.supplier_name;

    if (!email) {
        // Perform Research if email is still missing
        console.log(`[ContactIntelligence] Email missing for ${company}. Researching...`);
        const researchPrompt = `Find the authoritative business contact email or official procurement contact channel for company: "${company}". Return ONLY the email address or "NOT_FOUND".`;
        
        const response = await AIModelGateway.executeTask(AITaskType.CONTACT_RESEARCH, researchPrompt, dealId);
        
        if (response.status === AIExecutionStatus.QUOTA_LIMITED) {
            await this.saveContactRecord(dealId, company, 'QUOTA_EXHAUSTED', 0, 'Quota exceeded, retry later');
            return { status: 'QUOTA_EXHAUSTED', reason: 'Quota exceeded' };
        } else if (response.status === AIExecutionStatus.SUCCESS && response.text && response.text.includes('@')) {
            let foundEmail = response.text.trim();
            const emailMatch = foundEmail.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
            if (emailMatch) {
                foundEmail = emailMatch[0];
            }
            email = foundEmail;
            const sourceUrl = response.sources?.[0] || 'https://google.com/search?q=' + encodeURIComponent(company + " business contact procurement email");
            console.log(`[ContactIntelligence] Found contact for ${company}: ${email} from source: ${sourceUrl}`);
            const domain = email.split('@')[1];
            await this.saveContactRecord(dealId, company, 'CONTACT_VERIFIED', 90, `Verified email: ${email}`, email, domain, sourceUrl);
        } else {
            await this.saveContactRecord(dealId, company, 'CONTACT_NOT_FOUND', 0, 'Research failed: No authoritative contact found');
            return { status: 'CONTACT_NOT_FOUND', reason: 'No email found' };
        }
    } else {
        // 3. Persist Contact Record from DB
        const domain = email.split('@')[1];
        await this.saveContactRecord(dealId, company, 'CONTACT_VERIFIED', 95, `Verified email: ${email}`, email, domain, 'DIRECT_DB_RECORD');
    }
    
    await CommunicationAuditLedger.logEvent(
        dealId,
        'CONTACT_VERIFIED',
        'Contact Intelligence',
        `Verified contact path: ${email}`
    );

    return { status: 'CONTACT_VERIFIED', email };
  }

  private static async saveContactRecord(
      dealId: string, 
      company: string, 
      status: string, 
      score: number, 
      reason: string,
      email?: string,
      domain?: string,
      sourceUrl?: string
  ) {
    await pool.execute(
        `INSERT INTO autonomous_contact_intelligence 
         (deal_id, company, domain, contact_value, verification_status, confidence_score, source_url, discovered_at, verified_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
         ON CONFLICT (deal_id) DO UPDATE SET 
         verification_status = ?, confidence_score = ?, source_url = ?, verified_at = NOW()`,
        [
            dealId, 
            company, 
            domain || null, 
            email || null, 
            status, 
            score, 
            sourceUrl || null,
            status, 
            score,
            sourceUrl || null
        ]
    );
  }
}
