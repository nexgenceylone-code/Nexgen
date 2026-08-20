import crypto from 'crypto';
import { maskApiKey } from './providers/FutureProviderInterface';
export type { DataEnvironmentMode } from '../types';
import { DataEnvironmentMode } from '../types';

/**
 * NEXGEN — PRODUCTION MODE LOCK
 * STRICT REQUIREMENT: Only authoritative LIVE data is permitted in the production pipeline.
 */
export const PRODUCTION_MODE = 'LIVE_ONLY' as const;

export interface AppKeyCredential {
  id: string;
  provider: string;
  keyName: string;
  encryptedSecret: string;
  iv: string;
  authTag: string;
  environment: DataEnvironmentMode;
  dataMode: DataEnvironmentMode;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  tenantId: string;
  createdAt: string;
  updatedAt: string;
  lastValidatedAt?: string;
  maskedSecret?: string;
  metadata?: Record<string, any>;
}

export interface AppKeyAuditLog {
  id: string;
  action: string;
  keyId: string;
  performedBy: string;
  dataMode: DataEnvironmentMode;
  tenantId: string;
  timestamp: string;
  details?: string;
}

export function normalizeProviderName(provider: string): string {
  const p = (provider || '').trim().toUpperCase();
  if (p === 'GEMINI' || p === 'GOOGLE_GEMINI' || p === 'GOOGLE' || p === 'GOOGLE GEMINI AI' || p.includes('GEMINI')) {
    return 'GEMINI';
  }
  if (p === 'OPENAI' || p === 'OPEN_AI' || p === 'CHATGPT' || p.includes('OPENAI')) {
    return 'OPENAI';
  }
  return p || 'GENERIC';
}

// Memory / Local Storage implementation for AES-256-GCM Wallet
let _masterKey: Buffer | null = null;
function getMasterKey(): Buffer {
  if (!_masterKey) {
    _masterKey = crypto.scryptSync(process.env.APP_WALLET_SECRET || 'nexgen-master-wallet-key-secure-256', 'salt', 32);
  }
  return _masterKey;
}

const keyStore: Map<string, AppKeyCredential> = new Map();
const auditLogs: AppKeyAuditLog[] = [];

function encryptSecret(text: string): { encryptedSecret: string; iv: string; authTag: string } {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getMasterKey(), iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return {
    encryptedSecret: encrypted,
    iv: iv.toString('hex'),
    authTag
  };
}

function decryptSecret(encryptedSecret: string, ivHex: string, authTagHex: string): string {
  const decipher = crypto.createDecipheriv('aes-256-gcm', getMasterKey(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
  let decrypted = decipher.update(encryptedSecret, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

import { db } from '../db/index';
import { apiSecrets, securityAuditLogs } from '../db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { encrypt, decrypt } from './encryption';
import { PROVIDER_REGISTRY } from './providers/registry';

export class AppKeyWalletService {
  public static async listKeys(tenantId: string) {
    return await db.select().from(apiSecrets).where(eq(apiSecrets.tenantId, tenantId));
  }

  public static async getKeyByProvider(provider: string, dataMode: string = 'LIVE', tenantId: string = 'tenant_corp_alpha_default'): Promise<string | null> {
    const registryEntry = PROVIDER_REGISTRY.find(p => p.id === provider);
    if (!registryEntry) return null;

    const keys = await db.select().from(apiSecrets).where(
        and(
            eq(apiSecrets.provider, provider),
            eq(apiSecrets.tenantId, tenantId),
            eq(apiSecrets.status, 'ACTIVE')
        )
    );
    
    if (keys.length > 0) {
        return await decrypt(keys[0].encryptedValue);
    }
    return null;
  }

  public static async addKey(params: {
    provider: string;
    keyName: string;
    secretKey: string;
    tenantId: string;
    createdBy?: string;
    dataMode?: string;
    performedBy?: string;
  }) {
    const registryEntry = PROVIDER_REGISTRY.find(p => p.id === params.provider);
    if (!registryEntry) throw new Error('Invalid provider');

    const encryptedValue = await encrypt(params.secretKey);
    const [result] = await db.insert(apiSecrets).values({
      tenantId: params.tenantId,
      provider: params.provider,
      keyName: params.keyName,
      encryptedValue: encryptedValue,
      status: 'ACTIVE',
      createdBy: params.createdBy
    }).returning();
    
    return result;
  }

  public static async decryptKey(id: string, requesterTenantId?: string): Promise<string> {
    const keys = await db.select().from(apiSecrets).where(eq(apiSecrets.id, id));
    if (keys.length === 0) throw new Error('Key not found');
    const key = keys[0];

    if (requesterTenantId && key.tenantId !== requesterTenantId) {
      throw new Error(`SECURITY VIOLATION: Tenant ${requesterTenantId} attempted to decrypt credential belonging to ${key.tenantId}.`);
    }
    return await decrypt(key.encryptedValue);
  }

  public static async validateKey(id: string, performedBy: string = 'admin', dataMode: string = 'LIVE'): Promise<{ valid: boolean; message: string; provider?: string; status?: string; latencyMs?: number }> {
    const records = await db.select().from(apiSecrets).where(eq(apiSecrets.id, id));
    if (records.length === 0) return { valid: false, message: 'Key not found' };
    const record = records[0];
    const provider = record.provider.toUpperCase();
    const decryptedKey = await decrypt(record.encryptedValue);

    const start = Date.now();
    let valid = false;
    let message = '';
    let status = 'CONNECTION_FAILED';

    try {
      if (provider === 'GEMINI') {
        const { GoogleGenAI } = await import("@google/genai");
        const ai = new GoogleGenAI({ apiKey: decryptedKey });
        const res = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: "ping"
        });
        if (res && res.text) {
          valid = true;
          message = 'Gemini connection verified successfully.';
          status = 'ACTIVE';
        } else {
          message = 'Gemini returned empty response.';
          status = 'VERIFICATION_FAILED';
        }
      } else if (provider === 'OPENAI') {
        const response = await fetch("https://api.openai.com/v1/models", {
          headers: { "Authorization": `Bearer ${decryptedKey}` }
        });
        if (response.status === 200) {
          valid = true;
          message = 'OpenAI API key verified successfully.';
          status = 'ACTIVE';
        } else {
          message = `OpenAI key rejected. Status: ${response.status}`;
          status = 'AUTHENTICATION_FAILED';
        }
      } else if (provider === 'STRIPE') {
        const response = await fetch("https://api.stripe.com/v1/balance", {
          headers: { "Authorization": `Bearer ${decryptedKey}` }
        });
        if (response.status === 200) {
          valid = true;
          message = 'Stripe connection health check succeeded.';
          status = 'ACTIVE';
        } else {
          message = `Stripe key rejected. Status: ${response.status}`;
          status = 'AUTHENTICATION_FAILED';
        }
      } else if (provider === 'PAYPAL') {
        const parts = decryptedKey.split(':');
        if (parts.length < 2) {
          message = 'PayPal credentials must be in CLIENT_ID:CLIENT_SECRET format.';
          status = 'INVALID_CREDENTIAL';
        } else {
          const clientId = parts[0].trim();
          const clientSecret = parts[1].trim();
          const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
          const response = await fetch("https://api-m.sandbox.paypal.com/v1/oauth2/token", {
            method: 'POST',
            headers: {
              'Authorization': `Basic ${basicAuth}`,
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: 'grant_type=client_credentials'
          });
          if (response.status === 200) {
            valid = true;
            message = 'PayPal Sandbox connection succeeded.';
            status = 'ACTIVE';
          } else {
            message = `PayPal authentication failed. Status: ${response.status}`;
            status = 'AUTHENTICATION_FAILED';
          }
        }
      } else if (provider === 'APOLLO') {
        const response = await fetch(`https://api.apollo.io/v1/email_accounts?api_key=${decryptedKey}`);
        if (response.status === 200) {
          valid = true;
          message = 'Apollo API connection verified successfully.';
          status = 'ACTIVE';
        } else {
          message = `Apollo authentication failed. Status: ${response.status}`;
          status = 'AUTHENTICATION_FAILED';
        }
      } else if (provider === 'HUNTER') {
        const response = await fetch(`https://api.hunter.io/v2/account?api_key=${decryptedKey}`);
        if (response.status === 200) {
          valid = true;
          message = 'Hunter API connection verified successfully.';
          status = 'ACTIVE';
        } else {
          message = `Hunter authentication failed. Status: ${response.status}`;
          status = 'AUTHENTICATION_FAILED';
        }
      } else if (provider === 'SENDGRID') {
        const response = await fetch("https://api.sendgrid.com/v3/scopes", {
          headers: { "Authorization": `Bearer ${decryptedKey}` }
        });
        if (response.status === 200) {
          valid = true;
          message = 'SendGrid API key verified successfully.';
          status = 'ACTIVE';
        } else {
          message = `SendGrid auth rejected. Status: ${response.status}`;
          status = 'AUTHENTICATION_FAILED';
        }
      } else if (provider === 'TWILIO') {
        const parts = decryptedKey.split(':');
        if (parts.length < 2) {
          message = 'Twilio credentials must be in ACCOUNT_SID:AUTH_TOKEN format.';
          status = 'INVALID_CREDENTIAL';
        } else {
          const sid = parts[0].trim();
          const token = parts[1].trim();
          const basicAuth = Buffer.from(`${sid}:${token}`).toString('base64');
          const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}.json`, {
            headers: { 'Authorization': `Basic ${basicAuth}` }
          });
          if (response.status === 200) {
            valid = true;
            message = 'Twilio API SID & token connection verified.';
            status = 'ACTIVE';
          } else {
            message = `Twilio credentials rejected. Status: ${response.status}`;
            status = 'AUTHENTICATION_FAILED';
          }
        }
      } else if (provider === 'MAKE') {
        const response = await fetch("https://us1.make.com/api/v2/users/me", {
          headers: { "Authorization": `Token ${decryptedKey}` }
        });
        if (response.status === 200) {
          valid = true;
          message = 'Make.com API token connection verified.';
          status = 'ACTIVE';
        } else {
          message = `Make.com connection rejected or unauthorized. Status: ${response.status}`;
          status = 'AUTHENTICATION_FAILED';
        }
      } else if (provider === 'ANTHROPIC') {
        const response = await fetch("https://api.anthropic.com/v1/models", {
          headers: {
            "x-api-key": decryptedKey,
            "anthropic-version": "2023-06-01"
          }
        });
        if (response.status === 200) {
          valid = true;
          message = 'Anthropic Claude API key verified successfully.';
          status = 'ACTIVE';
        } else {
          message = `Anthropic key rejected. Status: ${response.status}`;
          status = 'AUTHENTICATION_FAILED';
        }
      } else {
        if (decryptedKey.length > 5) {
          valid = true;
          message = `${provider} credential format verified successfully.`;
          status = 'ACTIVE';
        } else {
          message = `${provider} credential is too short or invalid.`;
          status = 'INVALID_CREDENTIAL';
        }
      }
    } catch (err: any) {
      valid = false;
      message = `Connection exception: ${err.message}`;
      status = 'CONNECTION_FAILED';
    }

    const latencyMs = Date.now() - start;

    await db.update(apiSecrets).set({
      status,
      isActive: valid,
      updatedAt: new Date()
    }).where(eq(apiSecrets.id, id));

    await db.insert(securityAuditLogs).values({
      action: 'TESTED',
      target: record.keyName,
      userId: performedBy,
      metadata: JSON.stringify({
        provider,
        status,
        valid,
        latencyMs,
        environment: record.environment || dataMode,
        timestamp: new Date().toISOString()
      })
    });

    return { valid, message, provider, status, latencyMs };
  }

  public static async rotateKey(params: {
    id: string;
    newSecretKey: string;
    performedBy?: string;
    dataMode?: string;
  }) {
    const encryptedValue = await encrypt(params.newSecretKey);
    await db.update(apiSecrets).set({ encryptedValue }).where(eq(apiSecrets.id, params.id));
    return { id: params.id, updatedAt: new Date().toISOString() };
  }

  public static async revokeKey(id: string, performedBy: string = 'admin', dataMode: string = 'LIVE') {
    await db.update(apiSecrets).set({ status: 'REVOKED' }).where(eq(apiSecrets.id, id));
    return { id, status: 'REVOKED' };
  }

  public static async getAuditLogs(dataMode?: string) {
    const query = db.select().from(securityAuditLogs);
    if (dataMode) {
        // Assume metadata contains environment/dataMode
        return query.where(sql`${securityAuditLogs.metadata} LIKE ${`%"environment":"${dataMode}"%`}`);
    }
    return query;
  }
}


