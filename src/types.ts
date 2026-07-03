export type Language = "English" | "Hindi" | "Punjabi" | "Gujarati" | "Telugu";

export interface WeatherDay {
  day: string;
  tempMax: number;
  tempMin: number;
  condition: "Sunny" | "Cloudy" | "Rainy" | "Stormy";
  icon: string;
}

export interface HourlyForecast {
  time: string;
  temp: number;
  condition: "Sunny" | "Cloudy" | "Rainy";
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: string;
  uvIndex: string;
  rainProbability: number;
  recommendation: string;
  hourly: HourlyForecast[];
  forecast: WeatherDay[];
}

export interface MarketPrice {
  day: string;
  price: number;
}

export interface MarketDetail {
  name: string;
  price: number;
  distance: number;
}

export interface CropMarketData {
  crop: string;
  trend: MarketPrice[];
  markets: MarketDetail[];
  prediction: string;
}

export interface Scheme {
  id: string;
  name: string;
  category: "State" | "Central" | "Financial" | "Insurance";
  benefits: string;
  eligibility: string;
  source: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "hala";
  text: string;
  timestamp: Date;
  isAudio?: boolean;
}

export interface ScanResult {
  disease: string;
  confidence: number;
  severity: "Mild" | "Moderate" | "Severe";
  recommendedMedicine: Array<{ name: string; description: string }>;
  organicTreatment: string[];
  summary: string;
}

export interface FarmerInfo {
  name: string;
  location: string;
  crops: string[];
  size: string;
  avatar: string;
}
