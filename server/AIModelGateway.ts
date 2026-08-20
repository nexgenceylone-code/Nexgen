import { GoogleGenAI } from "@google/genai";
import { AppKeyWalletService } from "../src/lib/appKeyWallet";

export enum AIExecutionStatus {
    SUCCESS = "SUCCESS",
    QUOTA_LIMITED = "QUOTA_LIMITED",
    RETRYABLE = "RETRYABLE",
    INVALID_RESPONSE = "INVALID_RESPONSE",
    NO_RESULT = "NO_RESULT",
    PROVIDER_ERROR = "PROVIDER_ERROR"
}

export enum AITaskType {
    DEAL_SCORING = "DEAL_SCORING",
    CONTACT_RESEARCH = "CONTACT_RESEARCH",
    EMAIL_GENERATION = "EMAIL_GENERATION",
    REPLY_CLASSIFICATION = "REPLY_CLASSIFICATION",
    NEGOTIATION_ANALYSIS = "NEGOTIATION_ANALYSIS",
    FOLLOWUP_GENERATION = "FOLLOWUP_GENERATION"
}

export interface AIExecutionResult {
    status: AIExecutionStatus;
    text?: string;
    model?: string;
    provider?: string;
    reason?: string;
    sources?: string[];
}

export class AIModelGateway {
    static async executeTask(
        taskType: AITaskType,
        prompt: string,
        dealId?: string,
        forceJson: boolean = false
    ): Promise<AIExecutionResult> {
        const geminiKey = await AppKeyWalletService.getKeyByProvider("GEMINI", "LIVE");
        if (!geminiKey) {
            return {
                status: AIExecutionStatus.PROVIDER_ERROR,
                reason: "PROVIDER_NOT_CONFIGURED | Provider: GEMINI | Location: APP KEY WALLET → GEMINI → REGISTER CREDENTIAL"
            };
        }
        
        let models = ["gemini-2.5-flash"];
        
        const ai = new GoogleGenAI({ apiKey: geminiKey });
        let lastFailureReason = "Unknown error";

        for (const model of models) {
            try {
                const config: any = {};
                if (forceJson) {
                    config.responseMimeType = "application/json";
                }
                if (taskType === AITaskType.CONTACT_RESEARCH) {
                    config.tools = [{ googleSearch: {} }];
                }
                
                const response = await ai.models.generateContent({
                    model: model,
                    contents: prompt,
                    config
                });

                if (response && response.text) {
                    const sources: string[] = [];
                    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
                    if (chunks) {
                        for (const chunk of chunks) {
                            if (chunk.web?.uri) {
                                sources.push(chunk.web.uri);
                            }
                        }
                    }
                    return {
                        status: AIExecutionStatus.SUCCESS,
                        text: response.text,
                        model: model,
                        provider: "GEMINI",
                        sources: sources.length > 0 ? sources : undefined
                    };
                } else {
                    lastFailureReason = "Empty response";
                    continue;
                }
            } catch (error: any) {
                lastFailureReason = error.message;
                if (error.status === 429) {
                    continue; 
                } else if (error.status === 503 || error.status >= 500) {
                    continue;
                } else {
                    continue; 
                }
            }
        }
        
        return {
            status: AIExecutionStatus.QUOTA_LIMITED,
            reason: `All failover models exhausted. Last error: ${lastFailureReason}`
        };
    }
}
