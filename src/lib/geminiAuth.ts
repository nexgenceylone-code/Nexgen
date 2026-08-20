import { SecretProvider } from "./providers/SecretProvider";
import { AppKeyWalletService, DataEnvironmentMode } from "./appKeyWallet";

export async function getApiKeys(tenantId: string = "tenant_corp_alpha_default", dataMode: DataEnvironmentMode = "LIVE"): Promise<string[]> {
    const envKey = process.env.GEMINI_API_KEY;
    const isValidKey = (k: string) => !!k && !k.includes("MY_GEMINI") && !k.startsWith("@") && k.trim().length > 10;

    try {
        const walletKey = await AppKeyWalletService.getKeyByProvider("GEMINI", dataMode, tenantId);
        if (walletKey && isValidKey(walletKey)) {
            return [walletKey];
        }
    } catch (e) {
        // Wallet bypass
    }

    try {
        const dbKeys = await SecretProvider.getAllActiveKeys("GEMINI");
        const validDbKeys = dbKeys ? dbKeys.filter(isValidKey) : [];
        if (validDbKeys.length > 0) {
            return validDbKeys;
        }
    } catch (e) {
        // DB provider bypass
    }

    if (envKey && isValidKey(envKey)) {
        try {
            await AppKeyWalletService.addKey({
                provider: "GEMINI",
                keyName: "System Gemini API Key",
                secretKey: envKey,
                dataMode,
                tenantId,
                performedBy: "system_initializer"
            });
        } catch (e) {
            // Ignore duplication
        }
        return [envKey];
    }

    // Fallback to any present env key if no other key valid
    if (envKey && !envKey.includes("MY_GEMINI")) {
        return [envKey];
    }

    return [];
}

export async function getApiKey(tenantId: string = "tenant_corp_alpha_default", dataMode: DataEnvironmentMode = "LIVE"): Promise<string | null> {
    const keys = await getApiKeys(tenantId, dataMode);
    if (keys.length === 0) return null;
    return keys[0];
}

