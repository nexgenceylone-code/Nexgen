import { db } from '../db/index';
import { apiSecrets, securityAuditLogs, securityEvents } from '../db/schema';
import { eq, and } from 'drizzle-orm';
import { decrypt } from './encryption';
import { SecurityEventService } from './SecurityEventService';

class SecretManagerService {
  private cache: Map<string, string> = new Map();

  async getSecret(keyName: string, provider: string): Promise<string> {
    if (this.cache.has(keyName)) {
      return this.cache.get(keyName)!;
    }

    const secrets = await db.select().from(apiSecrets).where(
      and(
        eq(apiSecrets.keyName, keyName),
        eq(apiSecrets.provider, provider),
        eq(apiSecrets.status, 'ACTIVE'),
        eq(apiSecrets.isActive, true)
      )
    );

    if (secrets.length === 0) {
      await SecurityEventService.logEvent('SECRET_ACCESS_FAILED', provider, null, 'WARNING', `Failed to access secret ${keyName} for provider ${provider}.`);
      throw new Error(`Secret ${keyName} for provider ${provider} not found or inactive.`);
    }

    const secret = secrets[0];
    const decryptedValue = await decrypt(secret.encryptedValue);
    this.cache.set(keyName, decryptedValue);
    
    // Log access
    await db.insert(securityAuditLogs).values({
        action: 'ACCESSED',
        target: keyName
    });

    return decryptedValue;
  }

  clearCache(keyName?: string) {
    if (keyName) {
        this.cache.delete(keyName);
    } else {
        this.cache.clear();
    }
  }
}

export const secretManager = new SecretManagerService();
