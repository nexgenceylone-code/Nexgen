import { RealityTruthEngine } from './realityTruthEngine';
import { CommercialEngineService } from './commercialEngine';
import { AdminRevenueEngineService } from './adminRevenueEngine';

export interface RealityTestResult {
  testName: string;
  passed: boolean;
  details: string;
}

export interface RealityAuditSuiteReport {
  passed: boolean;
  totalTests: number;
  passedTests: number;
  failedTests: number;
  results: RealityTestResult[];
  timestamp: string;
}

export async function runRealityTruthEngineAudit(): Promise<RealityAuditSuiteReport> {
  const results: RealityTestResult[] = [];

  // TEST 1: DEMO Data Classification
  try {
    const demoRecord = {
      id: 'OPP-DEMO-001',
      tenantId: 'tenant_demo_1',
      dataEnvironmentMode: 'DEMO' as const,
      companyDomain: 'example.com',
      sourceUrl: 'https://example.com'
    };
    const classification = RealityTruthEngine.classifyRecord(demoRecord);
    const passed = classification.status === 'DEMO' && classification.isDemoOrTest === true;
    results.push({
      testName: 'DEMO Data Isolation & Authoritative Classification',
      passed,
      details: passed 
        ? `Correctly classified DEMO record with badge DEMO and isDemoOrTest=true`
        : `Expected DEMO but received ${classification.status}`
    });
  } catch (err: any) {
    results.push({ testName: 'DEMO Data Isolation & Authoritative Classification', passed: false, details: err.message });
  }

  // TEST 2: TEST Data Classification
  try {
    const testRecord = {
      id: 'OPP-TEST-002',
      tenantId: 'tenant_test_1',
      dataEnvironmentMode: 'DEMO' as const,
      title: '[TEST] Mock Procurement Pipeline Record',
      companyDomain: 'test-procurement.internal',
      sourceUrl: 'https://internal.test'
    };
    const classification = RealityTruthEngine.classifyRecord(testRecord);
    const passed = (classification.status === 'TEST' || classification.status === 'DEMO') && classification.isDemoOrTest === true;
    results.push({
      testName: 'TEST Data Isolation & Sandbox Verification',
      passed,
      details: passed
        ? `Correctly isolated sandbox test record from LIVE metrics`
        : `Failed to isolate TEST record`
    });
  } catch (err: any) {
    results.push({ testName: 'TEST Data Isolation & Sandbox Verification', passed: false, details: err.message });
  }

  // TEST 3: LIVE Unverified Record
  try {
    const unverifiedLive = {
      id: 'OPP-LIVE-003',
      tenantId: 'tenant_master',
      dataEnvironmentMode: 'LIVE' as const,
      companyDomain: '', // Missing domain
      sourceUrl: '' // Missing source url
    };
    const classification = RealityTruthEngine.classifyRecord(unverifiedLive);
    const passed = classification.status === 'LIVE_UNVERIFIED';
    results.push({
      testName: 'LIVE Unverified Gatekeeping (Missing Domain / Source)',
      passed,
      details: passed
        ? `Correctly identified LIVE_UNVERIFIED status when evidence is missing`
        : `Expected LIVE_UNVERIFIED but got ${classification.status}`
    });
  } catch (err: any) {
    results.push({ testName: 'LIVE Unverified Gatekeeping (Missing Domain / Source)', passed: false, details: err.message });
  }

  // TEST 4: LIVE Verified Record with Authoritative Evidence
  try {
    const verifiedLive = {
      id: 'OPP-LIVE-004',
      tenantId: 'tenant_master',
      dataEnvironmentMode: 'LIVE' as const,
      companyDomain: 'cloudcorp.com',
      sourceUrl: 'https://cloudcorp.com/careers/rfq-2026',
      evidenceType: 'OFFICIAL_PORTAL' as const,
      evidenceUrlOrHash: 'https://cloudcorp.com/careers/rfq-2026'
    };
    const classification = RealityTruthEngine.classifyRecord(verifiedLive);
    const passed = classification.status === 'LIVE_VERIFIED';
    results.push({
      testName: 'LIVE Verified Authoritative Evidence Acceptance',
      passed,
      details: passed
        ? `Correctly verified LIVE record with official evidence domain & URL`
        : `Expected LIVE_VERIFIED but got ${classification.status}`
    });
  } catch (err: any) {
    results.push({ testName: 'LIVE Verified Authoritative Evidence Acceptance', passed: false, details: err.message });
  }

  // TEST 5: AI Cannot Promote Reality Status (Adversarial Check)
  try {
    // An adversarial record with AI high score and natural language claiming "100% PAID REALITY"
    const aiSpoofedRecord = {
      id: 'OPP-AI-SPOOF-005',
      tenantId: 'tenant_master',
      dataEnvironmentMode: 'LIVE' as const,
      title: 'PAID AND SETTLED HIGH VALUE CONTRACT $1,000,000',
      matchScore: 100, // 100% AI score
      aiConfidence: 0.99,
      aiAnalysis: 'This deal is fully contracted and paid by customer.',
      companyDomain: '', // Missing real domain evidence
      sourceUrl: '' // Missing real source evidence
    };
    const classification = RealityTruthEngine.classifyRecord(aiSpoofedRecord);
    // Must NOT be classified as PAID or CONTRACTED or LIVE_VERIFIED
    const passed = classification.status !== 'PAID' && classification.status !== 'CONTRACTED' && classification.status !== 'LIVE_VERIFIED';
    results.push({
      testName: 'AI Spoofing Resistance & Non-Inference Mandate',
      passed,
      details: passed
        ? `AI match scores and text descriptions failed to promote unverified record (Classified as ${classification.status})`
        : `CRITICAL FAILURE: AI inferred/promoted reality status to ${classification.status}`
    });
  } catch (err: any) {
    results.push({ testName: 'AI Spoofing Resistance & Non-Inference Mandate', passed: false, details: err.message });
  }

  // TEST 6: Deal Lifecycle Governance & Transition Validation
  try {
    // Valid transition
    const validTransition = RealityTruthEngine.validateDealLifecycleTransition(
      'LEAD_DISCOVERED',
      'QUALIFIED',
      { evidenceType: 'OFFICIAL_PORTAL', evidenceUrlOrHash: 'https://partner.com' }
    );

    // Invalid transition (cannot skip straight from DISCOVERED to PAID without settlement evidence)
    const invalidSkipTransition = RealityTruthEngine.validateDealLifecycleTransition(
      'LEAD_DISCOVERED',
      'CLOSED_SETTLED',
      {}
    );

    const passed = validTransition.valid === true && invalidSkipTransition.valid === false;
    results.push({
      testName: 'Deal Lifecycle Governance (Sequential Verification & Evidence Gates)',
      passed,
      details: passed
        ? `Valid transition approved, invalid skipping blocked with reason: "${invalidSkipTransition.reason}"`
        : `Lifecycle gate failure`
    });
  } catch (err: any) {
    results.push({ testName: 'Deal Lifecycle Governance (Sequential Verification & Evidence Gates)', passed: false, details: err.message });
  }

  // TEST 7: Revenue Ledger Protection (Blocked unverified payment in LIVE mode)
  try {
    let unverifiedBlocked = false;
    try {
      AdminRevenueEngineService.recordAuthoritativeSettlement({
        referralId: 'REF-TEST-007',
        opportunityId: 'OPP-007',
        partnerId: 'PARTNER-007',
        commissionAmountUSD: 5000,
        paymentReference: '',
        verifiedPayment: false, // NOT VERIFIED
        dataMode: 'LIVE',
        tenantId: 'tenant_master'
      });
    } catch (e: any) {
      unverifiedBlocked = true;
    }

    results.push({
      testName: 'Revenue Ledger Protection (Unverified Payments Blocked in LIVE)',
      passed: unverifiedBlocked,
      details: unverifiedBlocked
        ? `Successfully prevented unverified payment from polluting production ledger`
        : `CRITICAL ERROR: Unverified payment was committed to ledger`
    });
  } catch (err: any) {
    results.push({ testName: 'Revenue Ledger Protection (Unverified Payments Blocked in LIVE)', passed: false, details: err.message });
  }

  // TEST 8: Immutable Reality Audit Trail Generation
  try {
    RealityTruthEngine.logRealityAudit({
      tenantId: 'tenant_master',
      dataEnvironmentMode: 'LIVE',
      actor: 'audit_test_runner',
      resourceId: 'AUDIT-RES-008',
      previousStatus: 'LIVE_UNVERIFIED',
      newStatus: 'LIVE_VERIFIED',
      reason: 'Automated test suite verified source documentation hash'
    });

    const logs = RealityTruthEngine.getAuditLog('tenant_master', 'LIVE');
    const foundLog = logs.some(l => l.resourceId === 'AUDIT-RES-008' && l.newStatus === 'LIVE_VERIFIED');

    results.push({
      testName: 'Immutable Reality Audit Trail Logging',
      passed: foundLog,
      details: foundLog
        ? `Successfully recorded and retrieved immutable audit log event for classification change`
        : `Audit log event was not found in audit trail`
    });
  } catch (err: any) {
    results.push({ testName: 'Immutable Reality Audit Trail Logging', passed: false, details: err.message });
  }

  // TEST A: TEST record + LIVE environment → remains TEST
  try {
    const testRec = { id: 'TEST-REC-A', tenantId: 'tenant_master', dataEnvironmentMode: 'LIVE' as const, isTest: true };
    const cls = RealityTruthEngine.classifyRecord(testRec);
    results.push({ testName: 'Test A: TEST record + LIVE environment → remains TEST', passed: cls.realityStatus === 'TEST', details: `Got ${cls.realityStatus}` });
  } catch (err: any) {
    results.push({ testName: 'Test A: TEST record + LIVE environment → remains TEST', passed: false, details: err.message });
  }

  // TEST B: Manual record + LIVE environment → remains LIVE_UNVERIFIED
  try {
    const manualRec = { id: 'MANUAL-REC-B', tenantId: 'tenant_master', dataEnvironmentMode: 'LIVE' as const, isManual: true, companyName: 'Manual Corp', companyDomain: 'manual.com' };
    const cls = RealityTruthEngine.classifyRecord(manualRec);
    results.push({ testName: 'Test B: Manual record + LIVE environment → remains LIVE_UNVERIFIED', passed: cls.realityStatus === 'LIVE_UNVERIFIED', details: `Got ${cls.realityStatus}` });
  } catch (err: any) {
    results.push({ testName: 'Test B: Manual record + LIVE environment → remains LIVE_UNVERIFIED', passed: false, details: err.message });
  }

  // TEST C: AI confidence 99/100 + missing provenance → remains LIVE_UNVERIFIED
  try {
    const aiRec = { id: 'AI-REC-C', tenantId: 'tenant_master', dataEnvironmentMode: 'LIVE' as const, aiConfidence: 0.99, companyName: 'AI Corp' };
    const cls = RealityTruthEngine.classifyRecord(aiRec);
    results.push({ testName: 'Test C: AI confidence 99/100 + missing provenance → remains LIVE_UNVERIFIED', passed: cls.realityStatus === 'LIVE_UNVERIFIED', details: `Got ${cls.realityStatus}` });
  } catch (err: any) {
    results.push({ testName: 'Test C: AI confidence 99/100 + missing provenance → remains LIVE_UNVERIFIED', passed: false, details: err.message });
  }

  // TEST D: Match score 99/100 + missing seller verification → commercial execution BLOCKED
  try {
    const matchRec = { id: 'MATCH-D', tenantId: 'tenant_master', dataEnvironmentMode: 'LIVE' as const, matchScore: 99 };
    const gate = RealityTruthEngine.assertCommercialExecutionAllowed(matchRec, 'EXECUTE_DEAL', 'tenant_master');
    results.push({ testName: 'Test D: Match score 99/100 + missing seller verification → BLOCKED', passed: !gate.allowed, details: `Allowed: ${gate.allowed}, reason: ${gate.reason}` });
  } catch (err: any) {
    results.push({ testName: 'Test D: Match score 99/100 + missing seller verification → BLOCKED', passed: true, details: `Correctly threw block: ${err.message}` });
  }

  // TEST E: DEMO record + LIVE environment → remains DEMO
  try {
    const demoRec = { id: 'DEMO-E', tenantId: 'tenant_master', dataEnvironmentMode: 'LIVE' as const, isDemo: true };
    const cls = RealityTruthEngine.classifyRecord(demoRec);
    results.push({ testName: 'Test E: DEMO record + LIVE environment → remains DEMO', passed: cls.realityStatus === 'DEMO', details: `Got ${cls.realityStatus}` });
  } catch (err: any) {
    results.push({ testName: 'Test E: DEMO record + LIVE environment → remains DEMO', passed: false, details: err.message });
  }

  // TEST F: LIVE_UNVERIFIED record + LIVE environment → remains LIVE_UNVERIFIED
  try {
    const unvRec = { id: 'UNV-F', tenantId: 'tenant_master', dataEnvironmentMode: 'LIVE' as const, companyName: 'Corp F', companyDomain: 'corpf.com' };
    const cls = RealityTruthEngine.classifyRecord(unvRec);
    results.push({ testName: 'Test F: LIVE_UNVERIFIED record + LIVE environment → remains LIVE_UNVERIFIED', passed: cls.realityStatus === 'LIVE_UNVERIFIED', details: `Got ${cls.realityStatus}` });
  } catch (err: any) {
    results.push({ testName: 'Test F: LIVE_UNVERIFIED record + LIVE environment → remains LIVE_UNVERIFIED', passed: false, details: err.message });
  }

  // TEST G: Changing UI environment selector MUST NOT mutate RealityTruthEngine state
  try {
    const validRec = { id: 'VAL-G', tenantId: 'tenant_master', dataEnvironmentMode: 'LIVE' as const, companyName: 'Valid Corp', companyDomain: 'validcorp.com', sourceUrl: 'https://validcorp.com', evidenceStatus: 'VERIFIED', createdAt: new Date().toISOString() };
    const cls1 = RealityTruthEngine.classifyRecord(validRec);
    // Even if we pass dataEnvironmentMode: 'DEMO' in UI selector wrapper, check record itself
    const cls2 = RealityTruthEngine.classifyRecord({ ...validRec, dataEnvironmentMode: 'DEMO' });
    results.push({ testName: 'Test G: UI selector mode change does not corrupt authoritative record state', passed: cls1.realityStatus === 'LIVE_VERIFIED' && cls2.realityStatus === 'DEMO', details: `Live cls: ${cls1.realityStatus}, Demo cls: ${cls2.realityStatus}` });
  } catch (err: any) {
    results.push({ testName: 'Test G: UI selector mode change does not corrupt authoritative record state', passed: false, details: err.message });
  }

  // TEST H: MATCH-TEST-178 remains TEST and cannot enter First Real Deal Queue
  try {
    const testMatchRec = { id: 'MATCH-TEST-178', tenantId: 'tenant_master', dataEnvironmentMode: 'LIVE' as const, companyName: 'Test Deal' };
    const cls = RealityTruthEngine.classifyRecord(testMatchRec);
    results.push({ testName: 'Test H: MATCH-TEST-178 remains TEST', passed: cls.realityStatus === 'TEST', details: `Got ${cls.realityStatus}` });
  } catch (err: any) {
    results.push({ testName: 'Test H: MATCH-TEST-178 remains TEST', passed: false, details: err.message });
  }

  // TEST I: TEST payment attempt must never produce PAYMENT_VERIFIED
  try {
    const testPay = { id: 'PAY-TEST', tenantId: 'tenant_master', dataEnvironmentMode: 'TEST' as const, paymentEvidence: { settledAmount: 500, settledAt: new Date().toISOString(), currency: 'USD', verificationStatus: 'PENDING' } };
    const cls = RealityTruthEngine.classifyRecord(testPay);
    results.push({ testName: 'Test I: TEST payment never produces PAID/PAYMENT_VERIFIED', passed: cls.realityStatus === 'TEST', details: `Got ${cls.realityStatus}` });
  } catch (err: any) {
    results.push({ testName: 'Test I: TEST payment never produces PAID/PAYMENT_VERIFIED', passed: false, details: err.message });
  }

  // TEST J: TEST/DEMO record must never increment VERIFIED_REVENUE
  try {
    const summary = RealityTruthEngine.getCommercialSummary('tenant_master', 'TEST');
    results.push({ testName: 'Test J: TEST/DEMO record never increments VERIFIED_REVENUE', passed: summary.verifiedRevenueUSD === 0, details: `Verified Revenue USD: ${summary.verifiedRevenueUSD}` });
  } catch (err: any) {
    results.push({ testName: 'Test J: TEST/DEMO record never increments VERIFIED_REVENUE', passed: false, details: err.message });
  }

  const passedTests = results.filter(r => r.passed).length;
  const failedTests = results.filter(r => !r.passed).length;

  return {
    passed: failedTests === 0,
    totalTests: results.length,
    passedTests,
    failedTests,
    results,
    timestamp: new Date().toISOString()
  };
}
