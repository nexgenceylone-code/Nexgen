import { SecretProvider } from './providers/SecretProvider';
import { db } from '../db/index';
import { securityAuditLogs } from '../db/schema';

export class ApiFailoverManager {
  static async handleFailure(provider: string, error: any): Promise<string> {
    console.error(`API Failure for ${provider}:`, error);

    // 1. Log failure
    await db.insert(securityAuditLogs).values({
      action: 'FAILED',
      target: provider,
      metadata: JSON.stringify({ error: error.message || error })
    });

    // 2. Rotate to next key
    try {
      const newKey = await SecretProvider.rotateKey(provider);
      
      // 3. Log rotation
      await db.insert(securityAuditLogs).values({
        action: 'ROTATED',
        target: provider,
        metadata: JSON.stringify({ reason: 'Automatic failover' })
      });
      
      return newKey;
    } catch (rotationError) {
      console.error(`Failover failed for ${provider}:`, rotationError);
      throw new Error(`Critical failure: Rotation failed for ${provider}.`);
    }
  }
}
