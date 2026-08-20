import { CommercialEngineService } from './commercialEngine';
import { AdminRevenueEngineService } from './adminRevenueEngine';

export interface CommercialAuditTestResult {
  testId: number;
  testName: string;
  category: 'MULTI_TENANT_ISOLATION' | 'ENVIRONMENT_ISOLATION' | 'DUPLICATE_PREVENTION' | 'CONFLICT_DETECTION' | 'REVENUE_INTEGRITY';
  passed: boolean;
  details: string;
}

export async function runCommercialSecurityRemediationAudit(): Promise<{
  timestamp: string;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  allPassed: boolean;
  results: CommercialAuditTestResult[];
}> {
  const results: CommercialAuditTestResult[] = [];
  const tenantA = `tenant_corp_alpha_${Date.now()}`;
  const tenantB = `tenant_corp_beta_${Date.now()}`;

  // =========================================================================
  // 1. MULTI-TENANT ISOLATION TESTS (TESTS 1 - 6)
  // =========================================================================

  // Test 1: Tenant Isolation - Partner Profiles
  try {
    const regResA = CommercialEngineService.registerPartner({
      legal_company_name: 'Alpha Global Logistics Inc.',
      business_registration_number: 'US-REG-ALPHA-01',
      country_code: 'US',
      commercial_vertical: 'FREIGHT_LOGISTICS_TRANSPORT',
      contact_person: {
        full_name: 'Alice Alpha',
        business_email: 'alice@alphaglobal.com',
        title: 'VP Partnerships'
      },
      tenantId: tenantA,
      dataMode: 'LIVE'
    }, 'test_runner');

    const regResB = CommercialEngineService.registerPartner({
      legal_company_name: 'Beta Cloud Telecom Corp.',
      business_registration_number: 'US-REG-BETA-02',
      country_code: 'US',
      commercial_vertical: 'TELECOM_WHOLESALE_VOICE_DATA',
      contact_person: {
        full_name: 'Bob Beta',
        business_email: 'bob@betatelecom.com',
        title: 'Head of Carrier Sales'
      },
      tenantId: tenantB,
      dataMode: 'LIVE'
    }, 'test_runner');

    const partnersA = CommercialEngineService.getPartners('LIVE', tenantA);
    const partnersB = CommercialEngineService.getPartners('LIVE', tenantB);

    const crossLeak1 = partnersA.some(p => p.partner_id === regResB.partner?.partner_id);
    const crossLeak2 = partnersB.some(p => p.partner_id === regResA.partner?.partner_id);

    if (!crossLeak1 && !crossLeak2 && partnersA.length > 0 && partnersB.length > 0) {
      results.push({
        testId: 1,
        testName: 'Multi-Tenant Isolation: Partner Profiles',
        category: 'MULTI_TENANT_ISOLATION',
        passed: true,
        details: `Tenant A (${partnersA.length} partners) and Tenant B (${partnersB.length} partners) have strict isolation. Zero cross-tenant partner leakage.`
      });
    } else {
      results.push({
        testId: 1,
        testName: 'Multi-Tenant Isolation: Partner Profiles',
        category: 'MULTI_TENANT_ISOLATION',
        passed: false,
        details: `Cross-tenant leakage detected between ${tenantA} and ${tenantB}.`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 1,
      testName: 'Multi-Tenant Isolation: Partner Profiles',
      category: 'MULTI_TENANT_ISOLATION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // Test 2: Tenant Isolation - Referral Agreements
  try {
    const pA = CommercialEngineService.getPartners('LIVE', tenantA)[0];
    const agrA = CommercialEngineService.createAgreement({
      partner_id: pA.partner_id,
      standard_commission_pct: 7.5,
      payout_trigger: 'UPON_QUALIFYING_INVOICE_SETTLED',
      valid_from: new Date().toISOString(),
      valid_until: new Date(Date.now() + 365 * 86400000).toISOString(),
      tenantId: tenantA,
      dataMode: 'LIVE'
    }, 'test_runner');

    const agreementsB = CommercialEngineService.getAgreements('LIVE', tenantB);
    const leakedAgr = agreementsB.some(a => a.agreement_id === agrA.agreement_id);

    if (!leakedAgr) {
      results.push({
        testId: 2,
        testName: 'Multi-Tenant Isolation: Referral Agreements',
        category: 'MULTI_TENANT_ISOLATION',
        passed: true,
        details: `Agreement ${agrA.agreement_id} is completely hidden from Tenant B.`
      });
    } else {
      results.push({
        testId: 2,
        testName: 'Multi-Tenant Isolation: Referral Agreements',
        category: 'MULTI_TENANT_ISOLATION',
        passed: false,
        details: `Agreement ${agrA.agreement_id} leaked to Tenant B!`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 2,
      testName: 'Multi-Tenant Isolation: Referral Agreements',
      category: 'MULTI_TENANT_ISOLATION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // Test 3: Tenant Isolation - Commercial Opportunities
  try {
    const oppA = CommercialEngineService.addOpportunity({
      opportunity_title: 'Global Air Cargo Routing Q3',
      buyer_company_name: 'Acme Air Freight LLC',
      buyer_domain: 'acmeairfreight.com',
      commercial_vertical: 'FREIGHT_LOGISTICS_TRANSPORT',
      estimated_deal_value: 75000,
      currency: 'USD',
      deal_scope_description: 'Contract for dedicated air cargo charter routes.',
      tenantId: tenantA,
      dataMode: 'LIVE'
    }, 'test_runner');

    const oppsB = CommercialEngineService.getOpportunities('LIVE', tenantB);
    const leakedOpp = oppsB.some(o => o.opportunity_id === oppA.opportunity_id);

    if (!leakedOpp) {
      results.push({
        testId: 3,
        testName: 'Multi-Tenant Isolation: Commercial Opportunities',
        category: 'MULTI_TENANT_ISOLATION',
        passed: true,
        details: `Opportunity ${oppA.opportunity_id} is inaccessible to Tenant B.`
      });
    } else {
      results.push({
        testId: 3,
        testName: 'Multi-Tenant Isolation: Commercial Opportunities',
        category: 'MULTI_TENANT_ISOLATION',
        passed: false,
        details: `Opportunity ${oppA.opportunity_id} leaked to Tenant B!`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 3,
      testName: 'Multi-Tenant Isolation: Commercial Opportunities',
      category: 'MULTI_TENANT_ISOLATION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // Test 4: Tenant Isolation - Referral Attributions (NXG-REF Codes)
  try {
    const pA = CommercialEngineService.getPartners('LIVE', tenantA)[0];
    const oppA = CommercialEngineService.getOpportunities('LIVE', tenantA)[0];

    // Sign agreement for partner A to activate
    const agrA = CommercialEngineService.getAgreements('LIVE', tenantA)[0];
    CommercialEngineService.acceptAgreement(agrA.agreement_id, {
      legal_name: 'Alice Alpha',
      title: 'VP Partnerships',
      email: 'alice@alphaglobal.com',
      signature_hash: 'SIG-ALPHA-HASH-001',
      ip_address: '192.168.1.1'
    }, tenantA, 'test_runner');

    // Verify opportunity A
    CommercialEngineService.verifyOpportunity(oppA.opportunity_id, {
      source_reference: 'https://procurement.acmeairfreight.com/rfq/7710',
      evidence_type: 'PUBLIC_RFQ_LISTING',
      verification_notes: 'Verified against authoritative procurement directory'
    }, tenantA, 'test_runner');

    // Create referral
    const refResA = CommercialEngineService.createReferralIntroduction(
      oppA.opportunity_id,
      pA.partner_id,
      'LIVE',
      tenantA,
      'test_runner'
    );

    const refsB = CommercialEngineService.getReferrals('LIVE', tenantB);
    const leakedRef = refsB.some(r => r.attribution_code === refResA.referral?.attribution_code);

    if (refResA.success && !leakedRef) {
      results.push({
        testId: 4,
        testName: 'Multi-Tenant Isolation: Referral Attributions',
        category: 'MULTI_TENANT_ISOLATION',
        passed: true,
        details: `Attribution code ${refResA.referral?.attribution_code} successfully created and isolated to Tenant A.`
      });
    } else {
      results.push({
        testId: 4,
        testName: 'Multi-Tenant Isolation: Referral Attributions',
        category: 'MULTI_TENANT_ISOLATION',
        passed: false,
        details: `Referral creation failed or leaked to Tenant B: ${refResA.error}`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 4,
      testName: 'Multi-Tenant Isolation: Referral Attributions',
      category: 'MULTI_TENANT_ISOLATION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // Test 5: Tenant Isolation - Commercial Deals
  try {
    const dealsA = CommercialEngineService.getDeals('LIVE', tenantA);
    const dealsB = CommercialEngineService.getDeals('LIVE', tenantB);
    const leakedDeal = dealsB.some(dB => dealsA.some(dA => dA.deal_id === dB.deal_id));

    if (!leakedDeal && dealsA.length > 0) {
      results.push({
        testId: 5,
        testName: 'Multi-Tenant Isolation: Commercial Deals',
        category: 'MULTI_TENANT_ISOLATION',
        passed: true,
        details: `Tenant A deals (${dealsA.length}) are completely invisible to Tenant B (${dealsB.length}).`
      });
    } else {
      results.push({
        testId: 5,
        testName: 'Multi-Tenant Isolation: Commercial Deals',
        category: 'MULTI_TENANT_ISOLATION',
        passed: false,
        details: `Commercial Deal leak detected across tenants.`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 5,
      testName: 'Multi-Tenant Isolation: Commercial Deals',
      category: 'MULTI_TENANT_ISOLATION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // Test 6: Tenant Isolation - Cross-Tenant Access Rejection
  try {
    const pA = CommercialEngineService.getPartners('LIVE', tenantA)[0];
    const oppA = CommercialEngineService.getOpportunities('LIVE', tenantA)[0];

    // Attempt Tenant B unauthorized introduction for Tenant A's opportunity
    const crossTenantAttempt = CommercialEngineService.createReferralIntroduction(
      oppA.opportunity_id,
      pA.partner_id,
      'LIVE',
      tenantB,
      'malicious_actor'
    );

    if (!crossTenantAttempt.success && crossTenantAttempt.error?.includes('CROSS_TENANT_ACCESS_BLOCKED')) {
      results.push({
        testId: 6,
        testName: 'Multi-Tenant Isolation: Cross-Tenant Access Enforcement',
        category: 'MULTI_TENANT_ISOLATION',
        passed: true,
        details: `Cross-tenant introduction attempt was authoritatively blocked: "${crossTenantAttempt.error}".`
      });
    } else {
      results.push({
        testId: 6,
        testName: 'Multi-Tenant Isolation: Cross-Tenant Access Enforcement',
        category: 'MULTI_TENANT_ISOLATION',
        passed: false,
        details: `CRITICAL: Cross-tenant unauthorized access was not blocked!`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 6,
      testName: 'Multi-Tenant Isolation: Cross-Tenant Access Enforcement',
      category: 'MULTI_TENANT_ISOLATION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // =========================================================================
  // 2. DEMO / LIVE ISOLATION TESTS (TESTS 7 - 8)
  // =========================================================================

  // Test 7: DEMO / LIVE Mode Separation
  try {
    const demoPartner = CommercialEngineService.registerPartner({
      legal_company_name: 'Simulated Brokerage Partner Inc.',
      business_registration_number: 'DEMO-REG-999',
      country_code: 'US',
      commercial_vertical: 'AI_ML_ENTERPRISE_SOFTWARE',
      contact_person: {
        full_name: 'Sim User',
        business_email: 'sim@demo.test',
        title: 'Demo Operator'
      },
      tenantId: tenantA,
      dataMode: 'DEMO'
    }, 'test_runner');

    const livePartners = CommercialEngineService.getPartners('LIVE', tenantA);
    const demoPartners = CommercialEngineService.getPartners('DEMO', tenantA);

    const demoInLive = livePartners.some(p => p.partner_id === demoPartner.partner?.partner_id);
    const liveInDemo = demoPartners.some(p => p.dataMode === 'LIVE');

    if (!demoInLive && !liveInDemo && demoPartners.some(p => p.partner_id === demoPartner.partner?.partner_id)) {
      results.push({
        testId: 7,
        testName: 'Environment Isolation: DEMO vs LIVE Separation',
        category: 'ENVIRONMENT_ISOLATION',
        passed: true,
        details: `DEMO partner is strictly confined to DEMO queries and never returned in LIVE context.`
      });
    } else {
      results.push({
        testId: 7,
        testName: 'Environment Isolation: DEMO vs LIVE Separation',
        category: 'ENVIRONMENT_ISOLATION',
        passed: false,
        details: `DEMO records leaked into LIVE query results!`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 7,
      testName: 'Environment Isolation: DEMO vs LIVE Separation',
      category: 'ENVIRONMENT_ISOLATION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // Test 8: DEMO Attribution does NOT affect LIVE Attribution
  try {
    const oppA = CommercialEngineService.getOpportunities('LIVE', tenantA)[0];
    const pA = CommercialEngineService.getPartners('LIVE', tenantA)[0];

    // Seed same opportunity & partner in DEMO
    const demoOpp = CommercialEngineService.addOpportunity({
      opportunity_title: 'Simulated Opportunity',
      buyer_company_name: oppA.buyer_company_name,
      buyer_domain: oppA.buyer_domain,
      commercial_vertical: oppA.commercial_vertical,
      estimated_deal_value: 50000,
      currency: 'USD',
      deal_scope_description: 'Simulated scope',
      tenantId: tenantA,
      dataMode: 'DEMO'
    }, 'test_runner');

    const demoAgr = CommercialEngineService.createAgreement({
      partner_id: pA.partner_id,
      standard_commission_pct: 10,
      payout_trigger: 'UPON_QUALIFYING_INVOICE_SETTLED',
      valid_from: new Date().toISOString(),
      valid_until: new Date(Date.now() + 365 * 86400000).toISOString(),
      tenantId: tenantA,
      dataMode: 'DEMO'
    }, 'test_runner');

    CommercialEngineService.acceptAgreement(demoAgr.agreement_id, {
      legal_name: 'Simulated Signer',
      title: 'Manager',
      email: 'sim@test.com',
      signature_hash: 'SIG-DEMO-01',
      ip_address: '127.0.0.1'
    }, tenantA, 'test_runner');

    CommercialEngineService.verifyOpportunity(demoOpp.opportunity_id, {
      source_reference: 'https://demo.evidence.internal/test',
      evidence_type: 'ENTERPRISE_PROCUREMENT_PORTAL',
      verification_notes: 'Demo verified'
    }, tenantA, 'test_runner');

    const demoRef = CommercialEngineService.createReferralIntroduction(
      demoOpp.opportunity_id,
      pA.partner_id,
      'DEMO',
      tenantA,
      'test_runner'
    );

    const liveRefs = CommercialEngineService.getReferrals('LIVE', tenantA);
    const demoRefs = CommercialEngineService.getReferrals('DEMO', tenantA);

    const demoInLiveList = liveRefs.some(r => r.attribution_code === demoRef.referral?.attribution_code);

    if (demoRef.success && !demoInLiveList && demoRefs.length > 0) {
      results.push({
        testId: 8,
        testName: 'Environment Isolation: DEMO Attribution vs LIVE Attribution',
        category: 'ENVIRONMENT_ISOLATION',
        passed: true,
        details: `DEMO attribution ${demoRef.referral?.attribution_code} does not pollute LIVE attribution registry.`
      });
    } else {
      results.push({
        testId: 8,
        testName: 'Environment Isolation: DEMO Attribution vs LIVE Attribution',
        category: 'ENVIRONMENT_ISOLATION',
        passed: false,
        details: `DEMO attribution cross-pollinated LIVE attributions!`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 8,
      testName: 'Environment Isolation: DEMO Attribution vs LIVE Attribution',
      category: 'ENVIRONMENT_ISOLATION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // =========================================================================
  // 3. DUPLICATE ATTRIBUTION PREVENTION (TEST 9)
  // =========================================================================

  // Test 9: Duplicate Attribution Attempt Rejection
  try {
    const oppA = CommercialEngineService.getOpportunities('LIVE', tenantA)[0];
    const pA = CommercialEngineService.getPartners('LIVE', tenantA)[0];

    // Attempt second introduction for identical opportunity + partner + tenant + dataMode
    const dupAttempt = CommercialEngineService.createReferralIntroduction(
      oppA.opportunity_id,
      pA.partner_id,
      'LIVE',
      tenantA,
      'test_runner'
    );

    if (!dupAttempt.success && dupAttempt.error?.includes('DUPLICATE_ACTIVE_ATTRIBUTION')) {
      results.push({
        testId: 9,
        testName: 'Attribution Duplicate Prevention: Active Referral Collision',
        category: 'DUPLICATE_PREVENTION',
        passed: true,
        details: `Duplicate introduction correctly rejected with DUPLICATE_ACTIVE_ATTRIBUTION. Existing code: ${dupAttempt.existingReferralId}.`
      });
    } else {
      results.push({
        testId: 9,
        testName: 'Attribution Duplicate Prevention: Active Referral Collision',
        category: 'DUPLICATE_PREVENTION',
        passed: false,
        details: `CRITICAL: System allowed duplicate active attribution code generation for identical partner + opportunity!`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 9,
      testName: 'Attribution Duplicate Prevention: Active Referral Collision',
      category: 'DUPLICATE_PREVENTION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // =========================================================================
  // 4. PRE-EXISTING RELATIONSHIP CONFLICT DETECTION (TESTS 10 - 11)
  // =========================================================================

  // Test 10: Conflict Detection when Pre-Existing Relationship Exists
  let detectedConflictId = '';
  try {
    const pA = CommercialEngineService.getPartners('LIVE', tenantA)[0];

    // Register a pre-existing relationship for partner A
    CommercialEngineService.registerPreExistingRelationship({
      partner_id: pA.partner_id,
      client_name: 'Direct Existing Client Inc',
      client_domain: 'directclient.com',
      relationship_type: 'EXISTING_CUSTOMER',
      registered_date: new Date().toISOString(),
      notes: 'Direct client contract executed prior to referral agreement',
      tenantId: tenantA,
      dataMode: 'LIVE'
    }, 'test_runner');

    // Add opportunity with matching buyer domain
    const conflictingOpp = CommercialEngineService.addOpportunity({
      opportunity_title: 'Direct Client IT Overhaul RFQ',
      buyer_company_name: 'Direct Existing Client Inc',
      buyer_domain: 'directclient.com',
      commercial_vertical: 'FREIGHT_LOGISTICS_TRANSPORT',
      estimated_deal_value: 120000,
      currency: 'USD',
      deal_scope_description: 'System procurement for existing account.',
      tenantId: tenantA,
      dataMode: 'LIVE'
    }, 'test_runner');

    CommercialEngineService.verifyOpportunity(conflictingOpp.opportunity_id, {
      source_reference: 'https://procurement.directclient.com/rfq/100',
      evidence_type: 'PUBLIC_RFQ_LISTING',
      verification_notes: 'Public RFQ'
    }, tenantA, 'test_runner');

    // Attempt introduction - should trigger conflict
    const conflictResult = CommercialEngineService.createReferralIntroduction(
      conflictingOpp.opportunity_id,
      pA.partner_id,
      'LIVE',
      tenantA,
      'test_runner'
    );

    if (!conflictResult.success && conflictResult.error?.includes('ATTRIBUTION_CONFLICT') && conflictResult.conflict) {
      detectedConflictId = conflictResult.conflict.conflict_id;
      results.push({
        testId: 10,
        testName: 'Conflict Detection: Pre-Existing Customer Relationship',
        category: 'CONFLICT_DETECTION',
        passed: true,
        details: `Pre-existing customer detected for directclient.com. System entered ATTRIBUTION_CONFLICT state (${detectedConflictId}) and blocked unearned attribution.`
      });
    } else {
      results.push({
        testId: 10,
        testName: 'Conflict Detection: Pre-Existing Customer Relationship',
        category: 'CONFLICT_DETECTION',
        passed: false,
        details: `Conflict detection failed to intercept pre-existing relationship: ${conflictResult.error}`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 10,
      testName: 'Conflict Detection: Pre-Existing Customer Relationship',
      category: 'CONFLICT_DETECTION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // Test 11: Conflict Resolution Workflow
  try {
    if (!detectedConflictId) {
      throw new Error('No conflict ID from Test 10 to resolve.');
    }

    const resolveRes = CommercialEngineService.resolveConflict(
      detectedConflictId,
      'DISALLOWED_PRE_EXISTING',
      'Partner demonstrated active direct billing within prior 60 days. Referral attribution disallowed per section 4.2 of Referral Agreement.',
      tenantA,
      'compliance_officer'
    );

    const conflicts = CommercialEngineService.getConflicts('LIVE', tenantA);
    const resolvedConflict = conflicts.find(c => c.conflict_id === detectedConflictId);

    if (resolveRes.success && resolvedConflict?.status === 'RESOLVED') {
      results.push({
        testId: 11,
        testName: 'Conflict Resolution: Authoritative Audit Logging & Status Update',
        category: 'CONFLICT_DETECTION',
        passed: true,
        details: `Conflict ${detectedConflictId} resolved as DISALLOWED_PRE_EXISTING with compliance audit record.`
      });
    } else {
      results.push({
        testId: 11,
        testName: 'Conflict Resolution: Authoritative Audit Logging & Status Update',
        category: 'CONFLICT_DETECTION',
        passed: false,
        details: `Failed to resolve conflict: ${resolveRes.error}`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 11,
      testName: 'Conflict Resolution: Authoritative Audit Logging & Status Update',
      category: 'CONFLICT_DETECTION',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  // =========================================================================
  // 5. REVENUE LEDGER INTEGRITY TESTS (TEST 12)
  // =========================================================================

  // Test 12: Real Commission Recording with Tenant-Scoped Revenue Ledger
  try {
    const dealsA = CommercialEngineService.getDeals('LIVE', tenantA);
    const activeDeal = dealsA[0];

    const commRes = await CommercialEngineService.recordRealCommission({
      deal_id: activeDeal.deal_id,
      qualifying_event_type: 'BANK_ESCROW_SETTLEMENT',
      settlement_reference: 'ESCROW_TX_ALPHA_991823',
      qualifying_amount: 75000,
      currency: 'USD',
      commission_rate_applied: 0.075,
      actual_cash_received: 5625,
      verification_evidence_url: 'https://vault.bankofamerica.com/settlement/991823',
      bank_wire_reference: 'BOA-WIRE-991823-ALPHA',
      tenantId: tenantA
    }, 'escrow_verifier');

    const metricsA = AdminRevenueEngineService.getRevenueMetrics(tenantA, 'LIVE');
    const metricsB = AdminRevenueEngineService.getRevenueMetrics(tenantB, 'LIVE');
    const ledgerA = AdminRevenueEngineService.getLedgerEntries(tenantA, 'LIVE');

    const entryLogged = ledgerA.some(l => l.eventId === commRes.commission?.verified_payment_event_id);
    const tenantBZero = metricsB.ledgerTotalReceivedUSD === 0;

    if (commRes.success && entryLogged && tenantBZero && metricsA.ledgerTotalReceivedUSD >= 5625) {
      results.push({
        testId: 12,
        testName: 'Revenue Ledger Integrity: Authentic Tenant Commission & Ledger Sync',
        category: 'REVENUE_INTEGRITY',
        passed: true,
        details: `Commission of $5,625 recorded to Tenant A immutable ledger (${commRes.commission?.verified_payment_event_id}). Tenant B cash remains $0.`
      });
    } else {
      results.push({
        testId: 12,
        testName: 'Revenue Ledger Integrity: Authentic Tenant Commission & Ledger Sync',
        category: 'REVENUE_INTEGRITY',
        passed: false,
        details: `Revenue recording failed or leaked to Tenant B. Comm success: ${commRes.success}, Tenant B cash: $${metricsB.ledgerTotalReceivedUSD}`
      });
    }
  } catch (err: any) {
    results.push({
      testId: 12,
      testName: 'Revenue Ledger Integrity: Authentic Tenant Commission & Ledger Sync',
      category: 'REVENUE_INTEGRITY',
      passed: false,
      details: `Error: ${err.message}`
    });
  }

  const passedCount = results.filter(r => r.passed).length;
  const failedCount = results.filter(r => !r.passed).length;

  return {
    timestamp: new Date().toISOString(),
    totalTests: results.length,
    passedCount,
    failedCount,
    allPassed: failedCount === 0 && results.length === 12,
    results
  };
}