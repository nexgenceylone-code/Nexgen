import { SecretProvider } from "./providers/SecretProvider";
import { AppKeyWalletService, DataEnvironmentMode } from "./appKeyWallet";

export async function getOpenAIApiKeys(tenantId: string = "tenant_corp_alpha_default", dataMode: DataEnvironmentMode = "LIVE"): Promise<string[]> {
    try {
        const walletKey = await AppKeyWalletService.getKeyByProvider("OPENAI", dataMode, tenantId);
        if (walletKey) {
            return [walletKey];
        }
    } catch (e) {
        // Wallet bypass
    }

    try {
        const dbKeys = await SecretProvider.getAllActiveKeys("OPENAI");
        if (dbKeys && dbKeys.length > 0) {
            return dbKeys;
        }
    } catch (e) {
        // DB provider bypass
    }

    const envKey = process.env.OPENAI_API_KEY;
    if (envKey && !envKey.includes("MY_OPENAI") && envKey.trim().length > 0) {
        try {
            await AppKeyWalletService.addKey({
                provider: "OPENAI",
                keyName: "System OpenAI API Key",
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

    return [];
}

export async function getOpenAIApiKey(tenantId: string = "tenant_corp_alpha_default", dataMode: DataEnvironmentMode = "LIVE"): Promise<string | null> {
    const keys = await getOpenAIApiKeys(tenantId, dataMode);
    if (keys.length === 0) return null;
    return keys[0];
}
