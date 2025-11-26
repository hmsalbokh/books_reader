import { GoogleGenAI, Type } from "@google/genai";
import { GeminiAnalysis } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeShipmentType = async (shipmentType: string): Promise<GeminiAnalysis> => {
  if (!apiKey) {
    console.warn("API Key is missing. Returning mock data.");
    return {
      handlingInstructions: "مفتاح API غير متوفر. يرجى التعامل بحذر.",
      emoji: "📦",
      priorityLevel: "Medium"
    };
  }

  try {
    const prompt = `
      You are a logistics expert assistant.
      The user has scanned a shipment with the type: "${shipmentType}".
      
      Please provide:
      1. Brief handling instructions in Arabic (max 20 words).
      2. A relevant single emoji.
      3. A priority level based on fragility or value (High, Medium, Low).
      
      Respond in JSON format.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            handlingInstructions: { type: Type.STRING },
            emoji: { type: Type.STRING },
            priorityLevel: { type: Type.STRING, enum: ["High", "Medium", "Low"] }
          },
          required: ["handlingInstructions", "emoji", "priorityLevel"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as GeminiAnalysis;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      handlingInstructions: "يرجى اتباع إجراءات الشحن القياسية.",
      emoji: "📦",
      priorityLevel: "Low"
    };
  }
};
