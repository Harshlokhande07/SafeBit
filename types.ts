
export interface NutritionalInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface HarmfulAdditive {
  name: string;
  risk: 'low' | 'medium' | 'high';
  description: string;
}

export interface FoodAnalysis {
  name: string;
  barcode: string | null;
  isHealthy: boolean;
  healthReason: string;
  safetyScore: number;
  status: 'fresh' | 'consume-soon' | 'unsafe';
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  chemicalPercentage: number;
  diseaseDetection: string;
  expiryPrediction: string;
  ingredients: string[];
  allergens: string[];
  freshnessStatus: 'excellent' | 'good' | 'fair' | 'poor' | 'unknown';
  harmfulAdditives: HarmfulAdditive[];
  storageAdvice: string;
  fruitSafetyTips: string | null;
  nutritionalInfo: NutritionalInfo;
  summary: string;
}

export interface ScanResult {
  id: string;
  timestamp: number;
  image: string;
  analysis: FoodAnalysis;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface User {
  name: string;
  email: string;
  avatar?: string;
  language: 'en' | 'hi';
}
