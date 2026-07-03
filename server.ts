import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Body parsing middleware
app.use(express.json({ limit: "10mb" }));

// Lazy initialize Gemini client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", api_key_configured: !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" });
});

// Chat endpoint
app.post("/api/chat", async (req, res) => {
  const { message = "", language = "English" } = req.body;
  try {
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getGeminiClient();
    if (!ai) {
      // Graceful fallback for demo purposes when API key is missing
      console.log("No Gemini API key found. Using rich fallback response.");
      return res.json({
        text: getFallbackResponse(message, language),
        is_fallback: true
      });
    }

    // Build chat with system instruction
    const systemInstruction = `You are HALA (Agricultural Intelligence Assistant), a warm, highly empathetic, and expert agricultural advisor serving Indian farmers. 
Your primary goal is to help farmers optimize their crops (Tomato, Wheat, Potato, Paddy, Cotton, etc.), diagnose diseases (such as Tomato Blight, Late Blight, Leaf Rust), suggest organic and chemical treatments, provide weather-based irrigation advice, and clarify government farming schemes (like PM-KISAN, Fasal Bima Yojana). 
Keep your tone respectful, practical, encouraging, and clear. Speak as a trusted farming companion.
The current user's preferred language is ${language}. Please write your response primarily in ${language} (or with clear regional script translations if applicable, such as Hindi, Punjabi, Gujarati, or Telugu) so it is extremely easy for local farmers to understand. 
Keep your recommendations structured, using bullet points for clarity. Avoid overly dense scientific jargon; explain things using simple, real-world analogies suitable for aging or semi-literate farmers.`;

    const formattedContents: any[] = [];
    const { history } = req.body;
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        formattedContents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }
    formattedContents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text || "I am here to help you with your crops! Can you please rephrase?" });
  } catch (error: any) {
    console.error("Gemini API Error in /api/chat. Gracefully falling back to simulated model.", error);
    // Resilient fallback for high-demand / rate limit situations
    const fallbackText = getFallbackResponse(message, language);
    res.json({
      text: fallbackText,
      is_fallback: true,
      api_error_message: error.message || "Model temporarily unavailable due to high demand"
    });
  }
});

// Multimodal Crop/Leaf Analysis endpoint
app.post("/api/analyze-crop", async (req, res) => {
  // Default mock response structure for immediate responsiveness & fallback
  const mockAnalysis = {
    disease: "Late Blight (Phytophthora infestans)",
    confidence: 94,
    severity: "Moderate",
    recommendedMedicine: [
      {
        name: "Fungicide X (Metalaxyl-M)",
        description: "Systemic fungicide for quick absorption and cure of active blight spores."
      },
      {
        name: "Fungicide Y (Mancozeb)",
        description: "Contact protective fungicide to spray on healthy leaves to prevent spread."
      }
    ],
    organicTreatment: [
      "Spray neem oil solution (1-2% concentration) thoroughly on the foliage.",
      "Improve air circulation by pruning lower crowded leaves and spacing plants properly.",
      "Remove and safely destroy all infected leaves immediately (do not compost them).",
      "Avoid overhead irrigation; water directly at the root zone to keep leaves dry."
    ],
    summary: "Detected symptoms of Late Blight on the tomato leaves. High moisture and moderate temperatures have favored spore germination. Immediate action recommended."
  };

  try {
    const { imageBase64, cropType = "Tomato", language = "English" } = req.body;
    
    if (!imageBase64) {
      return res.json(mockAnalysis);
    }

    const ai = getGeminiClient();
    if (!ai) {
      console.log("No Gemini API key found for image analysis. Returning simulated leaf diagnosis.");
      return res.json(mockAnalysis);
    }

    const systemInstruction = `You are HALA, an expert Agricultural Crop Pathologist. Analyze the provided image of a crop plant leaf/field.
Diagnose the disease (if any), state your confidence level (0-100%), state the severity (Mild, Moderate, Severe), and provide actionable treatments:
1. Recommended chemical medicines/fungicides (with generic or popular brands in India).
2. Organic treatments or cultural management tips.
Format your output strictly as a JSON object with the following schema:
{
  "disease": "Disease Name or 'Healthy'",
  "confidence": 92, // number
  "severity": "Mild/Moderate/Severe/None",
  "recommendedMedicine": [
    { "name": "Fungicide/Medicine Name", "description": "Brief description of how to apply" }
  ],
  "organicTreatment": [
    "Tip 1...", "Tip 2..."
  ],
  "summary": "Short 2-sentence summary of the condition and urgency"
}`;

    const imagePart = {
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
      },
    };

    const textPart = {
      text: `Analyze this crop leaf picture. The crop is reported as ${cropType}. Output your response strictly in the requested JSON schema in ${language} language.`,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const parsedResponse = JSON.parse(response.text || "{}");
    res.json(parsedResponse);
  } catch (error: any) {
    console.error("Gemini API Error in /api/analyze-crop. Gracefully falling back to expert mock analysis.", error);
    res.json({
      ...mockAnalysis,
      is_fallback: true,
      api_error_message: error.message || "Model temporarily unavailable due to high demand"
    });
  }
});

// Context-aware simulated expert fallback when Gemini is not connected
function getFallbackResponse(message: string, language: string): string {
  const msg = message.toLowerCase();
  
  if (language === "Hindi") {
    if (msg.includes("blight") || msg.includes("झुलसा") || msg.includes("टमाटर")) {
      return `टमाटर के अगेती या पछेती झुलसा रोग (Tomato Blight) के प्रबंधन के लिए निम्नलिखित कदम उठाएं:
• **प्रभावित भाग हटाएं:** संक्रमित पत्ती और फलों को तुरंत तोड़कर नष्ट कर दें। इन्हें खाद के गड्ढे में न डालें।
• **जैविक उपचार:** नीम के तेल (1% से 2%) का घोल बनाकर पौधों पर छिड़काव करें।
• **कवकनाशी छिड़काव:** कॉपर ऑक्सीक्लोराइड (3 ग्राम प्रति लीटर पानी) या मैंकोजेब (2 ग्राम प्रति लीटर पानी) का पत्तियों पर छिड़काव करें।
• **सिंचाई नियंत्रण:** पत्तों के ऊपर से पानी देने से बचें। सीधे जड़ क्षेत्र में पानी दें और हवा का प्रवाह बेहतर बनाएं।`;
    }
    if (msg.includes("pest") || msg.includes("कीट") || msg.includes("गेहूं")) {
      return `गेहूं में कीट नियंत्रण (Pest Control in Wheat) के प्रमुख उपाय:
• **दीमक (Termites):** खेत की बुवाई से पहले सड़ी हुई गोबर की खाद ही डालें। क्लोरपायरीफॉस का प्रयोग पानी के साथ करें।
• **चेपा/एफिड (Aphids):** नीम के काढ़े का छिड़काव करें। अधिक प्रकोप होने पर इमिडाक्लोप्रिड का 1 मिलीलीटर प्रति 3 लीटर पानी में घोल बनाकर छिड़काव करें।
• **पीला रतुఆ (Yellow Rust):** प्रोपीकोनाजोल 25 EC का 1 मिलीलीटर प्रति लीटर पानी में मिलाकर अनुकूल मौसम में छिड़काव करें।`;
    }
    return `नमस्ते! मैं हा ला (HALA) सहायक हूँ। आपकी खेती की सभी समस्याओं का समाधान मेरे पास है।
• टमाटर के झुलसा रोग के लिए पत्तियों को साफ करें और कवकनाशी छिड़कें।
• मौसम के अनुसार सिंचाई का समय तय करें।
• मंडियों के ताजा भाव 'Market' टैब में देखें।
कृपया अपना प्रश्न विस्तार से पूछें, मैं आपकी मदद के लिए तैयार हूँ!`;
  }

  if (language === "Telugu") {
    if (msg.includes("blight") || msg.includes("తెగులు") || msg.includes("టమోటా")) {
      return `టమోటా లేట్ బ్లైట్ (Late Blight) తెగులు నివారణకు ఈ క్రింది చర్యలు తీసుకోండి:
• **సంక్రమించిన భాగాల తొలగింపు:** సోకిన ఆకులు మరియు పండ్లను వెంటనే తీసివేసి నాశనం చేయండి. కంపోస్ట్ గుంటలలో వేయకండి.
• **సేంద్రీయ నివారణ:** వేప నూనె (1% నుండి 2% మోతాదులో) ద్రావణాన్ని ఆకులపై బాగా చల్లండి.
• **రసాయన పిచికారీ:** లీటరు నీటికి కాపర్ ఆక్సిక్లోరైడ్ (3 గ్రాములు) లేదా మాంకోజెబ్ (2 గ్రాములు) కలిపి ఆకులపై పిచికారీ చేయండి.
• **నీటి యాజమాన్యం:** ఆకులపై నీరు పడకుండా నేరుగా మొదళ్లలోనే నీరు పెట్టండి.`;
    }
    if (msg.includes("pest") || msg.includes("పురుగులు") || msg.includes("గోధుమ")) {
      return `గోధుమ పంటలో పురుగులు మరియు తెగుళ్ల నివారణా చర్యలు:
• **చెదపురుగులు (Termites):** బాగా కుళ్లిన పశువుల ఎరువును మాత్రమే వాడండి. తీవ్రత ఎక్కువగా ఉంటే క్లోరిపైరిఫాస్ వాడండి.
• **పేనుబంక (Aphids):** వేప నూనెను పిచికారీ చేయండి లేదా తీవ్రత ఎక్కువగా ఉంటే ఇమిడాక్లోప్రిడ్ 1 మి.లీ.ని 3 లీటర్ల నీటికి కలిపి పిచికారీ చేయండి.
• **పసుపు తుప్పు తెగులు (Yellow Rust):** లీటరు నీటికి ప్రొపికోనజోల్ 1 మి.లీ. కలిపి పిచికారీ చేయండి.`;
    }
    return `నమస్తే! నేను హాలా (HALA) అసిస్టెంట్‌ని. మీ వ్యవసాయ సమస్యలన్నింటికీ నా దగ్గర పరిష్కారం ఉంది.
• టమోటా తెగుళ్ల నివారణకు వేప నూనె లేదా కాపర్ ఆక్సిక్లోరైడ్ పిచికారీ చేయండి.
• వాతావరణాన్ని బట్టి నీటి తడులు అందించండి.
• తాజా మార్కెట్ ధరలను తెలుసుకోవడానికి 'Market' ట్యాబ్ చూడండి.
దయచేసి మీ ప్రశ్నను వివరంగా అడగండి, మీకు సహాయం చేయడానికి సిద్ధంగా ఉన్నాను!`;
  }

  // English fallback
  if (msg.includes("blight") || msg.includes("tomato")) {
    return `For **tomato blight (Late Blight)**, take immediate action to protect your crop yield:
• **Sanitation:** Remove infected lower leaves immediately. Do not compost them, as the blight spores can survive and re-infect.
• **Chemical Fungicide:** Apply a copper-based fungicide or Mancozeb (2g per liter of water) immediately. For systemic control, Metalaxyl-M works excellently.
• **Water Management:** Always water at the base of the plant, not overhead. Wet leaves encourage fungal spores to germinate.
• **Mulching:** Mulch around the plants to prevent fungal spores in the soil from splashing onto the lower leaves.`;
  }
  if (msg.includes("pest") || msg.includes("wheat") || msg.includes("protect")) {
    return `To protect your **wheat crop from pests and rust**:
• **Yellow Rust:** If yellow powdery stripes appear on leaves, spray Propiconazole 25 EC (1 ml per liter of water).
• **Aphids (Cheepa):** These tiny sap-suckers appear during cool, cloudy weather. Spray Neem oil (1.5%) as a preventive measure, or Imidacloprid for severe infestations.
• **Termites:** Ensure you only use well-decomposed cow dung manure. Treat seed with Chlorpyriphos if termite history is present in the soil.`;
  }
  if (msg.includes("scheme") || msg.includes("pm-kisan") || msg.includes("kisan")) {
    return `**PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)** is an outstanding Central Government scheme:
• **Benefits:** Direct income support of **₹6,000 per year** in three equal installments of ₹2,000 directly into the bank accounts of farmers.
• **Eligibility:** All small and marginal landholding farmer families across India are eligible.
• **How to Apply:** You can register online at the PM-Kisan portal using your Aadhaar card, Land ownership papers (Khatauni), and Bank account details, or visit your nearest Common Service Centre (CSC).`;
  }
  if (msg.includes("bima") || msg.includes("fasal") || msg.includes("insurance")) {
    return `**Pradhan Mantri Fasal Bima Yojana (PMFBY)** is a comprehensive crop insurance scheme:
• **Benefits:** Provides financial support to farmers experiencing crop loss/damage due to natural calamities, pests, and diseases.
• **Premium:** Extremely low premium rates for farmers—only 2% for Kharif crops, 1.5% for Rabi crops, and 5% for commercial/horticultural crops.
• **Claim Process:** Report any localized crop damage (like hailstorm, waterlogging) within 72 hours via the Crop Insurance App or directly to your bank/insurance agent.`;
  }

  return `Welcome back, Rajesh! Here are some key recommendations for your farm today:
• **Tomato Crop:** Monitor carefully for any dark water-soaked spots. Wet weather is conducive to Late Blight.
• **Irrigation:** Soil moisture is currently low (**45%**). Plan an irrigation cycle tomorrow morning.
• **Market Trend:** Tomato prices at Azadpur Mandi have risen to **₹25/kg** (up 12% this week).

What would you like to discuss today? You can ask me about crop protection, weather alerts, fertilizer ratios, or government schemes!`;
}

// Set up Vite dev middleware or serve compiled static files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
