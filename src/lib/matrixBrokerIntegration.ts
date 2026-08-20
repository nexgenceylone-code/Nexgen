import { RealityTruthEngine } from './realityTruthEngine';
import { getMySQLPool } from './firebase-admin';

export interface MatrixBrokerTransferRecord {
  transferId: string;
  matchId: string;
  buyerId: string;
  sellerId: string;
  tenantId: string;
  dataMode: 'LIVE' | 'DEMO' | 'TEST';
  transferStatus: 'MATRIX_MATCH_READY_FOR_BROKER' | 'BLOCKED';
  blockReason?: string;
  transferredAt: string;
}

export class MatrixBrokerIntegrationService {
  /**
   * Securely evaluate and transfer a MATRIX match to BROKER commercial pipeline
   */
  public static async transferMatchToBroker(
    matchRecord: {
      matchId: string;
      buyerId: string;
      sellerId: string;
      tenantId: string;
      buyerRealityStatus?: string;
      sellerRealityStatus?: string;
      requirementVerified?: boolean;
      sourceUrl?: string;
      dataMode?: string;
    }
  ): Promise<MatrixBrokerTransferRecord> {
    const transferId = `transfer_${Math.random().toString(36).substring(2, 11)}`;
    const tenantId = matchRecord.tenantId || 'tenant_corp_alpha_default';
    const dataMode = (matchRecord.dataMode as 'LIVE' | 'DEMO' | 'TEST') || 'LIVE';

    // Strict Reality Truth & Live Verified Check
    const isLiveVerified =
      matchRecord.buyerRealityStatus === 'LIVE_VERIFIED' &&
      matchRecord.sellerRealityStatus === 'LIVE_VERIFIED' &&
      matchRecord.requirementVerified !== false &&
      Boolean(matchRecord.sourceUrl) &&
      dataMode === 'LIVE';

    if (!isLiveVerified) {
      return {
        transferId,
        matchId: matchRecord.matchId,
        buyerId: matchRecord.buyerId,
        sellerId: matchRecord.sellerId,
        tenantId,
        dataMode,
        transferStatus: 'BLOCKED',
        blockReason: 'Strict Reality Gate: Record is not LIVE_VERIFIED or lacks authoritative provenance.',
        transferredAt: new Date().toISOString(),
      };
    }

    const transferRecord: MatrixBrokerTransferRecord = {
      transferId,
      matchId: matchRecord.matchId,
      buyerId: matchRecord.buyerId,
      sellerId: matchRecord.sellerId,
      tenantId,
      dataMode,
      transferStatus: 'MATRIX_MATCH_READY_FOR_BROKER',
      transferredAt: new Date().toISOString(),
    };

    // Store authoritative transfer audit log in database if available
    try {
      const pool = getMySQLPool();
      if (pool) {
        await pool.query(
          `INSERT INTO audit_events (id, action, entity_type, entity_id, tenant_id, data_mode, details, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            transferId,
            'MATRIX_TO_BROKER_TRANSFER',
            'MATCH',
            matchRecord.matchId,
            tenantId,
            dataMode,
            JSON.stringify(transferRecord),
            new Date(),
          ]
        );
      }
    } catch (e) {
      console.warn('[MATRIX_BROKER] Audit log storage warning:', e);
    }

    return transferRecord;
  }
}
