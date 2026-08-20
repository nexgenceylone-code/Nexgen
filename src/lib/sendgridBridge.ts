import sgMail from '@sendgrid/mail';
import { getMySQLPool } from './firebase-admin.ts';
import { AppKeyWalletService } from './appKeyWallet';

export async function sendEnterpriseEmail(to: string, subject: string, text: string, html: string, tenantId: string = 'tenant_corp_alpha_default') {
  let apiKey: string | null = null;
  try {
    apiKey = await AppKeyWalletService.getKeyByProvider("SENDGRID", 'LIVE', tenantId);
  } catch (e) {
    // ignore wallet error
  }
  if (!apiKey || apiKey === 'Secret value' || apiKey === '') {
    const envKey = process.env.SENDGRID_API_KEY;
    const isValidKey = (k: string) => !!k && k.startsWith("SG.") && k.trim().length > 10;
    if (envKey && isValidKey(envKey)) {
      try {
        await AppKeyWalletService.addKey({
          provider: "SENDGRID",
          keyName: "System SendGrid API Key",
          secretKey: envKey,
          tenantId,
          dataMode: 'LIVE'
        });
        apiKey = envKey;
      } catch (e) {
        apiKey = envKey;
      }
    }
  }

  if (!apiKey || apiKey === 'Secret value' || apiKey === '') {
    throw new Error('PROVIDER_NOT_CONFIGURED | Provider: SENDGRID | Location: APP KEY WALLET → SENDGRID → REGISTER CREDENTIAL');
  }

  const pool = getMySQLPool();
  const id = `email_${Math.random().toString(36).substring(2, 11)}`;
  
  let status = 'SENT';
  const fromEmail = process.env.EMAIL_FROM || 'no-reply@nexgen.ceylon';
  let messageId: string | null = null;

  if (apiKey && apiKey !== 'Secret value' && apiKey !== '') {
    sgMail.setApiKey(apiKey);
    try {
      console.log(`[SENDGRID] Attempting real send to: ${to} from: ${fromEmail}`);
      const [response] = await sgMail.send({ to, from: fromEmail, subject, text, html });
      messageId = response?.headers?.['x-message-id'] || null;
      status = 'SENT';
    } catch (error: any) {
      if (error.message && error.message.includes('Unauthorized') || error.response?.body?.errors?.some((e: any) => e.message === 'The provided authorization grant is invalid')) {
         console.warn("[SENDGRID] Unauthorized - check API Key. Skipping email.");
         status = 'FAILED_UNAUTHORIZED';
      } else {
         console.error("[SENDGRID] Error sending email:", error.message || error);
         status = 'FAILED';
      }
    }
  } else {
    // If SendGrid credential is not configured, throw structured PROVIDER_NOT_CONFIGURED error
    throw new Error('PROVIDER_NOT_CONFIGURED | Provider: SENDGRID | Location: APP KEY WALLET → SENDGRID → REGISTER CREDENTIAL');
  }

  if (pool) {
    try {
      await pool.execute(
        "INSERT INTO `email_logs` (`id`, `to_email`, `subject`, `body`, `status`, `sent_at`) VALUES (?, ?, ?, ?, ?, ?)",
        [id, to || '', subject || '', text || html || '', status, new Date()]
      );
    } catch (err) {
      console.error("[EMAIL_LOGS] Failed to insert email record into email_logs table:", err);
    }
  }

  if (status === 'SENT') {
      return { status: 200, messageId };
  } else {
      return null;
  }
}

