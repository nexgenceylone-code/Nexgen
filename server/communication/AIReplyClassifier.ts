import { GoogleGenAI } from "@google/genai";
import { getApiKey } from "../../src/lib/geminiAuth";

export class AIReplyClassifier {
  static async classify(body: string): Promise<string> {
    const key = await getApiKey();
    if (!key) {
      throw new Error("PROVIDER_NOT_CONFIGURED | Provider: GEMINI | Location: APP KEY WALLET → GEMINI → REGISTER CREDENTIAL");
    }
    const ai = new GoogleGenAI({ apiKey: key });

    const prompt = `Classify this email reply: "${body}". 
    Return ONLY one of these classifications: 
    POSITIVE_RESPONSE, NEGATIVE_RESPONSE, QUESTION, PRICE_NEGOTIATION, TERMS_NEGOTIATION, REQUEST_FOR_DOCUMENTS, REQUEST_FOR_QUOTATION, NOT_INTERESTED, OUT_OF_OFFICE, UNKNOWN`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text?.trim() || "UNKNOWN";
  }
}
