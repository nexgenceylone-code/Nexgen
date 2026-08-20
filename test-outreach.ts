import { processOutreachQueue } from './src/lib/outreachSystem';
import { getMySQLPool } from './src/lib/firebase-admin';

async function run() {
  const pool = getMySQLPool();
  if (!pool) return;
  console.log("Checking outreach queue...");
  try {
     const [rows] = await pool.query("SELECT * FROM outreach_tasks");
     console.log("Tasks in DB:", rows);
     await processOutreachQueue();
  } catch (e) {
     console.error("Error:", e.message);
  }
}
run().then(() => process.exit(0));
