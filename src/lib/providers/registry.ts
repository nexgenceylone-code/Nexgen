export enum ProviderCategory {
  AI = 'AI',
  LEAD = 'LEAD',
  COMMUNICATION = 'COMMUNICATION',
  AUTOMATION = 'AUTOMATION',
  PAYMENTS = 'PAYMENTS',
}

export enum ProviderStatus {
  NOT_CONFIGURED = 'NOT_CONFIGURED',
  CONFIGURED = 'CONFIGURED',
  ACTIVE = 'ACTIVE',
  VERIFICATION_FAILED = 'VERIFICATION_FAILED',
  AUTHENTICATION_FAILED = 'AUTHENTICATION_FAILED',
  RATE_LIMITED = 'RATE_LIMITED',
  UNAVAILABLE = 'UNAVAILABLE',
  DISABLED = 'DISABLED',
}

export interface ProviderDefinition {
  id: string;
  displayName: string;
  category: ProviderCategory;
  credentialType: string;
  environmentVariableName?: string;
  supportedCapabilities: string[];
  requiresHealthCheck: boolean;
}

export const PROVIDER_REGISTRY: ProviderDefinition[] = [
  { id: 'GEMINI', displayName: 'Gemini', category: ProviderCategory.AI, credentialType: 'API_KEY', supportedCapabilities: ['chat', 'routing'], requiresHealthCheck: true },
  { id: 'OPENAI', displayName: 'OpenAI', category: ProviderCategory.AI, credentialType: 'API_KEY', supportedCapabilities: ['chat', 'routing'], requiresHealthCheck: true },
  { id: 'ANTHROPIC', displayName: 'Claude', category: ProviderCategory.AI, credentialType: 'API_KEY', supportedCapabilities: ['chat', 'routing'], requiresHealthCheck: true },
  { id: 'XAI', displayName: 'Grok', category: ProviderCategory.AI, credentialType: 'API_KEY', supportedCapabilities: ['chat', 'routing'], requiresHealthCheck: true },
  { id: 'APOLLO', displayName: 'Apollo', category: ProviderCategory.LEAD, credentialType: 'API_KEY', supportedCapabilities: ['lead_enrichment'], requiresHealthCheck: true },
  { id: 'HUNTER', displayName: 'Hunter', category: ProviderCategory.LEAD, credentialType: 'API_KEY', supportedCapabilities: ['lead_enrichment'], requiresHealthCheck: true },
  { id: 'STRIPE', displayName: 'Stripe', category: ProviderCategory.PAYMENTS, credentialType: 'SECRET_KEY', supportedCapabilities: ['payments'], requiresHealthCheck: true },
  { id: 'PAYPAL', displayName: 'PayPal', category: ProviderCategory.PAYMENTS, credentialType: 'CLIENT_ID_SECRET', supportedCapabilities: ['payments'], requiresHealthCheck: true },
  { id: 'TWILIO', displayName: 'Twilio', category: ProviderCategory.COMMUNICATION, credentialType: 'API_KEY', supportedCapabilities: ['sms', 'whatsapp'], requiresHealthCheck: true },
  { id: 'SENDGRID', displayName: 'SendGrid', category: ProviderCategory.COMMUNICATION, credentialType: 'API_KEY', supportedCapabilities: ['email'], requiresHealthCheck: true },
  { id: 'MAKE', displayName: 'Make', category: ProviderCategory.AUTOMATION, credentialType: 'API_KEY', supportedCapabilities: ['automation'], requiresHealthCheck: true },
  { id: 'ZAPIER', displayName: 'Zapier', category: ProviderCategory.AUTOMATION, credentialType: 'API_KEY', supportedCapabilities: ['automation'], requiresHealthCheck: true },
];

export function getProvider(id: string): ProviderDefinition | undefined {
  return PROVIDER_REGISTRY.find(p => p.id === id);
}
