export interface AIUsageRecord {
  id: string;
  provider: string;
  model: string;
  timestamp: string;
  latencyMs: number;
  success: boolean;
  tokensUsed?: number;
  error?: string;
  isFallback: boolean;
}

class AIUsageTrackerService {
  private records: AIUsageRecord[] = [];
  private readonly maxRecords = 500;

  track(record: Omit<AIUsageRecord, 'id' | 'timestamp'>) {
    const newRecord: AIUsageRecord = {
      ...record,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString()
    };
    
    this.records.unshift(newRecord);
    if (this.records.length > this.maxRecords) {
      this.records.pop();
    }
    
    console.log(`[AI_USAGE_TRACKER] Tracked call to ${record.provider} (${record.model}) - Success: ${record.success}, Latency: ${record.latencyMs}ms`);
  }

  getRecords(): AIUsageRecord[] {
    return this.records;
  }

  getStats() {
    const total = this.records.length;
    const successes = this.records.filter(r => r.success).length;
    const failures = total - successes;
    const avgLatency = total > 0 ? this.records.reduce((acc, r) => acc + r.latencyMs, 0) / total : 0;
    
    // Group by provider
    const providers: Record<string, { count: number, failures: number, totalLatency: number }> = {};
    for (const r of this.records) {
      if (!providers[r.provider]) {
        providers[r.provider] = { count: 0, failures: 0, totalLatency: 0 };
      }
      providers[r.provider].count++;
      if (!r.success) {
        providers[r.provider].failures++;
      }
      providers[r.provider].totalLatency += r.latencyMs;
    }

    const providerStats = Object.keys(providers).map(name => ({
      name,
      count: providers[name].count,
      failureRate: providers[name].count > 0 ? (providers[name].failures / providers[name].count) * 100 : 0,
      avgLatency: providers[name].count > 0 ? providers[name].totalLatency / providers[name].count : 0
    }));

    return {
      total,
      successes,
      failures,
      avgLatency,
      providerStats
    };
  }

  clear() {
    this.records = [];
  }
}

export const aiUsageTracker = new AIUsageTrackerService();
