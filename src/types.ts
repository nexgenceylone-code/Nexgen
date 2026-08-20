export type DataEnvironmentMode = 'LIVE' | 'DEMO' | 'TEST';

export const RFQStatus = {
  OPEN: "OPEN",
  MATCHED: "MATCHED",
  CLOSED: "CLOSED"
} as const;
export type RFQStatus = typeof RFQStatus[keyof typeof RFQStatus];

export const DealStatus = {
  OPEN: "OPEN",
  NEGOTIATION: "NEGOTIATION",
  PAID: "PAID",
  CLOSED: "CLOSED"
} as const;
export type DealStatus = typeof DealStatus[keyof typeof DealStatus];

export interface RFQ {
  id: string;
  buyerName: string;
  country: string;
  material: string;
  quantity: string;
  status: RFQStatus;
  createdAt: string;
  email?: string;
  phone?: string;
  website?: string;
  companyDescription?: string;
}

export interface Supplier {
  id: string;
  name: string;
  country: string;
  categories: string[];
  verified: boolean;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  type: "CREDIT" | "DEBIT" | "ESCROW_LOCK" | "ESCROW_RELEASE";
  amount: number;
  currency: string;
  status: "WAITING" | "CLEARING" | "COMPLETED" | "NEGOTIATION" | string;
  description?: string;
  timestamp: string;
}

export interface AgentStatus {
  id: string;
  name: string;
  status: "ONLINE" | "OFFLINE" | "SYNCING" | "ALERT";
  telemetry: string;
  lastPulse: string;
}

export interface MatchResult {
  score: number;
  recommendation: string;
  matchId: string;
}

export interface B2BLead {
  buyerName: string;
  country: string;
  productRequirement: string;
  timestamp: string;
  email?: string;
  phone?: string;
  website?: string;
  aiInsight?: string;
  riskLevel?: string;
  dataSource?: string;
  companyDescription?: string;
}

export interface Deal {
  id: string;
  rfqId: string;
  supplierId: string;
  status: DealStatus;
  amount: number;
  lastUpdated: string;
}

export interface SupplierVerification {
  id: string;
  supplierId: string;
  requestedAt: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
}

export interface MarketInsight {
  id: string;
  industry: string;
  priceTrend: 'UP' | 'DOWN' | 'STABLE';
  demandLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  reportDate: string;
}

export interface Contract {
  id: string;
  rfqId: string;
  buyerId: string;
  supplierId: string;
  content: string;
  createdAt: string;
}
