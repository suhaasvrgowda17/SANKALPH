export type SoilType = 'Sandy' | 'Clayey' | 'Loamy' | 'Silty' | 'Black Soil' | 'Red Soil';

export interface FarmerProfile {
  id: string;
  name: string;
  location: string;
  state: string;
  district: string;
  language: 'Kannada' | 'Hindi' | 'English' | 'Telugu' | 'Tamil' | 'Marathi' | 'Punjabi' | 'Gujarati';
  landSizeAcres: number;
  soilType: SoilType;
  primaryCrop: string;
  govId?: string;
}

export interface WeatherInfo {
  temp: number;
  condition: string;
  humidity: number;
  rainfallForecastMm: number;
  warning?: string;
  lastUpdated: string;
}

export interface DayForecast {
  day: string;
  temp: number;
  condition: string;
  rainfallMm: number;
}

export interface CropPrice {
  id: string;
  cropName: string;
  marketName: string;
  currentPrice: number; // in ₹ per quintal
  previousPrice: number;
  trend: 'up' | 'down' | 'stable';
  demandForecast: 'High' | 'Medium' | 'Low';
  historicalData: { date: string; price: number }[];
}

export interface AIRecommendation {
  id: string;
  farmerId: string;
  timestamp: string;
  queryText: string;
  detectedLanguage: string;
  cropName: string;
  recommendation: 'PLANT' | 'AVOID' | 'DELAY';
  confidenceScore: number; // e.g. 85
  riskLevel: 'Low' | 'Medium' | 'High';
  expectedIncome: number; // in ₹
  reasoning: string[];
  scientificExplanation: string;
  peerIntelligence: {
    matchingFarmersCount: number;
    successfulFarmersCount: number;
    successRate: number; // percentage
    peerOutcomes: string[];
  };
  smartTips: {
    fertilizer: string;
    waterAccess: string;
    pestRisk: string;
  };
}

export interface CommunityStory {
  id: string;
  farmerName: string;
  location: string;
  cropName: string;
  season: string;
  yieldReported: string; // e.g. "12 quintals"
  netProfit: number; // in ₹
  outcome: 'Success' | 'Neutral' | 'Failed';
  storyText: string;
  upvotes: number;
  comments: { id: string; authorName: string; text: string; timestamp: string }[];
  timestamp: string;
}

export interface GovScheme {
  id: string;
  name: string;
  benefit: string;
  subsidyPercentage: number;
  eligibility: string;
  applicationLink: string;
}

export interface DiseaseReport {
  cropName: string;
  findings: string;
  severity: 'Healthy' | 'Minor' | 'Moderate' | 'Critical';
  treatmentProtocol: string[];
  recommendedPesticide?: string;
}

export interface CropPlannerConfig {
  season: 'Kharif' | 'Rabi' | 'Zaid';
  budget: number;
  durationMonths: number;
}

export interface CropPlan {
  cropName: string;
  timelineWeeks: { week: number; task: string; alert?: string }[];
  estimatedCost: number;
  expectedRevenue: number;
  netMargin: number;
}
