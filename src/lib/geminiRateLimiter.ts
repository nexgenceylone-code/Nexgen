import { GoogleGenAI } from "@google/genai";
import { getApiKey, getApiKeys } from "./geminiAuth";
import crypto from "crypto";
import { AIModelRouter, AITaskCategory } from "./AIModelRouter";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const AiPriority = {
  CRITICAL: 1, // Matching, Registration
  HIGH: 2,     // Discovery
  NORMAL: 3    // Analytics, General
} as const;
export type AiPriority = typeof AiPriority[keyof typeof AiPriority];

const aiCache = new Map<string, { response: string, timestamp: number }>();
const CACHE_TTL = 1000 * 60 * 60; // 1 hour

let callsThisMinute = 0;
let lastWindowReset = Date.now();
const RPM_LIMIT = 45;
const RPM_WINDOW = 60000;

import { isGeminiInCooldown, getCooldownTimeRemaining, triggerGeminiCooldown } from "./geminiCooldown";
export { isGeminiInCooldown, getCooldownTimeRemaining, triggerGeminiCooldown };

export type GeminiCallOutcome = 
  | { status: 'SUCCESS'; text: string; data?: any }
  | { status: 'QUOTA_LIMITED'; error: string; retryAfterMs: number }
  | { status: 'RETRYABLE'; error: string }
  | { status: 'NO_RESULT'; reason?: string };

export async function callGeminiStructured(
  prompt: string | any[], 
  systemPrompt: string = "", 
  modelName: string = "gemini-flash-latest", 
  maxRetries: number = 3, 
  options: any = {}
): Promise<GeminiCallOutcome> {
  if (isGeminiInCooldown()) {
    const remaining = getCooldownTimeRemaining();
    console.warn(`[GEMINI_STRUCTURED] Quota cooldown active. Remaining: ${Math.ceil(remaining / 1000)}s.`);
    return {
      status: 'QUOTA_LIMITED',
      error: 'GEMINI_QUOTA_COOLDOWN_ACTIVE',
      retryAfterMs: remaining
    };
  }

  try {
    const response = await callGeminiSafe(prompt, systemPrompt, modelName, maxRetries, options);
    if (!response || response.trim().length === 0) {
      if (isGeminiInCooldown()) {
        return {
          status: 'QUOTA_LIMITED',
          error: 'QUOTA_EXHAUSTED_429',
          retryAfterMs: getCooldownTimeRemaining()
        };
      }
      return {
        status: 'NO_RESULT',
        reason: 'Empty response returned from model'
      };
    }
    return {
      status: 'SUCCESS',
      text: response
    };
  } catch (err: any) {
    const msg = err?.message || String(err);
    if (msg.includes('429') || msg.includes('QUOTA') || msg.includes('RESOURCE_EXHAUSTED') || isGeminiInCooldown()) {
      return {
        status: 'QUOTA_LIMITED',
        error: msg,
        retryAfterMs: getCooldownTimeRemaining() || 15000
      };
    }
    return {
      status: 'RETRYABLE',
      error: msg
    };
  }
}

export async function callGeminiSafe(
  prompt: string | any[], 
  systemPrompt: string = "", 
  modelName: string = "gemini-flash-latest", 
  maxRetries: number = 3, 
  options: any = {}
): Promise<string> {
  const priority = options.priority || AiPriority.NORMAL;
  const useCache = options.useCache !== false;
  const cacheKey = crypto.createHash('md5').update(JSON.stringify({ prompt, systemPrompt, modelName })).digest('hex');

  // 1. Caching
  if (useCache && aiCache.has(cacheKey)) {
    const cached = aiCache.get(cacheKey)!;
    if (Date.now() - cached.timestamp < CACHE_TTL) {
      console.log("[AI_OPTIMIZER] Returning cached response.");
      return cached.response;
    }
  }

  // Intercept and route through Multi-Model Orchestration Layer
  try {
    let category = AITaskCategory.GENERAL;
    const promptStr = typeof prompt === "string" ? prompt : JSON.stringify(prompt);
    const checkStr = (promptStr + " " + systemPrompt).toLowerCase();

    if (checkStr.includes("search") || checkStr.includes("opportunity") || checkStr.includes("buyer") || checkStr.includes("supplier") || checkStr.includes("rfq")) {
      category = AITaskCategory.TRADE_RESEARCH;
    } else if (checkStr.includes("contract") || checkStr.includes("legal") || checkStr.includes("document") || checkStr.includes("report")) {
      category = AITaskCategory.DOCUMENT_ANALYSIS;
    } else if (checkStr.includes("customer") || checkStr.includes("success") || checkStr.includes("email") || checkStr.includes("support")) {
      category = AITaskCategory.CUSTOMER_INTELLIGENCE;
    } else if (modelName.includes("lite") || priority === AiPriority.CRITICAL) {
      category = AITaskCategory.FAST_CLASSIFICATION;
    }

    console.log(`[AI_OPTIMIZER] Routing request through Central AI router (${category})`);
    const routerResponse = await AIModelRouter.routeRequest({
      prompt: promptStr,
      systemPrompt,
      temperature: options.config?.temperature,
      maxTokens: options.config?.maxOutputTokens,
      tools: options.config?.tools,
      config: options.config,
    }, category);

    if (useCache && routerResponse.text) {
      aiCache.set(cacheKey, { response: routerResponse.text, timestamp: Date.now() });
    }
    return routerResponse.text;
  } catch (routerError: any) {
    console.error("[AI_OPTIMIZER] AIModelRouter failed, falling back to legacy rate-limited executor. Error:", routerError.message || routerError);
  }

  // Check cooldown status immediately to prevent any calls
  if (isGeminiInCooldown()) {
    console.warn(`[AI_OPTIMIZER] Call aborted = Gemini API is in COOLDOWN state. Remaining: ${Math.ceil(getCooldownTimeRemaining() / 1000)}s.`);
    return "";
  }

  // 2. Priority Scheduling & Throttling
  const now = Date.now();
  if (now - lastWindowReset > RPM_WINDOW) {
    callsThisMinute = 0;
    lastWindowReset = now;
  }

  if (callsThisMinute >= RPM_LIMIT) {
    const waitTime = RPM_WINDOW - (now - lastWindowReset);
    if (priority === AiPriority.CRITICAL) {
      console.warn(`[AI_OPTIMIZER] CRITICAL priority queueing. Waiting ${waitTime + 500}ms...`);
      await delay(waitTime + 500);
      return callGeminiSafe(prompt, systemPrompt, modelName, maxRetries, options);
    } else {
      console.error("[AI_OPTIMIZER] RPM limit reached for non-critical task.");
      throw new Error("AI_ENGINE_CAPACITY_EXCEEDED");
    }
  }

  // Extra delay for lower priorities when busy
  if (priority > AiPriority.CRITICAL && (callsThisMinute / RPM_LIMIT) > 0.7) {
    const priorityDelay = (priority - 1) * 2000;
    console.log(`[AI_OPTIMIZER] Busy state. Priority ${priority} delayed by ${priorityDelay}ms`);
    await delay(priorityDelay);
  }

  callsThisMinute++;

  // 3. Retry Backoff & Model Queue
  // Map traditional flash and deprecated models to gemini-2.5-flash / gemini-3.6-flash for maximum rate-limit stability
  const mappedModel = (
    modelName === "gemini-1.5-flash" || 
    modelName === "gemini-flash-latest" || 
    modelName === "gemini-3.1-pro-preview" ||
    modelName === "gemini-2.5-flash-lite"
  ) ? "gemini-2.5-flash" : modelName;

  const modelQueue = [
    mappedModel,
    "gemini-3.7-flash",
    "gemini-2.5-flash",
    "gemini-3.6-flash",
    "gemini-3.1-flash-lite"
  ].filter((value, index, self) => self.indexOf(value) === index);

  // Retrieve all configured keys for rotative failover
  const apiKeys = (await getApiKeys()).filter(k => k && !k.includes("MY_GEMINI"));
  if (apiKeys.length === 0) {
    const singleKey = await getApiKey();
    if (singleKey) apiKeys.push(singleKey);
  }

  let lastError = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    for (const key of apiKeys) {
      for (const mName of modelQueue) {
        // Double-check cooldown if it got triggered by a concurrent request
        if (isGeminiInCooldown()) {
          return "";
        }

        try {
          const ai = new GoogleGenAI({
            apiKey: key,
            httpOptions: {
              headers: {
                'User-Agent': 'aistudio-build',
              }
            }
          });

          const result = await ai.models.generateContent({
            model: mName,
            contents: prompt,
            config: {
              systemInstruction: systemPrompt !== "" ? systemPrompt : undefined,
              temperature: 0.1,
              topP: 0.8,
              topK: 40,
              ...options.config
            }
          });

          const response = result.text || "";
          if (useCache && response) {
            aiCache.set(cacheKey, { response, timestamp: Date.now() });
          }
          return response;
        } catch (error: any) {
          const errorMsg = error?.message || "";
          const isRateLimit = error?.status === 429 || error?.code === 429 || errorMsg.includes("429") || errorMsg.includes("QUOTA") || errorMsg.includes("RESOURCE_EXHAUSTED");
          const isOverloaded = errorMsg.includes("503") || errorMsg.includes("overloaded");
          lastError = error;

          if (isRateLimit) {
            console.warn(`[AI_STABILITY] Quota exceeded (RESOURCE_EXHAUSTED / 429) immediately detected. Activating cooldown state.`);
            triggerGeminiCooldown();
            return ""; // Controlled fallback response, stop unnecessary retries immediately
          }

          if (isOverloaded) {
            console.log(`[AI_STABILITY] Attempt ${attempt} for model ${mName} failed with key ${key ? key.substring(0, 6) : "undefined"}... due to overload.`);
            continue; // Try next key/model combination
          }
          
          console.log(`[AI_STABILITY] Attempt ${attempt} for model ${mName} failed with key ${key ? key.substring(0, 6) : "undefined"}... non-quota error = ${errorMsg}`);
          continue; // Try next key/model combination
        }
      }
    }

    // Exponential backoff if all models and keys fail
    const backoff = Math.pow(2, attempt) * 2000;
    console.log(`[AI_STABILITY] All model/key combinations busy on attempt ${attempt}. Backing off ${backoff}ms...`);
    await delay(backoff);
  }

  console.log(`[AI_FALLBACK] AI Engine exhausted. Returning empty response to prevent mock data.`);
  return "";
}

/**
 * Strips markdown backticks, truth engine tag prefixes, and cleans AI response to ensure it's valid JSON
 */
export function cleanJsonResponse(raw: string): string {
  if (!raw || typeof raw !== 'string') return "";
  
  // 1. Remove truth/reality tag prefixes like [LIVE VERIFIED AI RESPONSE], [DEMO ...], etc.
  let cleaned = raw.replace(/\[\s*(LIVE VERIFIED|DEMO|PAID|REALITY|UNVERIFIED|CONTRACTED)[^\]]*\]/gi, '');

  // 2. Remove markdown code blocks (e.g., ```json ... ```)
  cleaned = cleaned.replace(/```(?:json)?\s*([\s\S]*?)\s*```/gi, '$1');
  
  // 3. Remove leading/trailing whitespace
  cleaned = cleaned.trim();
  if (!cleaned) return "";

  // 4. Quick check if it's already directly parseable JSON
  try {
    JSON.parse(cleaned);
    return cleaned;
  } catch {
    // Continue extraction
  }

  // 5. Find candidate starting points for JSON array or object
  const startIdxArray: number[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] === '{' || cleaned[i] === '[') {
      startIdxArray.push(i);
    }
  }

  for (const startIdx of startIdxArray) {
    const isArray = cleaned[startIdx] === '[';
    const endChar = isArray ? ']' : '}';
    const lastIdx = cleaned.lastIndexOf(endChar);
    
    if (lastIdx > startIdx) {
      const candidate = cleaned.substring(startIdx, lastIdx + 1).trim();
      try {
        JSON.parse(candidate);
        return candidate;
      } catch {
        // Continue searching
      }
    }
  }

  // 6. Last fallback attempt on standard outer brackets
  const firstBracket = Math.min(
    cleaned.indexOf('[') === -1 ? Infinity : cleaned.indexOf('['),
    cleaned.indexOf('{') === -1 ? Infinity : cleaned.indexOf('{')
  );
  const lastBracket = Math.max(
    cleaned.lastIndexOf(']'),
    cleaned.lastIndexOf('}')
  );
  
  if (firstBracket !== Infinity && lastBracket !== -1 && lastBracket > firstBracket) {
    const candidate = cleaned.substring(firstBracket, lastBracket + 1);
    try {
      JSON.parse(candidate);
      return candidate;
    } catch {
      return "";
    }
  }
  
  return "";
}
