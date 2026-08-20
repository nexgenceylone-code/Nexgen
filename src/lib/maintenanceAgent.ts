import { db } from '../db/index';
import { systemLogs } from '../db/schema';
import crypto from 'crypto';
import { getMySQLPool } from './firebase-admin';
import { callGeminiSafe } from './geminiRateLimiter';

export async function runMaintenanceCheck() {
  console.log("[MAINTENANCE_AGENT] Starting full system scan...");
  
  const issues: string[] = [];
  const healthReport: any = {
    timestamp: new Date().toISOString(),
    status: 'HEALTHY',
    checks: []
  };

  // 1. Environment Variables Check
  const requiredVars = ['GEMINI_API_KEY', 'SENDGRID_API_KEY', 'EMAIL_FROM'];
  for (const v of requiredVars) {
    if (!process.env[v] || process.env[v]?.includes("MY_") || process.env[v] === 'Secret value') {
      issues.push(`Missing or placeholder environment variable: ${v}`);
    }
  }

  // 2. Database Connectivity
  try {
    const pool = getMySQLPool();
    if (!pool) {
      issues.push("Database pool enrichment failed.");
    } else {
      await pool.execute("SELECT 1");
    }
  } catch (e: any) {
    issues.push(`Database connection failure: ${e.message}`);
  }

  // 3. AI Quota Scan (Check system logs for 429s)
  try {
    const [recentErrors] = await (getMySQLPool() as any).execute(
      "SELECT message FROM activity_logs WHERE type = 'SYSTEM_ERROR' AND created_at > NOW() - INTERVAL '1 HOUR' AND message LIKE '%429%'"
    );
    if (recentErrors && recentErrors.length > 0) {
      issues.push(`Recent AI Rate limits detected: ${recentErrors.length} events in the last hour.`);
    }
  } catch (e) {}


  // 3.5. Failed Emails Check (PROACTIVE FIX)
  try {
    const pool = getMySQLPool();
    const [failedEmails]: any = await pool.execute(
      "SELECT id FROM email_logs WHERE status LIKE 'FAILED%' AND created_at > NOW() - INTERVAL '1 HOUR'"
    );
    if (failedEmails && failedEmails.length > 0) {
      issues.push(`Recent Email Failures: ${failedEmails.length} failed attempts in the last hour.`);
    }
  } catch (e) {}

  // 4. Maintenance Summary
  if (issues.length > 0) {
    healthReport.status = 'DEGRADED';
    healthReport.issues = issues;
    console.warn(`[MAINTENANCE_AGENT] System issues detected:`, issues);

    // Maintenance AI Expert Analysis
    try {
        const advice = await callGeminiSafe(
            `Issues: ${issues.join("; ")}. Provide a concise, professional technical recommendation in 1 sentence for the developer.`,
            "You are the NexGen Ceylon Maintenance Intelligence node.",
            "gemini-2.5-flash"
        );
        healthReport.aiAdvice = advice;
    } catch (e) {
        console.error("[MAINTENANCE_AGENT] Maintenance AI failed:", e);
    }
  } else {
    console.log(`[MAINTENANCE_AGENT] System status: OPTIMAL`);
  }

  // Log the report
  try {
    await db.insert(systemLogs).values({
      id: crypto.randomUUID(),
      type: "SYSTEM_HEALTH_CHECK",
      message: `System Health: ${healthReport.status}. ${issues.length} issues identified.`,
      metadata: JSON.stringify(healthReport)
    });
  } catch (e) {
    console.error("[MAINTENANCE_AGENT] Failed to log health report:", e);
  }

  return healthReport;
}

export async function scheduleMaintenanceTask() {
    // Initial run
    await runMaintenanceCheck();
    
    // Periodic run every 30 minutes
    setInterval(async () => {
        try {
            await runMaintenanceCheck();
        } catch (e) {
            console.error("[MAINTENANCE_AGENT] Scheduled check failed:", e);
        }
    }, 30 * 60 * 1000);
}
