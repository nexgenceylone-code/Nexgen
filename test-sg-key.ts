async function main() {
    const key = process.env.SENDGRID_API_KEY || "";
    if (!key.startsWith("SG.")) {
        console.log("SendGrid Key format invalid. Must start with SG.");
        process.exit(0);
    }
    const response = await fetch("https://api.sendgrid.com/v3/user/profile", {
        headers: {
            "Authorization": `Bearer ${key}`
        }
    });
    if (response.status === 200) {
        console.log("SendGrid API Key is VALID.");
    } else {
        console.log(`SendGrid API Key is INVALID. Status: ${response.status}`);
    }
}
main();
