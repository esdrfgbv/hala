import { WeatherData, CropMarketData, Scheme, FarmerInfo } from "./types";

export const initialFarmerInfo: FarmerInfo = {
  name: "Rajesh Kumar",
  location: "Punjab, IN",
  crops: ["Tomato", "Wheat"],
  size: "5 Acres",
  avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200&h=200" // A professional rural photo or fallback
};

export const defaultWeatherData: WeatherData = {
  temp: 32,
  condition: "Sunny",
  humidity: 65,
  windSpeed: "15 km/h NW",
  uvIndex: "High 8",
  rainProbability: 60,
  recommendation: "Good day for irrigation. Soil moisture is low at 45% capacity.",
  hourly: [
    { time: "1 PM", temp: 32, condition: "Sunny" },
    { time: "2 PM", temp: 33, condition: "Sunny" },
    { time: "3 PM", temp: 34, condition: "Cloudy" },
    { time: "4 PM", temp: 32, condition: "Rainy" },
    { time: "5 PM", temp: 30, condition: "Rainy" },
    { time: "6 PM", temp: 29, condition: "Cloudy" }
  ],
  forecast: [
    { day: "Today", tempMax: 34, tempMin: 24, condition: "Sunny", icon: "☀️" },
    { day: "Tomorrow", tempMax: 31, tempMin: 23, condition: "Cloudy", icon: "☁️" },
    { day: "Wed", tempMax: 28, tempMin: 22, condition: "Rainy", icon: "🌧️" },
    { day: "Thu", tempMax: 30, tempMin: 23, condition: "Rainy", icon: "🌧️" },
    { day: "Fri", tempMax: 33, tempMin: 24, condition: "Sunny", icon: "☀️" },
    { day: "Sat", tempMax: 35, tempMin: 25, condition: "Sunny", icon: "☀️" },
    { day: "Sun", tempMax: 32, tempMin: 24, condition: "Cloudy", icon: "☁️" }
  ]
};

export const cropMarketDatabase: Record<string, CropMarketData> = {
  Tomato: {
    crop: "Tomato",
    trend: [
      { day: "M", price: 21 },
      { day: "T", price: 22.3 },
      { day: "W", price: 22 },
      { day: "T", price: 23.1 },
      { day: "F", price: 24 },
      { day: "S", price: 24.9 },
      { day: "S", price: 25.2 }
    ],
    markets: [
      { name: "Azadpur Mandi", price: 25, distance: 12 },
      { name: "Okhla Mandi", price: 24.5, distance: 15 },
      { name: "Keshopur Mandi", price: 23.8, distance: 18 }
    ],
    prediction: "Tomato prices are expected to rise by 5% next week due to regional supply gaps."
  },
  Wheat: {
    crop: "Wheat",
    trend: [
      { day: "M", price: 18.5 },
      { day: "T", price: 18.6 },
      { day: "W", price: 18.8 },
      { day: "T", price: 18.9 },
      { day: "F", price: 19.1 },
      { day: "S", price: 19.3 },
      { day: "S", price: 19.5 }
    ],
    markets: [
      { name: "Khanna Mandi", price: 19.5, distance: 8 },
      { name: "Sirhind Mandi", price: 19.2, distance: 14 },
      { name: "Rajpura Mandi", price: 19.0, distance: 22 }
    ],
    prediction: "Wheat rates will remain stable; high government procurement is maintaining price support."
  },
  Potato: {
    crop: "Potato",
    trend: [
      { day: "M", price: 14.0 },
      { day: "T", price: 13.8 },
      { day: "W", price: 14.1 },
      { day: "T", price: 14.5 },
      { day: "F", price: 14.9 },
      { day: "S", price: 15.2 },
      { day: "S", price: 15.6 }
    ],
    markets: [
      { name: "Azadpur Mandi", price: 15.5, distance: 12 },
      { name: "Ghazipur Mandi", price: 14.8, distance: 24 },
      { name: "Okhla Mandi", price: 15.0, distance: 15 }
    ],
    prediction: "Potato prices are predicted to rise steadily over the next 10 days as cold storage withdrawals taper off."
  },
  Paddy: {
    crop: "Paddy (Rice)",
    trend: [
      { day: "M", price: 20.2 },
      { day: "T", price: 20.3 },
      { day: "W", price: 20.5 },
      { day: "T", price: 20.4 },
      { day: "F", price: 20.8 },
      { day: "S", price: 21.0 },
      { day: "S", price: 21.3 }
    ],
    markets: [
      { name: "Tarn Taran Mandi", price: 21.5, distance: 11 },
      { name: "Amritsar Mandi", price: 21.2, distance: 19 },
      { name: "Jalandhar Mandi", price: 20.9, distance: 35 }
    ],
    prediction: "Paddy prices will rise moderately. Demand from exporters is strong this month."
  }
};

export const schemesDatabase: Scheme[] = [
  {
    id: "pm-kisan",
    name: "PM-KISAN",
    category: "Central",
    benefits: "Direct income support of ₹6000/year in three equal installments of ₹2000 directly to landholding farmers' bank accounts.",
    eligibility: "Small and marginal landholding farmer families across India.",
    source: "Pradhan Mantri Kisan Samman Nidhi"
  },
  {
    id: "fasal-bima",
    name: "Fasal Bima Yojana",
    category: "Insurance",
    benefits: "Financial support and insurance cover to farmers in case of crop loss or damage arising out of natural calamities, pests, and diseases.",
    eligibility: "Farmers growing notified crops in notified areas with insurable interest.",
    source: "Pradhan Mantri Fasal Bima Yojana"
  },
  {
    id: "sinchayee",
    name: "PM Krishi Sinchayee Yojana",
    category: "Financial",
    benefits: "Financial assistance for drip/sprinkler irrigation systems (up to 55% subsidy for small/marginal farmers) to achieve 'More Crop Per Drop'.",
    eligibility: "Farmers holding valid agricultural land with accessible water source.",
    source: "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)"
  },
  {
    id: "soil-health",
    name: "Soil Health Card Scheme",
    category: "State",
    benefits: "Provides detailed soil nutrient analysis cards every 2 years along with customized fertilizer recommendations for targeted yields.",
    eligibility: "All landholder farmers across all Indian States.",
    source: "Ministry of Agriculture & Farmers Welfare"
  }
];
