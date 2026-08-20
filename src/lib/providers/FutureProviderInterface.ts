export type AIProviderStatus =
  | 'ACTIVE'
  | 'MISSING'
  | 'VERIFICATION_FAILED'
  | 'RATE_LIMITED'
  | 'AUTHENTICATION_FAILED'
  | 'NOT_CONFIGURED';

export interface ProviderVerificationResult {
  status: AIProviderStatus;
  provider: string;
  reason?: string;
  action?: string;
  latencyMs?: number;
  model?: string;
  maskedKey?: string;
  lastVerifiedAt?: string;
  environment?: string;
  tenantId?: string;
}

export function maskApiKey(key: string): string {
  if (!key) return '';
  if (key.length <= 8) return '****';
  const prefix = key.slice(0, 4);
  const suffix = key.slice(-4);
  return `${prefix}...${suffix}`;
}

export interface AIProviderResponse {
  text: string;
  provider: string;
  model: string;
  latencyMs: number;
  tokensUsed?: number;
  isFallback: boolean;
}

export interface AIProviderRequest {
  prompt: string;
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  tools?: any[];
  config?: any;
}

export interface FutureProviderInterface {
  getName(): string;
  getModels(): string[];
  generate(request: AIProviderRequest, modelName: string, tenantId?: string, dataMode?: any): Promise<AIProviderResponse>;
  isAvailable(tenantId?: string, dataMode?: any): Promise<boolean>;
  verifyProvider(tenantId?: string, dataMode?: any): Promise<ProviderVerificationResult>;
}

