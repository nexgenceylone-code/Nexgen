import { AppKeyWalletService } from "../src/lib/appKeyWallet";

export class EmailProductionReadinessCheck {
    static async check(): Promise<{ ready: boolean, blockers: string[] }> {
        const blockers: string[] = [];
        
        const apiKey = await AppKeyWalletService.getKeyByProvider("SENDGRID", "LIVE") || "";
        if (!apiKey) {
            blockers.push("SENDGRID_API_CONFIGURED=false");
        } else if (!apiKey.startsWith("SG.")) {
            blockers.push("SENDGRID_API_INVALID_FORMAT=true");
        }
        
        if (!process.env.EMAIL_FROM && !process.env.SENDGRID_VERIFIED_SENDER) {
            blockers.push("SENDER_IDENTITY_VERIFIED=false");
        }
        
        return {
            ready: blockers.length === 0,
            blockers
        };
    }
}
