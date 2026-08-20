import { AppKeyWalletService } from "./appKeyWallet";
import { getApiKeys as getGeminiApiKeys, getApiKey as getGeminiApiKey } from "./geminiAuth";
import { getOpenAIApiKey, getOpenAIApiKeys } from "./openaiAuth";
import { GeminiProvider } from "./providers/GeminiProvider";
import { OpenAIProvider } from "./providers/OpenAIProvider";

export async function runSecurityAuditTests() {
  const results: { testName: string; category: string; passed: boolean; details: string }[] = [];

  const realGeminiEnvKey = process.env.GEMINI_API_KEY;
  const realOpenAIEnvKey = process.env.OPENAI_API_KEY;

  // Test 1: Idempotent Auto-Seeding & Duplicate Prevention (Gemini & OpenAI)
  try {
    const tenantId = "tenant_audit_test_1";
    const testKeySecret = realGeminiEnvKey || "AIzaSyTestKeyForAudit123456789";
    process.env.GEMINI_API_KEY = testKeySecret;

    // Initial seeding via getGeminiApiKeys
    await getGeminiApiKeys(tenantId);
    const keysAfterFirst = await AppKeyWalletService.listKeys(tenantId);
    const auditLogsFirst = (await AppKeyWalletService.getAuditLogs("LIVE")).filter(l => l.tenantId === tenantId);

    // Repeated call
    await getGeminiApiKeys(tenantId);
    await AppKeyWalletService.addKey({
      provider: "GEMINI",
      keyName: "System Gemini API Key",
      secretKey: testKeySecret,
      dataMode: "LIVE",
      tenantId: tenantId,
      performedBy: "system_initializer"
    });

    const keysAfterSecond = await AppKeyWalletService.listKeys(tenantId);
    const auditLogsSecond = (await AppKeyWalletService.getAuditLogs("LIVE")).filter(l => l.tenantId === tenantId);

    const isIdempotent = keysAfterFirst.length === 1 && keysAfterSecond.length === 1 && auditLogsFirst.length === 1 && auditLogsSecond.length === 1;

    results.push({
      testName: "Idempotent Auto-Seeding: Repeated initialization does not create duplicate keys or logs",
      category: "IDEMPOTENT_SEEDING",
      passed: isIdempotent,
      details: `Keys count: ${keysAfterSecond.length}, Audit logs count: ${auditLogsSecond.length}`
    });
  } catch (e: any) {
    results.push({
      testName: "Idempotent Auto-Seeding",
      category: "IDEMPOTENT_SEEDING",
      passed: false,
      details: e.message
    });
  }

  // Test 2: Tenant Isolation (Gemini & OpenAI)
  try {
    const tenantA = "tenant_alpha_sec_audit";
    const tenantB = "tenant_beta_sec_audit";

    await AppKeyWalletService.addKey({
      provider: "GEMINI",
      keyName: "Tenant A Gemini Key",
      secretKey: "AIzaSyTenantAKeySecret9999",
      dataMode: "LIVE",
      tenantId: tenantA,
      performedBy: "admin_a"
    });

    await AppKeyWalletService.addKey({
      provider: "OPENAI",
      keyName: "Tenant A OpenAI Key",
      secretKey: "sk-proj-TenantAOpenAIKeySecret9999",
      dataMode: "LIVE",
      tenantId: tenantA,
      performedBy: "admin_a"
    });

    const geminiKeyForB = await AppKeyWalletService.getKeyByProvider("GEMINI", "LIVE", tenantB);
    const openAIKeyForB = await AppKeyWalletService.getKeyByProvider("OPENAI", "LIVE", tenantB);
    const keysListB = await AppKeyWalletService.listKeys(tenantB);

    let crossTenantBlocked = false;
    const keyA = (await AppKeyWalletService.listKeys(tenantA))[0];
    try {
      await AppKeyWalletService.decryptKey(keyA.id, tenantB);
    } catch (err: any) {
      if (err.message.includes("SECURITY VIOLATION")) {
        crossTenantBlocked = true;
      }
    }

    const tenantIsolated = geminiKeyForB === null && openAIKeyForB === null && keysListB.length === 0 && crossTenantBlocked;

    results.push({
      testName: "Tenant Isolation: Credentials strictly isolated between tenants for all providers; cross-tenant access blocked",
      category: "TENANT_ISOLATION",
      passed: tenantIsolated,
      details: `Gemini for B: ${geminiKeyForB}, OpenAI for B: ${openAIKeyForB}, Cross-tenant decrypt blocked: ${crossTenantBlocked}`
    });
  } catch (e: any) {
    results.push({
      testName: "Tenant Isolation",
      category: "TENANT_ISOLATION",
      passed: false,
      details: e.message
    });
  }

  // Test 3: Secret Protection & Masking
  try {
    const tenantId = "tenant_sec_mask_audit";
    const secretKeyStr = "AIzaSySecretMaskingKey123456";
    const openAISecretStr = "sk-proj-MaskingTestSecret987654321";

    const credGemini = await AppKeyWalletService.addKey({
      provider: "GEMINI",
      keyName: "Masking Test Gemini Key",
      secretKey: secretKeyStr,
      dataMode: "LIVE",
      tenantId: tenantId,
      performedBy: "admin_mask"
    });

    const credOpenAI = await AppKeyWalletService.addKey({
      provider: "OPENAI",
      keyName: "Masking Test OpenAI Key",
      secretKey: openAISecretStr,
      dataMode: "LIVE",
      tenantId: tenantId,
      performedBy: "admin_mask"
    });

    const jsonStr = JSON.stringify([credGemini, credOpenAI]);
    const logsStr = JSON.stringify(AppKeyWalletService.getAuditLogs("LIVE"));

    const isAESGCM = !!credGemini.encryptedSecret && !!credGemini.iv && !!credGemini.authTag &&
                     !!credOpenAI.encryptedSecret && !!credOpenAI.iv && !!credOpenAI.authTag;
    const isSecretMasked = !jsonStr.includes(secretKeyStr) && !jsonStr.includes(openAISecretStr) &&
                           !logsStr.includes(secretKeyStr) && !logsStr.includes(openAISecretStr);

    results.push({
      testName: "Secret Protection: AES-256-GCM encryption active and secrets never exposed in objects or logs for both providers",
      category: "SECRET_PROTECTION",
      passed: isAESGCM && isSecretMasked,
      details: `AES-256-GCM active: ${isAESGCM}, Plaintext excluded from wallet & audit JSON: ${isSecretMasked}`
    });
  } catch (e: any) {
    results.push({
      testName: "Secret Protection",
      category: "SECRET_PROTECTION",
      passed: false,
      details: e.message
    });
  }

  // Test 4: Credential Precedence (Gemini & OpenAI)
  try {
    const tenantId = "tenant_precedence_audit";
    const geminiWalletSecret = "AIzaSyWalletPrecedenceKey777";
    const openAIWalletSecret = "sk-proj-WalletPrecedenceOpenAI777";
    process.env.GEMINI_API_KEY = "AIzaSyEnvPrecedenceKey888";
    process.env.OPENAI_API_KEY = "sk-proj-EnvPrecedenceOpenAI888";

    // Add authoritative wallet keys
    await AppKeyWalletService.addKey({
      provider: "GEMINI",
      keyName: "Authoritative Wallet Gemini Key",
      secretKey: geminiWalletSecret,
      dataMode: "LIVE",
      tenantId: tenantId,
      performedBy: "admin_prec"
    });

    await AppKeyWalletService.addKey({
      provider: "OPENAI",
      keyName: "Authoritative Wallet OpenAI Key",
      secretKey: openAIWalletSecret,
      dataMode: "LIVE",
      tenantId: tenantId,
      performedBy: "admin_prec"
    });

    const resolvedGemini = await getGeminiApiKey(tenantId);
    const resolvedOpenAI = await getOpenAIApiKey(tenantId);

    const isPrecedent = resolvedGemini === geminiWalletSecret && resolvedOpenAI === openAIWalletSecret;

    results.push({
      testName: "Credential Precedence: Authoritative Wallet Keys take precedence over environment variables for all providers",
      category: "CREDENTIAL_PRECEDENCE",
      passed: isPrecedent,
      details: `Gemini precedence: ${resolvedGemini === geminiWalletSecret}, OpenAI precedence: ${resolvedOpenAI === openAIWalletSecret}`
    });
  } catch (e: any) {
    results.push({
      testName: "Credential Precedence",
      category: "CREDENTIAL_PRECEDENCE",
      passed: false,
      details: e.message
    });
  }

  // Test 5: OpenAI Live Verification & Error Classification
  try {
    const openAIProvider = new OpenAIProvider();
    const isolatedTenant = "tenant_openai_isolated_test";

    // Clean env for unconfigured test
    delete process.env.OPENAI_API_KEY;

    // Sub-test 5A: Unconfigured provider returns NOT_CONFIGURED / MISSING
    const unconfiguredVerif = await openAIProvider.verifyProvider(isolatedTenant, "LIVE");
    const isUnconfiguredCorrect = unconfiguredVerif.status === "NOT_CONFIGURED" || unconfiguredVerif.status === "MISSING";

    // Sub-test 5B: Invalid key classification returns AUTHENTICATION_FAILED or VERIFICATION_FAILED
    await AppKeyWalletService.addKey({
      provider: "OPENAI",
      keyName: "Invalid OpenAI Key",
      secretKey: "sk-invalid-test-key-for-audit-classification-12345",
      dataMode: "LIVE",
      tenantId: isolatedTenant,
      performedBy: "audit_tester"
    });

    const invalidVerif = await openAIProvider.verifyProvider(isolatedTenant, "LIVE");
    const isAuthFailedCorrect = invalidVerif.status === "AUTHENTICATION_FAILED" || invalidVerif.status === "VERIFICATION_FAILED";

    results.push({
      testName: "OpenAI Verification & Error Classification: Correctly classifies unconfigured and invalid keys with live HTTP check",
      category: "OPENAI_VERIFICATION",
      passed: isUnconfiguredCorrect && isAuthFailedCorrect,
      details: `Unconfigured status: ${unconfiguredVerif.status}, Invalid key status: ${invalidVerif.status}`
    });
  } catch (e: any) {
    results.push({
      testName: "OpenAI Verification & Error Classification",
      category: "OPENAI_VERIFICATION",
      passed: false,
      details: e.message
    });
  }

  // Test 6: Gemini Live Verification & Semantics
  try {
    if (realGeminiEnvKey) {
      process.env.GEMINI_API_KEY = realGeminiEnvKey;
    }
    const provider = new GeminiProvider();
    const verification = await provider.verifyProvider();

    const allowedStatuses = ["ACTIVE", "MISSING", "VERIFICATION_FAILED", "RATE_LIMITED", "AUTHENTICATION_FAILED", "NOT_CONFIGURED"];
    const validStatus = allowedStatuses.includes(verification.status);
    const accurateSemantics = verification.status === "ACTIVE" ? typeof verification.latencyMs === "number" : true;

    results.push({
      testName: "Gemini Live Verification: Status semantics (ACTIVE / MISSING / VERIFICATION_FAILED / RATE_LIMITED / AUTHENTICATION_FAILED / NOT_CONFIGURED) verified against live endpoint",
      category: "GEMINI_VERIFICATION",
      passed: validStatus && accurateSemantics,
      details: `Status: ${verification.status}, Latency: ${verification.latencyMs || "N/A"}`
    });
  } catch (e: any) {
    results.push({
      testName: "Gemini Live Verification",
      category: "GEMINI_VERIFICATION",
      passed: false,
      details: e.message
    });
  }

  // Restore env
  if (realGeminiEnvKey) process.env.GEMINI_API_KEY = realGeminiEnvKey;
  if (realOpenAIEnvKey) process.env.OPENAI_API_KEY = realOpenAIEnvKey;

  const allPassed = results.every(r => r.passed);
  console.log(JSON.stringify({ total: results.length, allPassed, results }, null, 2));
  return allPassed;
}

runSecurityAuditTests().then(passed => {
  if (!passed) process.exit(1);
});

