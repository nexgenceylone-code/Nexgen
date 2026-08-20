let quotaCooldownUntil = 0;
let consecutiveQuotaHits = 0;
let totalQuotaEvents = 0;
const BASE_COOLDOWN_DURATION = 1000 * 15; // 15 seconds base backoff

export interface CooldownTelemetry {
  inCooldown: boolean;
  timeRemainingMs: number;
  consecutiveHits: number;
  totalQuotaEvents: number;
  cooldownUntil: string | null;
}

export function isGeminiInCooldown(): boolean {
  return Date.now() < quotaCooldownUntil;
}

export function getCooldownTimeRemaining(): number {
  return Math.max(0, quotaCooldownUntil - Date.now());
}

export function triggerGeminiCooldown(multiplier: number = 1): number {
  consecutiveQuotaHits++;
  totalQuotaEvents++;
  // Exponential backoff capped at 2 minutes
  const backoffMs = Math.min(
    1000 * 120, 
    Math.round(BASE_COOLDOWN_DURATION * Math.pow(1.5, Math.min(consecutiveQuotaHits - 1, 5)) * multiplier)
  );
  quotaCooldownUntil = Date.now() + backoffMs;
  console.warn(`[GEMINI_COOLDOWN] Gemini API entered quota cooldown state for ${Math.round(backoffMs / 1000)}s (consecutive hits: ${consecutiveQuotaHits}, total: ${totalQuotaEvents}).`);
  return backoffMs;
}

export function resetGeminiCooldown(): void {
  quotaCooldownUntil = 0;
  consecutiveQuotaHits = 0;
  console.log('[GEMINI_COOLDOWN] Cooldown state reset.');
}

export function getCooldownTelemetry(): CooldownTelemetry {
  const inCooldown = isGeminiInCooldown();
  return {
    inCooldown,
    timeRemainingMs: getCooldownTimeRemaining(),
    consecutiveHits: consecutiveQuotaHits,
    totalQuotaEvents,
    cooldownUntil: quotaCooldownUntil > 0 ? new Date(quotaCooldownUntil).toISOString() : null,
  };
}
