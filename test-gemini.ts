import { GoogleGenAI } from "@google/genai";
async function run() {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const models = ["gemini-3.7-flash", "gemini-2.5-flash", "gemini-3.1-pro-preview", "gemini-3.5-flash"];
    for (const model of models) {
        try {
            const response = await ai.models.generateContent({
                model,
                contents: "Say hello"
            });
            console.log(model, "SUCCESS:", response.text);
        } catch (e: any) {
            console.error(model, "FAILED:", e.message.substring(0, 150));
        }
    }
}
run();
