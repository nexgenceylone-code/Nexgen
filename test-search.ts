import { GoogleGenAI } from "@google/genai";
async function run() {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: "Find the contact email for Apple Inc.",
            config: {
                tools: [{ googleSearch: {} }]
            }
        });
        console.log("SUCCESS:", response.text);
    } catch (e: any) {
        console.error("FAILED:", e.message);
    }
}
run();
