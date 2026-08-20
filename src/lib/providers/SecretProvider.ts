import { db } from '../../db/index';
import { apiSecrets, securityAuditLogs } from '../../db/schema';
import { eq, and } from 'drizzle-orm';
import { secretManager } from '../SecretManagerService';

export class SecretProvider {
  static async getSecret(provider: string, keyName: string): Promise<string> {
    return secretManager.getSecret(keyName, provider);
  }

  static async getAllActiveKeys(provider: string): Promise<string[]> {
    const secrets = await db.select().from(apiSecrets)
      .where(and(eq(apiSecrets.provider, provider), eq(apiSecrets.isActive, true)));

    const keys: string[] = [];
    for (const secret of secrets) {
      keys.push(await secretManager.getSecret(secret.keyName, provider));
    }
    return keys;
  }

  static async rotateKey(provider: string): Promise<string> {
    // ... existing rotateKey logic
    const currentActive = await db.select().from(apiSecrets)
      .where(and(eq(apiSecrets.provider, provider), eq(apiSecrets.status, 'ACTIVE')));

    if (currentActive.length > 0) {
      await db.update(apiSecrets)
        .set({ status: 'STANDBY' })
        .where(eq(apiSecrets.id, currentActive[0].id));
    }

    // 2. Find next standby key
    const nextStandby = await db.select().from(apiSecrets)
      .where(and(eq(apiSecrets.provider, provider), eq(apiSecrets.status, 'STANDBY')));

    if (nextStandby.length === 0) {
      throw new Error(`No standby keys available for rotation for provider: ${provider}`);
    }

    // 3. Promote standby to active
    await db.update(apiSecrets)
      .set({ status: 'ACTIVE' })
      .where(eq(apiSecrets.id, nextStandby[0].id));

    // 4. Log rotation
    await db.insert(securityAuditLogs).values({
      action: 'ROTATED',
      target: nextStandby[0].keyName,
      metadata: JSON.stringify({ provider, oldKey: currentActive[0]?.keyName || 'none' })
    });

    return secretManager.getSecret(nextStandby[0].keyName, provider);
  }
}
