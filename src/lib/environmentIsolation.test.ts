import { AppKeyWalletService } from './appKeyWallet';
import { AdminRevenueEngineService } from './adminRevenueEngine';

export interface VerificationTestResult {
  testName: string;
  passed: boolean;
  details: string;
}

export async function runEnvironmentIsolationVerificationTests(): Promise<{
  allPassed: boolean;
  results: VerificationTestResult[];
  timestamp: string;
}> {
  const results: VerificationTestResult[] = [];

  // Test 1: Key Wallet Isolation (DEMO -> LIVE leak check)
  try {
    const demoKey = await AppKeyWalletService.addKey({
      provider: 'Stripe',
      keyName: 'Demo Test Key',
      secretKey: 'sk_test_demo_123',
      dataMode: 'DEMO',
      tenantId: 'tenant_corp_alpha_default'
    });

    const liveKeys = await AppKeyWalletService.listKeys('LIVE');
    const leaked = liveKeys.some(k => k.id === demoKey.id);

    results.push({
      testName: 'Key Wallet Isolation (DEMO -> LIVE leak check)',
      passed: !leaked,
      details: leaked ? 'DEMO key leaked into LIVE list!' : 'DEMO API key was NOT returned when querying LIVE environment keys.'
    });
  } catch (err: any) {
    results.push({
      testName: 'Key Wallet Isolation (DEMO -> LIVE leak check)',
      passed: false,
      details: err.message
    });
  }

  // Test 2: Decryption Security Gate
  try {
    const liveKey = await AppKeyWalletService.addKey({
      provider: 'PayPal',
      keyName: 'Live Payment Key',
      secretKey: 'sk_live_secret_999',
      dataMode: 'LIVE',
      tenantId: 'tenant_corp_alpha_default'
    });

    let blocked = false;
    try {
      await AppKeyWalletService.decryptKey(liveKey.id, 'DEMO');
    } catch (e: any) {
      if (e.message.includes('SECURITY VIOLATION')) {
        blocked = true;
      }
    }

    results.push({
      testName: 'Decryption Security Gate (DEMO requesting LIVE key)',
      passed: blocked,
      details: blocked ? 'System successfully blocked DEMO request from decrypting LIVE key credential.' : 'DEMO environment decrypted LIVE key credential!'
    });
  } catch (err: any) {
    results.push({
      testName: 'Decryption Security Gate (DEMO requesting LIVE key)',
      passed: false,
      details: err.message
    });
  }

  // Test 3: Revenue Ledger Isolation (DEMO Payment -> LIVE Ledger)
  try {
    const engine = AdminRevenueEngineService;
    const liveTargetBefore = engine.calculateDailyTarget(1000, 'LIVE', 'tenant_corp_alpha_default').actualCashReceivedUSD;

    engine.recordAuthoritativeSettlement({
      referralId: 'REF-DEMO-TEST',
      opportunityId: 'OPP-DEMO-TEST',
      partnerId: 'PARTNER-DEMO-TEST',
      commissionAmountUSD: 5000,
      paymentReference: 'PAY-DEMO-1234',
      verifiedPayment: true,
      dataMode: 'DEMO',
      tenantId: 'tenant_corp_alpha_default'
    });

    const liveTargetAfter = engine.calculateDailyTarget(1000, 'LIVE', 'tenant_corp_alpha_default').actualCashReceivedUSD;
    const demoTarget = engine.calculateDailyTarget(1000, 'DEMO', 'tenant_corp_alpha_default').actualCashReceivedUSD;

    const isolated = (liveTargetAfter === liveTargetBefore) && (demoTarget >= 5000);

    results.push({
      testName: 'Revenue Ledger Isolation (DEMO Payment -> LIVE Ledger)',
      passed: isolated,
      details: isolated 
        ? `LIVE revenue remained $${liveTargetBefore}. DEMO revenue successfully recorded $${demoTarget} separately.` 
        : 'DEMO payment polluted LIVE revenue ledger!'
    });
  } catch (err: any) {
    results.push({
      testName: 'Revenue Ledger Isolation (DEMO Payment -> LIVE Ledger)',
      passed: false,
      details: err.message
    });
  }

  // Test 4: Authoritative Webhook Verification Gate
  try {
    const engine = AdminRevenueEngineService;
    let unverifiedBlocked = false;

    try {
      engine.recordAuthoritativeSettlement({
        referralId: 'REF-UNVERIFIED',
        opportunityId: 'OPP-UNVERIFIED',
        partnerId: 'PARTNER-UNVERIFIED',
        commissionAmountUSD: 10000,
        paymentReference: 'FAKE-PAYMENT-REF',
        verifiedPayment: false, // Unverified payment!
        dataMode: 'LIVE',
        tenantId: 'tenant_corp_alpha_default'
      });
    } catch (e: any) {
      if (e.message.includes('UNVERIFIED_PAYMENT_REJECTED') || e.message.includes('Verified payment')) {
        unverifiedBlocked = true;
      }
    }

    results.push({
      testName: 'Authoritative Webhook Verification Gate',
      passed: unverifiedBlocked,
      details: unverifiedBlocked 
        ? 'Unverified payment was authoritatively rejected.' 
        : 'Unverified webhook was allowed to record LIVE revenue!'
    });
  } catch (err: any) {
    results.push({
      testName: 'Authoritative Webhook Verification Gate',
      passed: false,
      details: err.message
    });
  }

  const allPassed = results.every(r => r.passed);

  return {
    allPassed,
    results,
    timestamp: new Date().toISOString()
  };
}
