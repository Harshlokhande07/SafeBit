
import { GoogleGenAI, Type } from "@google/genai";
import { FoodAnalysis, ChatMessage } from "../types";
import { SYSTEM_PROMPT, HINDI_PROMPT } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const cleanJSON = (str: string) => {
  try {
    const start = str.indexOf('{');
    const end = str.lastIndexOf('}');
    if (start === -1 || end === -1) return "{}";
    return str.substring(start, end + 1).trim();
  } catch (e) {
    return "{}";
  }
};

const foodAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    barcode: { type: Type.STRING, nullable: true },
    isHealthy: { type: Type.BOOLEAN },
    healthReason: { type: Type.STRING },
    safetyScore: { type: Type.NUMBER },
    status: { type: Type.STRING },
    riskLevel: { type: Type.STRING },
    chemicalPercentage: { type: Type.NUMBER },
    diseaseDetection: { type: Type.STRING },
    expiryPrediction: { type: Type.STRING },
    ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
    allergens: { type: Type.ARRAY, items: { type: Type.STRING } },
    freshnessStatus: { type: Type.STRING },
    harmfulAdditives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          risk: { type: Type.STRING },
          description: { type: Type.STRING }
        }
      }
    },
    storageAdvice: { type: Type.STRING },
    fruitSafetyTips: { type: Type.STRING, nullable: true },
    nutritionalInfo: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.NUMBER },
        protein: { type: Type.NUMBER },
        carbs: { type: Type.NUMBER },
        fat: { type: Type.NUMBER },
        fiber: { type: Type.NUMBER }
      }
    },
    summary: { type: Type.STRING }
  },
  required: ["name", "isHealthy", "safetyScore", "status"]
};

export const analyzeFoodImage = async (base64Image: string): Promise<FoodAnalysis> => {
  const imagePart = {
    inlineData: {
      mimeType: 'image/jpeg',
      data: base64Image.split(',')[1],
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [imagePart, { text: "Analyze this food substance scientifically. If fresh fruit, estimate pesticide risk and give wash tips. If packaged, check additives." }] },
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: foodAnalysisSchema,
    },
  });

  const text = response.text;
  if (!text) throw new Error("AI Signal Lost");

  try {
    const cleaned = cleanJSON(text);
    const parsed = JSON.parse(cleaned);
    
    // Safety Hydrator: Guarantees every field exists before hitting the UI
    return {
      name: parsed.name ?? "Unknown Substance",
      barcode: parsed.barcode ?? null,
      isHealthy: !!parsed.isHealthy,
      healthReason: parsed.healthReason ?? "Analysis indeterminate.",
      safetyScore: Number(parsed.safetyScore ?? 50),
      status: parsed.status ?? 'fresh',
      riskLevel: parsed.riskLevel ?? "Low",
      chemicalPercentage: Number(parsed.chemicalPercentage ?? 0),
      diseaseDetection: parsed.diseaseDetection ?? "Negative",
      expiryPrediction: parsed.expiryPrediction ?? "Stable",
      ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
      allergens: Array.isArray(parsed.allergens) ? parsed.allergens : [],
      freshnessStatus: parsed.freshnessStatus ?? "unknown",
      harmfulAdditives: Array.isArray(parsed.harmfulAdditives) ? parsed.harmfulAdditives : [],
      storageAdvice: parsed.storageAdvice ?? "Keep in optimal storage conditions.",
      fruitSafetyTips: parsed.fruitSafetyTips ?? null,
      nutritionalInfo: {
        calories: Number(parsed.nutritionalInfo?.calories ?? 0),
        protein: Number(parsed.nutritionalInfo?.protein ?? 0),
        carbs: Number(parsed.nutritionalInfo?.carbs ?? 0),
        fat: Number(parsed.nutritionalInfo?.fat ?? 0),
        fiber: Number(parsed.nutritionalInfo?.fiber ?? 0),
      },
      summary: parsed.summary ?? "Diagnostic complete."
    };
  } catch (err) {
    console.error("Hydration Error:", err);
    throw new Error("Data Corruption in Analysis");
  }
};

export const translateToHindi = async (text: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `${HINDI_PROMPT}\n${text}`,
  });
  return response.text || text;
};

export const getSaferAlternatives = async (foodName: string, lat?: number, lng?: number) => {
  const prompt = `Find healthy alternatives or organic suppliers for ${foodName} near ${lat}, ${lng}.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: prompt,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: lat && lng ? { latitude: lat, longitude: lng } : undefined
        }
      }
    }
  });
  
  return {
    text: response.text,
    places: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

export const chatWithAI = async (history: ChatMessage[], message: string): Promise<string> => {
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: { systemInstruction: "You are SafeBite AI Expert. Be brief, scientific, and helpful." }
  });
  const response = await chat.sendMessage({ message });
  return response.text || "Communication error.";
};
