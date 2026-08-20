async function main() {
    const key = process.env.SENDGRID_API_KEY || "";
    console.log("SENDGRID_API_KEY length:", key.length);
    console.log("Starts with SG.:", key.startsWith("SG."));
    console.log("First 3 chars:", key.substring(0, 3));
    console.log("Last 3 chars:", key.substring(key.length - 3));
    console.log("SENDGRID_VERIFIED_SENDER:", process.env.SENDGRID_VERIFIED_SENDER);
    console.log("EMAIL_FROM:", process.env.EMAIL_FROM);
    process.exit(0);
}
main().catch(console.error);
