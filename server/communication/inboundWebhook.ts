import { getMySQLPool } from "../../src/lib/dualStorage";
import { AIModelGateway, AITaskType, AIExecutionStatus } from "../AIModelGateway";
import crypto from 'crypto';
import { CommunicationAuditLedger } from "./communicationAuditLedger";

const pool = getMySQLPool();

export class InboundWebhookHandler {
    static async handleSendgridInboundParse(payload: any) {
        // Expected payload from SendGrid Inbound Parse webhook
        const { to, from, subject, text, html, headers } = payload;
        
        // Extract thread/deal context from headers or address
        let messageId = null;
        let inReplyTo = null;
        
        // Very basic parsing from raw headers if available
        if (headers) {
            const headerLines = headers.split('\n');
            const msgIdLine = headerLines.find((l: string) => l.toLowerCase().startsWith('message-id:'));
            if (msgIdLine) messageId = msgIdLine.split(':')[1].trim();
            
            const inReplyToLine = headerLines.find((l: string) => l.toLowerCase().startsWith('in-reply-to:'));
            if (inReplyToLine) inReplyTo = inReplyToLine.split(':')[1].trim();
        }
        
        // Find associated deal via sent_box matching message_id
        let dealId = null;
        if (inReplyTo) {
            const [rows]: any = await pool.execute('SELECT deal_id FROM sent_box WHERE message_id = ? OR message_id LIKE ?', [inReplyTo, `%${inReplyTo}%`]);
            if (rows.length > 0) {
                dealId = rows[0].deal_id;
            }
        }
        
        // Fallback: match by email address
        if (!dealId && from) {
            const senderEmail = from.match(/<(.+)>/)?.[1] || from;
            const [contactRows]: any = await pool.execute('SELECT deal_id FROM autonomous_contact_intelligence WHERE contact_value = ?', [senderEmail]);
            if (contactRows.length > 0) {
                dealId = contactRows[0].deal_id;
            }
        }
        
        if (!dealId) {
            console.warn(`[InboundWebhook] Could not map inbound message to a deal. From: ${from}`);
            // Still log it if needed, but for now we skip
            return { status: 'UNMAPPED' };
        }
        
        const inboxId = crypto.randomUUID();
        
        // AI Classification
        const prompt = `Classify this inbound B2B email reply.
        Subject: ${subject}
        Body: ${text}
        
        Determine the reply classification (POSITIVE, NEUTRAL, NEGATIVE, QUESTION, NEGOTIATION, OUT_OF_SCOPE, UNKNOWN).
        Extract any specific terms (price, quantity, incoterms).
        
        Respond in JSON: { "classification": "...", "reason": "...", "terms": {} }`;
        
        const aiResult = await AIModelGateway.executeTask(AITaskType.REPLY_CLASSIFICATION, prompt, dealId, true);
        
        let classification = 'UNKNOWN';
        let reason = 'AI Classification Failed';
        let extractedTerms = '{}';
        
        if (aiResult.status === AIExecutionStatus.SUCCESS && aiResult.text) {
            try {
                const parsed = JSON.parse(aiResult.text);
                classification = parsed.classification || 'UNKNOWN';
                reason = parsed.reason || '';
                extractedTerms = JSON.stringify(parsed.terms || {});
            } catch(e) {}
        }
        
        // Save to Inbox
        await pool.execute(
            `INSERT INTO inbox_messages (id, message_id, deal_id, sender, recipient, subject, body, reply_classification, classification_reason, extracted_terms, received_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
            [inboxId, messageId || crypto.randomUUID(), dealId, from, to, subject, text, classification, reason, extractedTerms]
        );
        
        // Advance deal state based on classification
        let newState = 'REPLY_RECEIVED';
        if (classification === 'NEGOTIATION' || classification === 'POSITIVE') {
            newState = 'NEGOTIATION';
        }
        
        await pool.execute(
            'UPDATE autonomous_deal_lifecycle SET current_stage = ?, updated_at = NOW() WHERE deal_id = ?',
            [newState, dealId]
        );
        
        await CommunicationAuditLedger.logEvent(dealId, 'REPLY_RECEIVED', 'Inbound Webhook', `Received reply classified as ${classification}`);
        
        return { status: 'PROCESSED', dealId, classification };
    }
}
