import { EmailProductionReadinessCheck } from "./server/EmailProductionReadinessCheck";

async function main() {
    console.log("=== EMAIL PRODUCTION READINESS GATE ===");
    console.log("SENDGRID_API_KEY Configured:", !!process.env.SENDGRID_API_KEY);
    console.log("SENDGRID_VERIFIED_SENDER/EMAIL_FROM Configured:", !!(process.env.SENDGRID_VERIFIED_SENDER || process.env.EMAIL_FROM));
    
    const readiness = await EmailProductionReadinessCheck.check();
    console.log("Readiness Result:", JSON.stringify(readiness, null, 2));
    
    process.exit(0);
}

main();
