import { FutureProviderInterface, AIProviderRequest, AIProviderResponse, ProviderVerificationResult, AIProviderStatus, maskApiKey } from "./FutureProviderInterface";
import { secretManager } from "../SecretManagerService";
import { getOpenAIApiKey } from "../openaiAuth";
import { DataEnvironmentMode } from "../appKeyWallet";

export class OpenAIProvider implements FutureProviderInterface {
  getName(): string {
    return "OpenAI";
  }

  getModels(): string[] {
    return [
      "gpt-4o",
      "gpt-4o-mini",
      "o1-mini",
      "gpt-3.5-turbo"
    ];
  }

  async isAvailable(tenantId?: string, dataMode?: DataEnvironmentMode): Promise<boolean> {
    try {
      const key = await this.getApiKey(tenantId, dataMode);
      return !!key && !key.includes("MY_OPENAI") && key.trim().length > 0;
    } catch {
      return false;
    }
  }

  private async getApiKey(tenantId: string = "tenant_corp_alpha_default", dataMode: DataEnvironmentMode = "LIVE"): Promise<string> {
    try {
      const key = await getOpenAIApiKey(tenantId, dataMode);
      if (key && !key.includes("MY_OPENAI")) return key;
    } catch (e) {
      // Wallet lookup
    }
    return "";
  }

  async verifyProvider(tenantId: string = "tenant_corp_alpha_default", dataMode: DataEnvironmentMode = "LIVE"): Promise<ProviderVerificationResult> {
    const timestamp = new Date().toISOString();
    const key = await this.getApiKey(tenantId, dataMode);

    if (!key || key.includes("MY_OPENAI") || key.trim().length === 0) {
      return {
        status: 'NOT_CONFIGURED',
        provider: this.getName(),
        reason: 'OpenAI API key is not configured in App Key Wallet.',
        action: 'Add a valid OpenAI API credential (sk-...) to App Key Wallet™.',
        model: 'gpt-4o-mini',
        lastVerifiedAt: timestamp,
        environment: dataMode,
        tenantId
      };
    }

    const start = Date.now();
    try {
      // Perform an authentic, authenticated HTTP health check against OpenAI API
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch("https://api.openai.com/v1/models", {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${key}`,
          "User-Agent": "nexgen-enterprise-health-monitor"
        },
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      const latencyMs = Date.now() - start;

      if (response.status === 200) {
        return {
          status: 'ACTIVE',
          provider: this.getName(),
          latencyMs,
          model: 'gpt-4o-mini',
          maskedKey: maskApiKey(key),
          lastVerifiedAt: timestamp,
          environment: dataMode,
          tenantId
        };
      }

      const statusCode = response.status;
      let status: AIProviderStatus = 'VERIFICATION_FAILED';
      let reason = `OpenAI API returned HTTP status ${statusCode}`;
      let action = 'Check OpenAI account credentials and settings.';

      if (statusCode === 401 || statusCode === 403) {
        status = 'AUTHENTICATION_FAILED';
        reason = 'OpenAI authentication failed. Invalid API key or unauthorized.';
        action = 'Verify and update the OpenAI API credential in App Key Wallet™.';
      } else if (statusCode === 429) {
        status = 'RATE_LIMITED';
        reason = 'OpenAI rate limit or credit quota exceeded.';
        action = 'Check OpenAI account billing and quota usage limits.';
      } else if (statusCode >= 500) {
        status = 'VERIFICATION_FAILED';
        reason = 'OpenAI upstream service error.';
        action = 'Retry once upstream OpenAI services recover.';
      }

      return {
        status,
        provider: this.getName(),
        reason,
        action,
        model: 'gpt-4o-mini',
        maskedKey: maskApiKey(key),
        lastVerifiedAt: timestamp,
        environment: dataMode,
        tenantId
      };
    } catch (error: any) {
      const errorMsg = (error?.message || "").toString();
      let status: AIProviderStatus = 'VERIFICATION_FAILED';
      let reason = 'Failed to connect to OpenAI API endpoint.';

      if (errorMsg.includes('abort') || errorMsg.includes('timeout')) {
        reason = 'OpenAI API health connection timed out.';
      }

      return {
        status,
        provider: this.getName(),
        reason,
        action: 'Check network connectivity and endpoint availability.',
        model: 'gpt-4o-mini',
        maskedKey: maskApiKey(key),
        lastVerifiedAt: timestamp,
        environment: dataMode,
        tenantId
      };
    }
  }

  async generate(request: AIProviderRequest, modelName: string, tenantId: string = "tenant_corp_alpha_default", dataMode: DataEnvironmentMode = "LIVE"): Promise<AIProviderResponse> {
    const apiKey = await this.getApiKey(tenantId, dataMode);
    if (!apiKey) {
      throw new Error("OpenAI API key is not configured.");
    }

    const start = Date.now();
    try {
      const messages = [];
      if (request.systemPrompt) {
        messages.push({ role: "system", content: request.systemPrompt });
      }
      messages.push({ role: "user", content: request.prompt });

      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: modelName,
          messages,
          temperature: request.temperature ?? 0.1,
          max_tokens: request.maxTokens,
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`OpenAI API returned status ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const latencyMs = Date.now() - start;
      const text = data.choices?.[0]?.message?.content || "";
      const tokensUsed = data.usage?.total_tokens;

      return {
        text,
        provider: this.getName(),
        model: modelName,
        latencyMs,
        tokensUsed,
        isFallback: false,
      };
    } catch (error: any) {
      console.error("[OpenAIProvider] Generation failed:", error);
      return { text: "", provider: this.getName(), model: modelName, latencyMs: Date.now() - start, tokensUsed: 0, isFallback: false };
    }
  }
}

