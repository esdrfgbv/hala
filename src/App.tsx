import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Mic,
  Camera,
  Sparkles,
  TrendingUp,
  CloudSun,
  FileText,
  MapPin,
  User,
  Map,
  BookOpen,
  ArrowLeft,
  Check,
  Loader2,
  Activity,
  ChevronRight,
  Settings,
  LogOut,
  Sun,
  Cloud,
  CloudRain,
  Volume2,
  VolumeX,
  Plus,
  Phone,
  Bell,
  WifiOff,
  Globe,
  Languages,
  Download,
  Share2,
  Crop,
  Compass,
  AlertCircle
} from "lucide-react";
import { Language, WeatherData, CropMarketData, Scheme, ChatMessage, ScanResult, FarmerInfo } from "./types";
import { initialFarmerInfo, defaultWeatherData, cropMarketDatabase, schemesDatabase } from "./data";

export default function App() {
  // Navigation states
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("English");
  const [activeTab, setActiveTab] = useState<"today" | "hala" | "market" | "guide">("today");
  
  // App context states
  const [farmer, setFarmer] = useState<FarmerInfo>(initialFarmerInfo);
  const [weather, setWeather] = useState<WeatherData>(defaultWeatherData);
  const [selectedCrop, setSelectedCrop] = useState<string>("Tomato");
  const [schemeFilter, setSchemeFilter] = useState<string>("all");
  
  // Hala AI State
  const [halaMode, setHalaMode] = useState<"chat" | "scan" | "voice">("chat");
  const [chatMessage, setChatMessage] = useState<string>("");
  const [chatLog, setChatLog] = useState<ChatMessage[]>([
    {
      id: "init-1",
      sender: "hala",
      text: "Namaste Rajesh! I am HALA, your AI farming partner. How can I help you with your crops today?",
      timestamp: new Date()
    }
  ]);
  const [isHalaTyping, setIsHalaTyping] = useState<boolean>(false);
  
  // Live Camera Scan State
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [viewingResult, setViewingResult] = useState<boolean>(false);
  const [isMapModalOpen, setIsMapModalOpen] = useState<boolean>(false);
  
  // Voice State
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string>("How do I protect my wheat from pests?");
  const [voiceReply, setVoiceReply] = useState<string>("");
  
  // Profile settings state
  const [showProfile, setShowProfile] = useState<boolean>(false);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [voiceAssistantOn, setVoiceAssistantOn] = useState<boolean>(true);
  const [notificationsOn, setNotificationsOn] = useState<boolean>(true);

  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  // Stop speaking if voiceAssistantOn is toggled off
  useEffect(() => {
    if (!voiceAssistantOn) {
      stopSpeaking();
    }
  }, [voiceAssistantOn]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);
  
  // Field Analysis States
  const [showFieldDetails, setShowFieldDetails] = useState<boolean>(false);
  const [fieldHeatmapMode, setFieldHeatmapMode] = useState<"moisture" | "biomass">("moisture");
  const [showHistoryModal, setShowHistoryModal] = useState<boolean>(false);

  // Chat scroll container reference
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom on chat changes
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog, isHalaTyping]);

  // Adjust greeting language when user changes languages
  useEffect(() => {
    const greetings: Record<Language, string> = {
      English: "Namaste Rajesh! I am HALA, your AI farming partner. How can I help you with your crops today?",
      Telugu: "నమస్తే రాజేష్! నేను హాలా (HALA), మీ ఏఐ వ్యవసాయ భాగస్వామి. ఈ రోజు మీ పంటల విషయమై మీకు నేను ఎలా సహాయపడగలను?",
      Hindi: "नमस्ते राजेश! मैं हा ला (HALA) हूँ, आपका एआई खेती साथी। आज मैं आपकी फसलों में कैसे मदद कर सकता हूँ?",
      Punjabi: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਰਾਜੇਸ਼! ਮੈਂ ਹਾਲਾ (HALA) ਹਾਂ, ਤੁਹਾਡਾ ਏਆਈ ਖੇਤੀ ਸਾਥੀ। ਅੱਜ ਮੈਂ ਤੁਹਾਡੀ ਫਸਲਾਂ ਵਿੱਚ ਕੀ ਸਹਾਇਤਾ ਕਰ ਸਕਦਾ ਹਾਂ?",
      Gujarati: "નમસ્તે રાજેશ! હું હાલા (HALA) છું, તમારો એઆઈ ખેતી સાથી. આજે હું તમારા પાકમાં કેવી રીતે મદદ કરી શકું?"
    };
    setChatLog([
      {
        id: "init-1",
        sender: "hala",
        text: greetings[selectedLanguage],
        timestamp: new Date()
      }
    ]);
  }, [selectedLanguage]);

  // Handle message sending
  const handleSendMessage = async (textToSend?: string) => {
    const finalMsg = textToSend || chatMessage;
    if (!finalMsg.trim()) return;

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: finalMsg,
      timestamp: new Date()
    };
    
    setChatLog(prev => [...prev, userMsg]);
    if (!textToSend) setChatMessage("");
    setIsHalaTyping(true);

    // Call server API for Gemini processing
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: finalMsg,
          language: selectedLanguage,
          history: chatLog.map(c => ({ role: c.sender === "user" ? "user" : "model", text: c.text }))
        })
      });
      const data = await response.json();
      
      setIsHalaTyping(false);
      setChatLog(prev => [
        ...prev,
        {
          id: `hala-${Date.now()}`,
          sender: "hala",
          text: data.text || "I am processing your query, let me check that details...",
          timestamp: new Date()
        }
      ]);
    } catch (e) {
      console.error(e);
      setIsHalaTyping(false);
      setChatLog(prev => [
        ...prev,
        {
          id: `hala-err-${Date.now()}`,
          sender: "hala",
          text: "I am having trouble connecting right now, but tomato blight can be sprayed with Copper Oxychloride (3g/L) or Neem oil (2%) to keep spores from spreading.",
          timestamp: new Date()
        }
      ]);
    }
  };

  // Trigger quick voice prompt query
  const startMockListening = () => {
    setIsListening(true);
    setVoiceReply("");
    stopSpeaking();
    
    // Simulate speech-to-text and AI response after 3 seconds
    setTimeout(async () => {
      setIsListening(false);
      const query = voiceTranscript;
      
      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: query, language: selectedLanguage })
        });
        const data = await response.json();
        setVoiceReply(data.text);
        
        // Speak response if speech is enabled
        if (voiceAssistantOn && "speechSynthesis" in window) {
          const synth = window.speechSynthesis;
          synth.cancel();
          const utterance = new SpeechSynthesisUtterance(data.text.replace(/[*#`•]/g, ""));
          utterance.lang = selectedLanguage === "Hindi" ? "hi-IN" : selectedLanguage === "Telugu" ? "te-IN" : "en-IN";
          utterance.onstart = () => setIsSpeaking(true);
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          synth.speak(utterance);
        }
      } catch (err) {
        const fallback = "To protect your wheat from pests, check for yellow rust and apply Propiconazole (1ml/L). If aphids are spotted, use a neem seed oil spray.";
        setVoiceReply(fallback);
        if (voiceAssistantOn && "speechSynthesis" in window) {
          const synth = window.speechSynthesis;
          synth.cancel();
          const utterance = new SpeechSynthesisUtterance(fallback);
          utterance.lang = selectedLanguage === "Hindi" ? "hi-IN" : selectedLanguage === "Telugu" ? "te-IN" : "en-IN";
          utterance.onstart = () => setIsSpeaking(true);
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          synth.speak(utterance);
        }
      }
    }, 4000);
  };

  // Trigger crop leaf scanning simulation
  const startCropScan = () => {
    setIsScanning(true);
    setScanResult(null);
    
    // Scan animation takes 3 seconds
    setTimeout(async () => {
      setIsScanning(false);
      
      // Call analyze-crop endpoint
      try {
        const res = await fetch("/api/analyze-crop", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cropType: selectedCrop, language: selectedLanguage })
        });
        const data = await res.json();
        setScanResult(data);
        setViewingResult(true);
      } catch (e) {
        setScanResult({
          disease: "Late Blight (Phytophthora)",
          confidence: 92,
          severity: "Moderate",
          recommendedMedicine: [
            { name: "Fungicide X", description: "Fungicide and collection results..." },
            { name: "Fungicide Y", description: "Ultimate crop protection..." }
          ],
          organicTreatment: [
            "Apply neem oil solution",
            "Improve air circulation",
            "Remove infected leaves"
          ],
          summary: "Tomato leaves show classic spots of late blight. Immediate copper-based fungicide spray recommended."
        });
        setViewingResult(true);
      }
    }, 3000);
  };

  // Helper translations for layout elements
  const translate = (key: string): string => {
    const dictionary: Record<string, Record<Language, string>> = {
      app_title: {
        English: "HALA Assistant",
        Telugu: "హాలా అసిస్టెంట్",
        Hindi: "हा ला सहायक",
        Punjabi: "ਹਾਲਾ ਸਹਾਇਕ",
        Gujarati: "હાલા સહાયક"
      },
      welcome_sub: {
        English: "Welcome to HALA - Your AI Farming Partner",
        Telugu: "హాలా కి స్వాగతం - మీ ఏఐ వ్యవసాయ భాగస్వామి",
        Hindi: "हा ला में आपका स्वागत है - आपका एआई खेती साथी",
        Punjabi: "ਹਾਲਾ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ - ਤੁਹਾਡਾ ਏਆਈ ਖੇਤੀ ਸਾਥੀ",
        Gujarati: "હાલામાં તમારું સ્વાગત છે - તમારો એઆઈ ખેતી સાથી"
      },
      get_started: {
        English: "Get Started",
        Telugu: "ప్రారంభించండి",
        Hindi: "शुरू करें",
        Punjabi: "ਸ਼ੁਰੂ ਕਰੋ",
        Gujarati: "શરૂ કરો"
      },
      today_tab: {
        English: "Today",
        Telugu: "ఈ రోజు",
        Hindi: "आज",
        Punjabi: "ਅੱਜ",
        Gujarati: "આજે"
      },
      hala_tab: {
        English: "Hala",
        Telugu: "హాలా",
        Hindi: "हा ला",
        Punjabi: "ਹਾਲਾ",
        Gujarati: "હાલા"
      },
      market_tab: {
        English: "Market",
        Telugu: "మార్కెట్",
        Hindi: "मंडी",
        Punjabi: "ਮੰਡੀ",
        Gujarati: "બજાર"
      },
      guide_tab: {
        English: "Guide",
        Telugu: "మార్గదర్శి",
        Hindi: "मार्गदर्शिका",
        Punjabi: "ਮਾਰਗਦਰਸ਼ਕ",
        Gujarati: "માર્ગદર્શિકા"
      },
      weather_title: {
        English: "Weather Forecast",
        Telugu: "వాతావరణ సూచన",
        Hindi: "मौसम पूर्वानुमान",
        Punjabi: "ਮੌਸਮ ਦੀ ਭਵਿੱਖਬਾਣੀ",
        Gujarati: "હવામાન આગાહી"
      }
    };
    return dictionary[key]?.[selectedLanguage] || dictionary[key]?.["English"] || key;
  };

  return (
    <div className="min-h-screen bg-neutral-900 flex justify-center items-center font-sans antialiased p-0 sm:p-4">
      {/* Visual device wrapper mimicking the iPhone mockup */}
      <div className="w-full max-w-md sm:max-w-[420px] h-screen sm:h-[860px] bg-[#f8faf8] sm:rounded-[40px] sm:shadow-2xl overflow-hidden relative flex flex-col border border-neutral-200">
        
        {/* Device Notch & Status bar for realistic look on desktop */}
        <div className="hidden sm:flex justify-between items-center px-8 pt-3 pb-1 bg-white text-xs font-semibold text-neutral-800 border-b border-neutral-100 z-50">
          <span>9:41</span>
          <div className="w-24 h-4 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2"></div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] bg-neutral-100 px-1 py-0.5 rounded text-green-700 font-bold">5G</span>
            <div className="w-5 h-2.5 border border-black rounded-sm p-0.5 flex items-center">
              <div className="w-3.5 h-full bg-black rounded-2xs"></div>
            </div>
          </div>
        </div>

        {/* Outer content container */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          
          <AnimatePresence mode="wait">
            {!hasStarted ? (
              // SCREEN 1: WELCOME SCREEN
              <motion.div
                key="welcome"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col justify-between p-6 bg-[#f8faf8]"
                id="screen-welcome"
              >
                {/* Header title */}
                <div className="text-center pt-2">
                  <h1 className="text-2xl font-extrabold text-[#0d631b] tracking-tight flex items-center justify-center gap-1.5">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                    HALA Assistant
                  </h1>
                </div>

                {/* Hero Illustration of Indian Farmer */}
                <div className="flex-1 my-4 flex items-center justify-center relative overflow-hidden rounded-[28px] bg-gradient-to-b from-sky-400 via-sky-200 to-[#1d622b] shadow-lg border border-white/20">
                  {/* Styled SVG elements making a glorious background field & farmer cartoon */}
                  <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
                    <defs>
                      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38bdf8" />
                        <stop offset="50%" stopColor="#bae6fd" />
                        <stop offset="100%" stopColor="#f0f9ff" />
                      </linearGradient>
                      <linearGradient id="fieldGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22c55e" />
                        <stop offset="100%" stopColor="#14532d" />
                      </linearGradient>
                      <linearGradient id="turbanGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#ef4444" />
                        <stop offset="100%" stopColor="#b91c1c" />
                      </linearGradient>
                    </defs>
                    
                    {/* Sky */}
                    <rect width="400" height="350" fill="url(#skyGrad)" />
                    
                    {/* Bright sun */}
                    <circle cx="310" cy="100" r="45" fill="#fef08a" opacity="0.8" className="animate-pulse" />
                    <circle cx="310" cy="100" r="35" fill="#fde047" />

                    {/* Fluffy clouds */}
                    <path d="M50 120 a30 30 0 0 1 60 0 a25 25 0 0 1 40 0 a30 30 0 0 1 0 10 a10 10 0 0 1 -100 0 z" fill="white" opacity="0.75" />
                    <path d="M220 160 a25 25 0 0 1 50 0 a20 20 0 0 1 30 0 a25 25 0 0 1 0 10 a10 10 0 0 1 -80 0 z" fill="white" opacity="0.6" />

                    {/* Green fields background hills */}
                    <path d="M0 320 Q120 260 240 310 T400 290 L400 600 L0 600 Z" fill="#15803d" />
                    <path d="M0 350 Q160 300 320 340 T400 320 L400 600 L0 600 Z" fill="url(#fieldGrad)" />
                    
                    {/* Visual details for crop rows */}
                    <line x1="50" y1="360" x2="10" y2="600" stroke="#16a34a" strokeWidth="4" />
                    <line x1="120" y1="360" x2="80" y2="600" stroke="#16a34a" strokeWidth="6" />
                    <line x1="200" y1="360" x2="180" y2="600" stroke="#15803d" strokeWidth="8" />
                    <line x1="280" y1="360" x2="300" y2="600" stroke="#16a34a" strokeWidth="6" />
                    <line x1="350" y1="360" x2="390" y2="600" stroke="#16a34a" strokeWidth="4" />

                    {/* Farmer Figure */}
                    {/* Head & Neck */}
                    <path d="M200 250 C230 250 230 310 200 310 C170 310 170 250 200 250 Z" fill="#fca5a5" />
                    {/* Mustache */}
                    <path d="M185 285 Q200 295 215 285 Q225 280 215 275 Q200 282 185 275 Q175 280 185 285 Z" fill="#1f2937" />
                    {/* Eyes */}
                    <circle cx="190" cy="268" r="3" fill="#1f2937" />
                    <circle cx="210" cy="268" r="3" fill="#1f2937" />
                    {/* Red Turban */}
                    <path d="M165 240 C165 200 235 200 235 240 Q200 220 165 240 Z" fill="url(#turbanGrad)" />
                    <path d="M175 230 C185 195 225 195 225 230 Z" fill="#dc2626" />
                    {/* Shoulder Wrap (Red Scarf) */}
                    <path d="M130 360 Q150 330 180 360 T220 370 L210 460 L140 460 Z" fill="#b91c1c" />
                    {/* Kurta Shirt */}
                    <path d="M140 350 Q200 320 260 350 L270 480 L130 480 Z" fill="#fcfbf7" stroke="#e4e4e7" strokeWidth="2" />
                    
                    {/* Left arm holding the phone */}
                    <path d="M255 355 Q300 340 310 400 L295 405 Z" fill="#fca5a5" />
                    
                    {/* Phone body */}
                    <rect x="302" y="320" width="38" height="70" rx="6" fill="#1f2937" stroke="#e4e4e7" strokeWidth="2" />
                    {/* Phone Screen with HALA Logo */}
                    <rect x="305" y="323" width="32" height="64" rx="4" fill="#f0fdf4" />
                    <circle cx="321" cy="350" r="10" fill="#22c55e" opacity="0.2" />
                    <circle cx="321" cy="350" r="6" fill="#15803d" />
                    <text x="313" y="375" fontSize="8" fontWeight="bold" fill="#15803d" fontFamily="sans-serif">HALA</text>
                  </svg>

                  {/* Absolute text banner inside hero mimicking mockup design */}
                  <div className="absolute bottom-0 inset-x-0 p-5 bg-gradient-to-t from-black/90 via-black/50 to-transparent text-white flex flex-col justify-end h-1/2">
                    <h2 className="text-2xl font-extrabold tracking-tight leading-tight">
                      Welcome to <br/>
                      <span className="text-[#88d982]">HALA</span> - Your AI Farming Partner
                    </h2>
                  </div>
                </div>

                {/* Language selection card panel */}
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 text-center">
                    Select Your Language / भाषा चुनें
                  </p>
                  
                  {/* Grid of five buttons */}
                  <div className="grid grid-cols-5 gap-1.5">
                    {[
                      { code: "English", text: "English", logo: <Globe className="w-4 h-4 text-emerald-600" /> },
                      { code: "Hindi", text: "Hindi (हिंदी)", logo: <span className="font-bold text-orange-600">भ</span> },
                      { code: "Punjabi", text: "Punjabi (ਪੰਜਾਬੀ)", logo: <span className="font-bold text-blue-600">ਪੰ</span> },
                      { code: "Gujarati", text: "Gujarati (ગુજરાતી)", logo: <span className="font-bold text-amber-600">ગુ</span> },
                      { code: "Telugu", text: "Telugu (తెలుగు)", logo: <span className="font-bold text-indigo-600">తె</span> }
                    ].map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => setSelectedLanguage(lang.code as Language)}
                        className={`flex flex-col items-center justify-center p-1.5 rounded-xl border transition-all ${
                          selectedLanguage === lang.code
                            ? "bg-emerald-50 border-emerald-600 shadow-sm"
                            : "bg-white border-neutral-200 hover:border-neutral-300"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 ${
                          selectedLanguage === lang.code ? "bg-emerald-100/80" : "bg-neutral-100"
                        }`}>
                          {lang.logo}
                        </div>
                        <span className="text-[10px] font-bold text-neutral-800 tracking-tight text-center truncate w-full">
                          {lang.text.split(" ")[0]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bottom CTA Button */}
                <div className="pt-4">
                  <button
                    onClick={() => setHasStarted(true)}
                    className="w-full py-4 bg-[#0d631b] hover:bg-[#1b6d24] text-white font-extrabold text-lg rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    {translate("get_started")}
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ) : (
              // SCREEN 2: MAIN WORKSPACE INTERFACE
              <motion.div
                key="workspace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col bg-[#f8faf8]"
              >
                {/* Top Action Header Bar */}
                <div className="bg-white border-b border-neutral-100 px-4 py-3 flex justify-between items-center z-10">
                  <div className="flex items-center gap-3">
                    {/* User profile icon on top left click opens profile screen */}
                    <button
                      onClick={() => setShowProfile(true)}
                      className="w-10 h-10 rounded-full overflow-hidden border-2 border-emerald-600/30 cursor-pointer relative"
                    >
                      <img
                        src={farmer.avatar}
                        alt="Profile avatar"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <div>
                      <h4 className="text-sm font-bold text-neutral-900 leading-none">
                        {farmer.name}
                      </h4>
                      <p className="text-[11px] font-medium text-neutral-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-red-500" />
                        {farmer.location}
                      </p>
                    </div>
                  </div>

                  <div className="text-center flex-1 hidden min-[360px]:block">
                    <span className="text-xs bg-emerald-50 text-[#0d631b] px-2.5 py-1 rounded-full font-bold">
                      {translate("app_title")}
                    </span>
                  </div>

                  {/* Actions right corner */}
                  <div className="flex items-center gap-2">
                    {isSpeaking && (
                      <button
                        onClick={stopSpeaking}
                        className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-full animate-pulse transition-all cursor-pointer flex items-center justify-center border border-red-200"
                        title="Stop speaking"
                        id="btn-stop-speaking-header"
                      >
                        <VolumeX className="w-5 h-5" />
                      </button>
                    )}
                    
                    <button
                      onClick={() => {
                        setWeather(prev => ({
                          ...prev,
                          temp: prev.temp === 32 ? 34 : 32
                        }));
                      }}
                      className="p-2 rounded-full hover:bg-neutral-100 transition-colors relative group"
                    >
                      <CloudSun className="w-5 h-5 text-neutral-600" />
                      <span className="absolute top-0 right-0 w-2 h-2 bg-emerald-500 rounded-full"></span>
                    </button>
                    
                    <button
                      onClick={() => setShowProfile(true)}
                      className="p-2 rounded-full hover:bg-neutral-100 transition-colors"
                    >
                      <Settings className="w-5 h-5 text-neutral-600" />
                    </button>
                  </div>
                </div>

                {/* Offline mode warning banner if enabled */}
                {offlineMode && (
                  <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center gap-2 text-xs text-amber-800 font-medium">
                    <WifiOff className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Offline Mode Enabled. Running local preloaded database.</span>
                  </div>
                )}

                {/* Screen Content Wrapper scrollable */}
                <div className="flex-1 overflow-y-auto no-scrollbar pb-6 px-4 pt-3">
                  <AnimatePresence mode="wait">
                    
                    {/* TAB 1: TODAY (DASHBOARD & WEATHER) */}
                    {activeTab === "today" && !showFieldDetails && (
                      <motion.div
                        key="tab-today"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                      >
                        {/* Weather Overview banner card */}
                        <div className="bg-gradient-to-br from-sky-400 to-blue-500 text-white rounded-3xl p-5 shadow-sm relative overflow-hidden">
                          {/* Floating backdrop weather elements */}
                          <div className="absolute right-2 top-2 opacity-15">
                            <Sun className="w-32 h-32 animate-spin-slow text-yellow-100" />
                          </div>

                          <div className="flex justify-between items-start">
                            <div>
                              <span className="text-xs bg-white/20 backdrop-blur-xs px-2.5 py-1 rounded-full font-bold">
                                {translate("weather_title")}
                              </span>
                              <h2 className="text-4xl font-extrabold tracking-tight mt-3">
                                {weather.temp}°C
                              </h2>
                              <p className="text-sm font-semibold mt-1">
                                {weather.condition} &bull; Sunny and warm
                              </p>
                            </div>
                            <div className="flex flex-col items-end">
                              <Sun className="w-14 h-14 text-yellow-200 animate-pulse" />
                              <span className="text-xs font-medium opacity-80 mt-1">Punjab, IN</span>
                            </div>
                          </div>

                          {/* 7-Day compact overview slider */}
                          <div className="mt-5 border-t border-white/20 pt-4 flex justify-between overflow-x-auto no-scrollbar gap-2">
                            {weather.forecast.map((f, idx) => (
                              <div key={idx} className="flex flex-col items-center shrink-0 min-w-[45px] bg-white/10 backdrop-blur-xs rounded-xl p-2">
                                <span className="text-[10px] font-bold opacity-80">{f.day}</span>
                                <span className="text-lg my-1">{f.icon}</span>
                                <span className="text-xs font-bold">{f.tempMax}°</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Farming Irrigation recommendation info card */}
                        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-start gap-3">
                          <div className="p-2.5 bg-emerald-100 text-[#0d631b] rounded-xl shrink-0">
                            <Activity className="w-5 h-5" />
                          </div>
                          <div>
                            <h5 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                              Farming Recommendation
                            </h5>
                            <p className="text-sm font-medium text-neutral-800 mt-1">
                              {weather.recommendation}
                            </p>
                          </div>
                        </div>

                        {/* Weather indicators grid */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white border border-neutral-100 rounded-2xl p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                              💧
                            </div>
                            <div>
                              <p className="text-[11px] text-neutral-400 font-bold uppercase leading-none">Humidity</p>
                              <h4 className="text-base font-extrabold text-neutral-800 mt-1">{weather.humidity}%</h4>
                            </div>
                          </div>

                          <div className="bg-white border border-neutral-100 rounded-2xl p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                              💨
                            </div>
                            <div>
                              <p className="text-[11px] text-neutral-400 font-bold uppercase leading-none">Wind Speed</p>
                              <h4 className="text-sm font-extrabold text-neutral-800 mt-1 truncate">{weather.windSpeed}</h4>
                            </div>
                          </div>

                          <div className="bg-white border border-neutral-100 rounded-2xl p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-yellow-50 text-yellow-600 flex items-center justify-center font-bold">
                              ☀️
                            </div>
                            <div>
                              <p className="text-[11px] text-neutral-400 font-bold uppercase leading-none">UV Index</p>
                              <h4 className="text-base font-extrabold text-neutral-800 mt-1">{weather.uvIndex}</h4>
                            </div>
                          </div>

                          <div className="bg-white border border-neutral-100 rounded-2xl p-4 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                              🌧️
                            </div>
                            <div>
                              <p className="text-[11px] text-neutral-400 font-bold uppercase leading-none">Rain Prob.</p>
                              <h4 className="text-base font-extrabold text-neutral-800 mt-1">{weather.rainProbability}%</h4>
                            </div>
                          </div>
                        </div>

                        {/* Satellite Field Analysis Card banner */}
                        <div className="bg-white border border-neutral-100 rounded-3xl p-4 shadow-xs space-y-3">
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="text-base font-extrabold text-neutral-900">
                                Plot B Field Analysis
                              </h3>
                              <p className="text-xs text-neutral-400">Moisture & Health diagnostic</p>
                            </div>
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                              Interactive Field
                            </span>
                          </div>

                          {/* Crop outline preview mini field map */}
                          <div
                            onClick={() => setShowFieldDetails(true)}
                            className="aspect-video w-full rounded-2xl bg-neutral-100 overflow-hidden relative cursor-pointer group shadow-inner border border-neutral-200"
                          >
                            <img
                              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=600&h=400"
                              alt="Satellite Farm fields"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            {/* Colorful temperature heat map overlay */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/40 via-yellow-300/30 to-emerald-500/10 mix-blend-color-burn"></div>
                            
                            {/* Scanning dynamic heat grids */}
                            <div className="absolute inset-x-8 inset-y-6 border-2 border-emerald-500/80 rounded-lg pointer-events-none flex flex-col justify-between">
                              <div className="w-4 h-4 border-t-2 border-l-2 border-emerald-500 -mt-0.5 -ml-0.5"></div>
                              <div className="w-4 h-4 border-b-2 border-r-2 border-emerald-500 -mb-0.5 -mr-0.5 self-end"></div>
                            </div>

                            {/* Floating Moisture label badge */}
                            <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs px-2 py-1 rounded-md shadow-md text-[10px] font-bold text-neutral-800 flex items-center gap-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                              Soil Moisture Heatmap
                            </div>
                          </div>

                          {/* Quick health score */}
                          <div className="flex justify-between items-center pt-1">
                            <div className="flex items-center gap-1.5">
                              <span className="text-lg font-bold text-neutral-800">Field Health:</span>
                              <span className="text-lg font-black text-emerald-600">8.2 / 10</span>
                            </div>
                            <button
                              onClick={() => setShowFieldDetails(true)}
                              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-0.5"
                            >
                              Open Details &rarr;
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {/* FIELD DETAILS PAGE (Drilldown from TAB 1) */}
                    {activeTab === "today" && showFieldDetails && (
                      <motion.div
                        key="screen-field-details"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-4"
                        id="screen-field-details"
                      >
                        {/* Navigation back */}
                        <button
                          onClick={() => setShowFieldDetails(false)}
                          className="flex items-center gap-1.5 text-xs font-bold text-neutral-600 hover:text-neutral-800 cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          Back to Dashboard
                        </button>

                        <div className="flex justify-between items-center">
                          <h2 className="text-lg font-extrabold text-neutral-900">
                            Satellite Field Diagnostic
                          </h2>
                          <div className="flex bg-neutral-200 p-0.5 rounded-lg text-[10px] font-bold">
                            <button
                              onClick={() => setFieldHeatmapMode("moisture")}
                              className={`px-2.5 py-1 rounded-md transition-colors ${
                                fieldHeatmapMode === "moisture" ? "bg-white text-emerald-800 shadow-xs" : "text-neutral-600"
                              }`}
                            >
                              Moisture
                            </button>
                            <button
                              onClick={() => setFieldHeatmapMode("biomass")}
                              className={`px-2.5 py-1 rounded-md transition-colors ${
                                fieldHeatmapMode === "biomass" ? "bg-white text-emerald-800 shadow-xs" : "text-neutral-600"
                              }`}
                            >
                              NDVI Biomass
                            </button>
                          </div>
                        </div>

                        {/* Large Heatmap Overlay Block */}
                        <div className="bg-white border border-neutral-100 rounded-3xl p-3 shadow-md space-y-3">
                          <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-inner border border-neutral-200">
                            {/* Underlay Satellite Field image */}
                            <img
                              src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=600&h=600"
                              alt="Satellite fields mapping zoom"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />

                            {/* Conditional Colorized heat maps based on mode */}
                            {fieldHeatmapMode === "moisture" ? (
                              // Moisture Heatmap: Blues and Yellows
                              <div className="absolute inset-0 bg-radial-gradient from-blue-600/50 via-yellow-200/30 to-blue-500/40 mix-blend-color"></div>
                            ) : (
                              // Biomass Heatmap: Greens and Yellows
                              <div className="absolute inset-0 bg-radial-gradient from-emerald-600/60 via-yellow-300/30 to-amber-700/50 mix-blend-multiply"></div>
                            )}

                            {/* Polygon boundaries representing Rajesh's plot bounds */}
                            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                              <polygon
                                points="25,30 75,25 85,75 35,85"
                                fill="none"
                                stroke="#10b981"
                                strokeWidth="1.5"
                                strokeDasharray="3,3"
                                className="animate-pulse"
                              />
                              <text x="38" y="55" fill="white" fontSize="4" fontWeight="bold" stroke="black" strokeWidth="0.5">Plot B (5 Acres)</text>
                            </svg>

                            {/* Map Legend card */}
                            <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-xs p-2.5 rounded-lg shadow-md max-w-[140px] border border-neutral-100">
                              <p className="text-[9px] font-extrabold uppercase text-neutral-400">Legend</p>
                              {fieldHeatmapMode === "moisture" ? (
                                <div className="space-y-1 mt-1">
                                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-neutral-800">
                                    <span className="w-2 h-2 rounded bg-blue-600"></span>
                                    Wet (High Moisture)
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-neutral-800">
                                    <span className="w-2 h-2 rounded bg-yellow-300"></span>
                                    Drier (Requires Irrigation)
                                  </div>
                                </div>
                              ) : (
                                <div className="space-y-1 mt-1">
                                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-neutral-800">
                                    <span className="w-2 h-2 rounded bg-emerald-600"></span>
                                    Dense Biomass
                                  </div>
                                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-neutral-800">
                                    <span className="w-2 h-2 rounded bg-amber-600"></span>
                                    Stressed/Dry Soil
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Health Score Meter Progress card */}
                        <div className="bg-white border border-neutral-100 rounded-3xl p-4 shadow-xs space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-neutral-700">Overall Field Health Score</span>
                            <span className="text-xl font-extrabold text-[#0d631b]">8.2 / 10</span>
                          </div>
                          
                          {/* Progress bar */}
                          <div className="w-full h-3 bg-neutral-100 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-red-500 via-yellow-400 to-green-600 rounded-full" style={{ width: "82%" }}></div>
                          </div>

                          {/* Quick AI summary text block */}
                          <div className="bg-amber-50 rounded-xl p-3 flex gap-2 items-start text-xs text-amber-800">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <p className="font-extrabold uppercase text-[10px] tracking-wider text-amber-900 leading-none">AI Insight</p>
                              <p className="font-semibold mt-1">Plot B shows low nitrogen levels. Leaf density is slightly reduced in the eastern boundary. Nitrogen-rich fertilizer (e.g. Urea) treatment advised.</p>
                            </div>
                          </div>
                        </div>

                        {/* Actions buttons */}
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => setFieldHeatmapMode(prev => prev === "moisture" ? "biomass" : "moisture")}
                            className="py-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl border border-emerald-200 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Crop className="w-4 h-4" />
                            Toggle Heatmap Mode
                          </button>
                          
                          <button
                            onClick={() => setShowHistoryModal(true)}
                            className="py-3 bg-white hover:bg-neutral-50 text-neutral-800 font-bold rounded-xl border border-neutral-200 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <FileText className="w-4 h-4" />
                            Historical Health Chart
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* TAB 2: HALA ASSISTANT (CHAT, SCAN, VOICE) */}
                    {activeTab === "hala" && (
                      <motion.div
                        key="tab-hala"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex flex-col h-full space-y-3"
                      >
                        {/* Sub nav mode buttons */}
                        <div className="grid grid-cols-3 gap-1 bg-neutral-100 p-1 rounded-2xl text-xs font-bold border border-neutral-200">
                          <button
                            onClick={() => { setHalaMode("chat"); setViewingResult(false); }}
                            className={`py-2 rounded-xl transition-all cursor-pointer ${
                              halaMode === "chat" ? "bg-white text-emerald-800 shadow-xs" : "text-neutral-500 hover:text-neutral-800"
                            }`}
                          >
                            💬 Chat
                          </button>
                          <button
                            onClick={() => { setHalaMode("scan"); setViewingResult(false); }}
                            className={`py-2 rounded-xl transition-all cursor-pointer ${
                              halaMode === "scan" ? "bg-white text-emerald-800 shadow-xs" : "text-neutral-500 hover:text-neutral-800"
                            }`}
                          >
                            📷 Crop Scan
                          </button>
                          <button
                            onClick={() => { setHalaMode("voice"); setViewingResult(false); }}
                            className={`py-2 rounded-xl transition-all cursor-pointer ${
                              halaMode === "voice" ? "bg-white text-emerald-800 shadow-xs" : "text-neutral-500 hover:text-neutral-800"
                            }`}
                          >
                            🎙️ Voice
                          </button>
                        </div>

                        {/* MODE A: CHAT ASSISTANT PANEL */}
                        {halaMode === "chat" && (
                          <div className="flex-1 flex flex-col justify-between overflow-hidden bg-white border border-neutral-100 rounded-3xl h-[470px]">
                            {/* Chat messages viewport */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                              {chatLog.map((c) => (
                                <div
                                  key={c.id}
                                  className={`flex ${c.sender === "user" ? "justify-end" : "justify-start"}`}
                                >
                                  <div className={`max-w-[85%] rounded-2xl p-3.5 text-sm leading-relaxed ${
                                    c.sender === "user"
                                      ? "bg-[#cbffc2] text-[#002204] font-semibold rounded-tr-none"
                                      : "bg-neutral-50 border border-neutral-100 text-neutral-800 rounded-tl-none whitespace-pre-wrap font-medium"
                                  }`}>
                                    {c.text}
                                    <span className="block text-[8px] opacity-40 mt-1.5 text-right">
                                      {c.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                    </span>
                                  </div>
                                </div>
                              ))}

                              {/* Typing indicator */}
                              {isHalaTyping && (
                                <div className="flex justify-start">
                                  <div className="bg-neutral-50 border border-neutral-100 rounded-2xl rounded-tl-none p-3 flex items-center gap-1.5">
                                    <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                                    <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                                  </div>
                                </div>
                              )}
                              
                              <div ref={chatEndRef} />
                            </div>

                            {/* Suggest quick queries chips */}
                            <div className="px-4 py-2 bg-neutral-50/50 border-t border-neutral-100 flex gap-2 overflow-x-auto no-scrollbar shrink-0">
                              {[
                                "What can I do about tomato blight?",
                                "Explain PM-KISAN benefits",
                                "Today's market trends"
                              ].map((chip) => (
                                <button
                                  key={chip}
                                  onClick={() => handleSendMessage(chip)}
                                  className="shrink-0 text-[10px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-100 px-3 py-1.5 rounded-full transition-colors cursor-pointer"
                                >
                                  {chip}
                                </button>
                              ))}
                            </div>

                            {/* Interactive Input Form bar */}
                            <div className="p-3 border-t border-neutral-100 flex items-center gap-2 bg-white shrink-0">
                              <button
                                onClick={() => {
                                  setHalaMode("scan");
                                  setViewingResult(false);
                                }}
                                className="p-2.5 rounded-full hover:bg-neutral-100 text-neutral-500 shrink-0 cursor-pointer"
                                title="Scan Crop Image"
                              >
                                <Camera className="w-5 h-5" />
                              </button>
                              <button
                                onClick={() => {
                                  setHalaMode("voice");
                                  setViewingResult(false);
                                }}
                                className="p-2.5 rounded-full hover:bg-neutral-100 text-neutral-500 shrink-0 cursor-pointer"
                                title="Voice Ask"
                              >
                                <Mic className="w-5 h-5" />
                              </button>
                              
                              <input
                                type="text"
                                placeholder="Ask HALA anything..."
                                value={chatMessage}
                                onChange={(e) => setChatMessage(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") handleSendMessage();
                                }}
                                className="flex-1 py-2 px-3 border border-neutral-200 rounded-2xl text-sm focus:outline-none focus:border-emerald-600 font-medium"
                              />

                              <button
                                onClick={() => handleSendMessage()}
                                className="p-2.5 bg-[#0d631b] text-white rounded-xl hover:bg-[#1b6d24] shrink-0 cursor-pointer"
                              >
                                <TrendingUp className="w-4 h-4 rotate-45" />
                              </button>
                            </div>
                          </div>
                        )}

                        {/* MODE B: CROP SCAN VIEWFINDER & DIAGNOSTICS */}
                        {halaMode === "scan" && !viewingResult && (
                          <div className="flex-1 bg-black rounded-3xl h-[470px] flex flex-col justify-between p-4 overflow-hidden relative border border-neutral-800 shadow-md">
                            {/* Bouncing leaf illustration as viewport backdrop */}
                            <div className="absolute inset-0 z-0 opacity-80 flex items-center justify-center">
                              {/* Glowing scanner sweep overlay */}
                              <div className="absolute inset-x-0 top-1/4 h-1 bg-green-500 shadow-[0_0_15px_#22c55e] animate-bounce z-10"></div>
                              
                              <svg className="w-4/5 h-4/5" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                                <rect width="100" height="100" fill="transparent" />
                                {/* Tomato plant stem leaf structures */}
                                <path
                                  d="M50 90 Q48 50 50 10"
                                  fill="none"
                                  stroke="#15803d"
                                  strokeWidth="2.5"
                                />
                                {/* Side leaves */}
                                <path
                                  d="M50 60 Q20 40 10 50 Q30 65 50 60"
                                  fill="#16a34a"
                                  stroke="#14532d"
                                  strokeWidth="1"
                                />
                                <path
                                  d="M50 40 Q80 20 90 30 Q70 45 50 40"
                                  fill="#22c55e"
                                  stroke="#15803d"
                                  strokeWidth="1"
                                />
                                {/* High-tech target box overlay matching mockup */}
                                <rect
                                  x="20"
                                  y="20"
                                  width="60"
                                  height="50"
                                  rx="8"
                                  fill="none"
                                  stroke="#22c55e"
                                  strokeWidth="2"
                                  className="animate-pulse"
                                />
                                <text x="35" y="80" fill="#22c55e" fontSize="5" fontWeight="bold" fontFamily="monospace">Scanning...</text>
                              </svg>
                            </div>

                            {/* Flash, Gallery controls bar */}
                            <div className="flex justify-between items-center z-10">
                              <span className="text-[10px] bg-red-600 text-white px-2.5 py-1 rounded-full font-bold uppercase tracking-wider animate-pulse">
                                Live Viewfinder
                              </span>
                              <span className="text-white font-extrabold text-xs">Crop Scan Live</span>
                              <div className="w-8 h-8 rounded-full bg-neutral-800/80 flex items-center justify-center text-white">
                                ⚡
                              </div>
                            </div>

                            {/* Interactive scanning feedback alerts text */}
                            <div className="text-center z-10 bg-black/60 backdrop-blur-xs p-3 rounded-2xl mx-2 border border-white/10">
                              <p className="text-xs text-green-400 font-bold">
                                AI hint: Move closer for better accuracy 🤳
                              </p>
                            </div>

                            {/* Big round shutter control buttons */}
                            <div className="flex flex-col items-center gap-3 z-10">
                              {/* Click Shutter button triggers scan simulation */}
                              <button
                                onClick={startCropScan}
                                disabled={isScanning}
                                className="w-16 h-16 rounded-full border-4 border-white bg-green-700 hover:bg-green-600 shadow-xl flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                              >
                                {isScanning ? (
                                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                                ) : (
                                  <Camera className="w-7 h-7 text-white" />
                                )}
                              </button>
                              
                              <button
                                onClick={() => setHalaMode("voice")}
                                className="text-xs bg-white/20 hover:bg-white/35 backdrop-blur-xs text-white border border-white/20 px-4 py-2 rounded-full font-bold flex items-center gap-1.5 cursor-pointer"
                              >
                                <Mic className="w-3.5 h-3.5" />
                                Switch to Voice
                              </button>
                            </div>
                          </div>
                        )}

                        {/* MODE B: SUB-VIEW: SCAN ANALYSIS REPORT */}
                        {halaMode === "scan" && viewingResult && scanResult && (
                          <div className="flex-1 bg-white border border-neutral-100 rounded-3xl p-4 overflow-y-auto no-scrollbar space-y-4 h-[470px]" id="screen-scan-analysis">
                            
                            {/* Report Header */}
                            <div className="flex justify-between items-center">
                              <button
                                onClick={() => setViewingResult(false)}
                                className="text-xs font-bold text-neutral-500 hover:text-neutral-700 flex items-center gap-1 cursor-pointer"
                              >
                                <ArrowLeft className="w-4 h-4" />
                                New Scan
                              </button>
                              <h3 className="text-sm font-extrabold text-neutral-800">Scan Analysis</h3>
                              <div className="flex gap-2">
                                <button className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-600">
                                  <Download className="w-4 h-4" />
                                </button>
                                <button className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-600">
                                  <Share2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Diagnosis Leaf Photo Card */}
                            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] shadow-inner border border-neutral-200">
                              <img
                                src="https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400&h=300"
                                alt="Diagnosed Tomato disease leaf"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                              {/* Highlight box around the disease spot matching mockup */}
                              <div className="absolute top-1/3 left-1/3 w-20 h-20 border-2 border-orange-500 shadow-[0_0_8px_#f97316] rounded-md animate-pulse"></div>
                            </div>

                            {/* Diagnosis metrics card matching mockup */}
                            <div className="bg-gradient-to-br from-emerald-50 to-green-100 border border-emerald-100 rounded-2xl p-4 space-y-3">
                              <h4 className="text-lg font-black text-emerald-950 leading-tight">
                                Disease Detected:<br/>
                                <span className="text-[#0d631b]">{scanResult.disease}</span>
                              </h4>

                              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                                <div className="bg-white/95 rounded-xl p-2.5 flex flex-col justify-center">
                                  <span className="text-[10px] text-neutral-400 font-extrabold uppercase leading-none">Confidence</span>
                                  <span className="text-emerald-700 text-sm font-black mt-1.5">{scanResult.confidence}%</span>
                                </div>
                                <div className="bg-white/95 rounded-xl p-2.5 flex flex-col justify-center">
                                  <span className="text-[10px] text-neutral-400 font-extrabold uppercase leading-none">Severity</span>
                                  <span className="text-amber-700 text-sm font-black mt-1.5">{scanResult.severity}</span>
                                </div>
                              </div>
                            </div>

                            {/* Recommended Chemical Medicines matching mockup */}
                            <div className="space-y-2">
                              <h4 className="text-sm font-extrabold text-neutral-900 uppercase tracking-wider text-[11px]">
                                Recommended Medicine
                              </h4>
                              
                              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                                {scanResult.recommendedMedicine.map((med, idx) => (
                                  <div key={idx} className="shrink-0 w-44 bg-neutral-50 border border-neutral-200/60 rounded-2xl p-3 flex gap-2.5 items-center">
                                    {/* Dummy bottle illustration */}
                                    <div className="w-10 h-14 bg-white border border-neutral-200 rounded-lg flex flex-col items-center justify-between p-1.5 shadow-xs relative shrink-0">
                                      <div className="w-6 h-2.5 bg-purple-600 rounded-xs"></div>
                                      <div className="w-full h-5 bg-emerald-500 rounded-2xs flex items-center justify-center">
                                        <span className="text-[5px] text-white font-extrabold">Fungicide</span>
                                      </div>
                                    </div>
                                    <div className="overflow-hidden">
                                      <h5 className="text-xs font-extrabold text-neutral-800 truncate">{med.name}</h5>
                                      <p className="text-[9px] text-neutral-500 mt-0.5 line-clamp-2">{med.description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Organic Treatments bulleted checklist */}
                            <div className="space-y-2 bg-neutral-50 border border-neutral-100 p-4 rounded-2xl">
                              <h4 className="text-sm font-extrabold text-neutral-950 uppercase tracking-wider text-[11px]">
                                Organic Treatment
                              </h4>
                              <ul className="space-y-1.5">
                                {scanResult.organicTreatment.map((tip, idx) => (
                                  <li key={idx} className="flex items-start gap-2 text-xs font-medium text-neutral-700">
                                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                    <span>{tip}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Bottom Maps CTA */}
                            <button
                              onClick={() => setIsMapModalOpen(true)}
                              className="w-full py-3.5 bg-[#0d631b] hover:bg-[#1b6d24] text-white font-extrabold rounded-2xl shadow-sm text-sm flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              <Map className="w-4 h-4" />
                              Find Nearby Shops
                            </button>
                          </div>
                        )}

                        {/* MODE C: VOICE ASSISTANT PULSING WAVEFORM */}
                        {halaMode === "voice" && (
                          <div className="flex-1 bg-gradient-to-b from-emerald-950 to-[#002204] text-white rounded-3xl h-[470px] flex flex-col justify-between p-6 overflow-hidden relative shadow-lg">
                            {/* Device indicators */}
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] bg-emerald-800 border border-emerald-700 px-2.5 py-1 rounded-full font-bold">
                                Voice Mode Active
                              </span>
                              <div className="flex gap-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                              </div>
                            </div>

                            {/* Transcription text display matching mockup */}
                            <div className="text-center space-y-3 z-10">
                              <p className="text-xs text-emerald-300 font-extrabold uppercase tracking-widest">
                                Spoken Question
                              </p>
                              <h2 className="text-xl font-extrabold px-4 italic leading-snug">
                                "{voiceTranscript}"
                              </h2>
                            </div>

                            {/* Core pulsing green waveform animation circle */}
                            <div className="flex justify-center items-center relative my-4">
                              <div className="w-32 h-32 rounded-full bg-emerald-500/10 absolute animate-pulse-wave-slow"></div>
                              <div className="w-24 h-24 rounded-full bg-emerald-500/20 absolute animate-pulse-wave"></div>
                              <div className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg relative">
                                <Mic className="w-7 h-7 text-[#002204]" />
                              </div>
                              
                              {/* Audio Waves graphic visualizer overlay */}
                              <div className="absolute w-44 h-1 bg-gradient-to-r from-transparent via-green-400 to-transparent opacity-60 flex gap-1 justify-center items-center">
                                {[1,2,3,4,3,2,1].map((val, idx) => (
                                  <div
                                    key={idx}
                                    className="w-1 bg-green-400 animate-bounce rounded-full"
                                    style={{
                                      height: `${val * 8}px`,
                                      animationDelay: `${idx * 0.15}s`,
                                      animationDuration: "0.8s"
                                    }}
                                  ></div>
                                ))}
                              </div>
                            </div>

                            {/* Voice Language selectors */}
                            <div className="flex flex-col items-center gap-3">
                              <div className="bg-neutral-800/80 backdrop-blur-xs px-3 py-1.5 rounded-full text-xs font-bold text-neutral-200 border border-neutral-700/50 flex items-center gap-1.5">
                                <Languages className="w-4 h-4 text-emerald-400" />
                                Voice Language: <span className="text-white font-black">{selectedLanguage}</span>
                              </div>

                              {/* Trigger button action */}
                              <button
                                onClick={isListening ? () => setIsListening(false) : startMockListening}
                                className={`w-full py-4 text-white font-extrabold text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all ${
                                  isListening
                                    ? "bg-red-600 hover:bg-red-500 animate-pulse"
                                    : "bg-[#0d631b] hover:bg-[#1b6d24]"
                                }`}
                              >
                                {isListening ? (
                                  <>
                                    <VolumeX className="w-4 h-4 animate-bounce" />
                                    Stop Listening
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-4 h-4" />
                                    Start Listening
                                  </>
                                )}
                              </button>
                            </div>

                            {/* Simulated Speak Feedback Drawer */}
                            <AnimatePresence>
                              {voiceReply && (
                                <motion.div
                                  initial={{ y: 80, opacity: 0 }}
                                  animate={{ y: 0, opacity: 1 }}
                                  exit={{ y: 80, opacity: 0 }}
                                  className="absolute bottom-16 inset-x-0 bg-neutral-900 border border-neutral-800 p-4 rounded-2xl text-xs space-y-1 z-20 shadow-xl"
                                >
                                  <div className="flex justify-between items-center text-emerald-400 font-bold uppercase tracking-wider text-[10px]">
                                    <span>HALA Voice Response</span>
                                    <button onClick={() => { setVoiceReply(""); stopSpeaking(); }} className="text-neutral-400 hover:text-white font-extrabold px-1">&times;</button>
                                  </div>
                                  <p className="text-neutral-200 font-semibold leading-relaxed line-clamp-3">
                                    {voiceReply}
                                  </p>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {/* TAB 3: MARKET (CROP CHALTS AND MANDI RATES) */}
                    {activeTab === "market" && (
                      <motion.div
                        key="tab-market"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                      >
                        {/* Search header crops */}
                        <div className="bg-white border border-neutral-100 rounded-2xl p-2 flex items-center gap-2">
                          <Search className="w-4 h-4 text-neutral-400 ml-2" />
                          <input
                            type="text"
                            placeholder="Search for crops (e.g. Tomato, Wheat)..."
                            value={selectedCrop}
                            onChange={(e) => setSelectedCrop(e.target.value)}
                            className="flex-1 text-xs font-semibold focus:outline-none bg-transparent"
                          />
                        </div>

                        {/* Crops Selection Pill Tabs */}
                        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                          {["Tomato", "Wheat", "Potato", "Paddy"].map((cropName) => (
                            <button
                              key={cropName}
                              onClick={() => setSelectedCrop(cropName)}
                              className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 border cursor-pointer transition-colors ${
                                selectedCrop.toLowerCase() === cropName.toLowerCase()
                                  ? "bg-[#0d631b] border-[#0d631b] text-white"
                                  : "bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300"
                              }`}
                            >
                              {cropName}
                            </button>
                          ))}
                        </div>

                        {/* Interactive Price Trend Chart container */}
                        {(() => {
                          const cropData = cropMarketDatabase[selectedCrop] || cropMarketDatabase["Tomato"];
                          return (
                            <div className="bg-white border border-neutral-100 rounded-3xl p-4 shadow-xs space-y-3">
                              <div>
                                <h3 className="text-base font-extrabold text-neutral-900 leading-tight">
                                  {cropData.crop} Price Trend (7 Days)
                                </h3>
                                <p className="text-xs text-neutral-400">Current average rate per kg</p>
                              </div>

                              {/* Beautiful custom responsive SVG Chart */}
                              <div className="w-full h-44 bg-gradient-to-b from-neutral-50/50 to-white rounded-xl relative border border-neutral-100/50 p-2">
                                <svg className="w-full h-full" viewBox="0 0 100 40" preserveAspectRatio="none">
                                  <defs>
                                    <linearGradient id="chartFillGrad" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="#f97316" stopOpacity="0.4" />
                                      <stop offset="100%" stopColor="#f97316" stopOpacity="0.0" />
                                    </linearGradient>
                                  </defs>
                                  
                                  {/* Grid lines */}
                                  <line x1="0" y1="10" x2="100" y2="10" stroke="#f1f5f9" strokeWidth="0.5" />
                                  <line x1="0" y1="20" x2="100" y2="20" stroke="#f1f5f9" strokeWidth="0.5" />
                                  <line x1="0" y1="30" x2="100" y2="30" stroke="#f1f5f9" strokeWidth="0.5" />

                                  {/* Bottom boundary line */}
                                  <line x1="0" y1="35" x2="100" y2="35" stroke="#cbd5e1" strokeWidth="0.5" />

                                  {/* Area chart path fill under-curve */}
                                  <path
                                    d="M 5,35 L 5,30 L 20,24 L 36,25 L 52,20 L 68,16 L 84,12 L 95,11 L 95,35 Z"
                                    fill="url(#chartFillGrad)"
                                  />

                                  {/* Line path drawing chart curve */}
                                  <path
                                    d="M 5,30 L 20,24 L 36,25 L 52,20 L 68,16 L 84,12 L 95,11"
                                    fill="none"
                                    stroke="#f97316"
                                    strokeWidth="1"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />

                                  {/* Circle dots representing data coordinates */}
                                  <circle cx="5" cy="30" r="1.5" fill="white" stroke="#f97316" strokeWidth="1" />
                                  <circle cx="20" cy="24" r="1.5" fill="white" stroke="#f97316" strokeWidth="1" />
                                  <circle cx="36" cy="25" r="1.5" fill="white" stroke="#f97316" strokeWidth="1" />
                                  <circle cx="52" cy="20" r="1.5" fill="white" stroke="#f97316" strokeWidth="1" />
                                  <circle cx="68" cy="16" r="1.5" fill="white" stroke="#f97316" strokeWidth="1" />
                                  <circle cx="84" cy="12" r="1.5" fill="white" stroke="#f97316" strokeWidth="1" />
                                  <circle cx="95" cy="11" r="1.5" fill="white" stroke="#f97316" strokeWidth="1" />
                                </svg>

                                {/* Horizontally spaced labels */}
                                <div className="absolute bottom-1 inset-x-4 flex justify-between text-[9px] font-bold text-neutral-400">
                                  <span>M</span>
                                  <span>T</span>
                                  <span>W</span>
                                  <span>T</span>
                                  <span>F</span>
                                  <span>S</span>
                                  <span>S</span>
                                </div>

                                {/* Floating indicators */}
                                <div className="absolute left-2 top-2 text-[8px] bg-neutral-100 text-neutral-500 px-1 py-0.5 rounded font-mono">
                                  ₹26
                                </div>
                                <div className="absolute left-2 top-14 text-[8px] bg-neutral-100 text-neutral-500 px-1 py-0.5 rounded font-mono">
                                  ₹22
                                </div>
                                <div className="absolute left-2 top-28 text-[8px] bg-neutral-100 text-neutral-500 px-1 py-0.5 rounded font-mono">
                                  ₹20
                                </div>

                                <div className="absolute right-4 top-4 text-[9px] bg-orange-500 text-white px-2 py-0.5 rounded-full font-extrabold flex items-center gap-0.5 shadow-sm">
                                  Peak ₹25.2
                                </div>
                              </div>

                              {/* Nearby Mandis comparison block */}
                              <div className="space-y-2">
                                <h4 className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider text-[11px]">
                                  Nearby Markets
                                </h4>
                                
                                <div className="space-y-2">
                                  {cropData.markets.map((m, idx) => (
                                    <div key={idx} className="bg-neutral-50 border border-neutral-100 rounded-2xl p-3.5 flex justify-between items-center hover:bg-neutral-100/50 transition-colors">
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center font-black">
                                          🏪
                                        </div>
                                        <div>
                                          <h5 className="text-xs font-extrabold text-neutral-800">{m.name}</h5>
                                          <p className="text-[10px] text-neutral-400 font-semibold">{m.distance} km away</p>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        <span className="text-sm font-extrabold text-orange-600">₹{m.price}/kg</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Purple HALA Prediction Card */}
                              <div className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl p-4 flex gap-3 items-center relative overflow-hidden shadow-xs">
                                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-xl shadow-inner shrink-0">
                                  🔮
                                </div>
                                <div>
                                  <h5 className="text-xs font-black uppercase tracking-wider text-purple-200">
                                    HALA Price Prediction
                                  </h5>
                                  <p className="text-xs font-bold mt-1 text-white leading-relaxed">
                                    {cropData.prediction}
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </motion.div>
                    )}

                    {/* TAB 4: SCHEMES & GUIDES */}
                    {activeTab === "guide" && (
                      <motion.div
                        key="tab-guide"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                      >
                        <h2 className="text-lg font-black text-neutral-900 px-1">
                          Government Welfare Schemes
                        </h2>

                        {/* Category filter Pills */}
                        <div className="flex gap-1 overflow-x-auto no-scrollbar pb-1">
                          {[
                            { code: "all", text: "All Categories" },
                            { code: "State", text: "State Support" },
                            { code: "Central", text: "Central schemes" },
                            { code: "Financial", text: "Financial Aid" },
                            { code: "Insurance", text: "Insurance Plans" }
                          ].map((pill) => (
                            <button
                              key={pill.code}
                              onClick={() => setSchemeFilter(pill.code)}
                              className={`px-3 py-1.5 rounded-full text-[10px] font-bold shrink-0 border cursor-pointer transition-colors ${
                                schemeFilter === pill.code
                                  ? "bg-[#0d631b] border-[#0d631b] text-white"
                                  : "bg-white border-neutral-200 text-neutral-600 hover:border-neutral-300"
                              }`}
                            >
                              {pill.text}
                            </button>
                          ))}
                        </div>

                        {/* List of scheme cards */}
                        <div className="space-y-3">
                          {schemesDatabase
                            .filter(s => schemeFilter === "all" || s.category === schemeFilter)
                            .map((scheme) => (
                              <div
                                key={scheme.id}
                                className="bg-white border border-neutral-100 rounded-3xl p-4 shadow-xs space-y-3.5 hover:shadow-md transition-shadow"
                              >
                                <div className="flex justify-between items-start">
                                  <div>
                                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded uppercase">
                                      {scheme.category} Scheme
                                    </span>
                                    <h3 className="text-base font-extrabold text-neutral-900 mt-1.5">
                                      {scheme.name}
                                    </h3>
                                  </div>
                                  <span className="text-[9px] font-bold text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded">
                                    Material 3
                                  </span>
                                </div>

                                <div className="space-y-1.5 text-xs font-semibold">
                                  <div className="text-neutral-800">
                                    <span className="text-neutral-400 font-bold block uppercase text-[9px] tracking-wider mb-0.5">Benefits</span>
                                    {scheme.benefits}
                                  </div>
                                  <div className="text-neutral-800">
                                    <span className="text-neutral-400 font-bold block uppercase text-[9px] tracking-wider mb-0.5">Eligibility</span>
                                    {scheme.eligibility}
                                  </div>
                                </div>

                                {/* "Ask HALA about this" triggers automatic conversation query */}
                                <button
                                  onClick={() => {
                                    setActiveTab("hala");
                                    setHalaMode("chat");
                                    handleSendMessage(`Explain ${scheme.name} scheme, its benefits, and how Rajesh can apply.`);
                                  }}
                                  className="w-full py-3 bg-[#0d631b] hover:bg-[#1b6d24] text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <Mic className="w-3.5 h-3.5" />
                                  Ask HALA about this
                                </button>
                              </div>
                            ))}
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>
                </div>

                {/* Floating Speaking Controller Bar */}
                <AnimatePresence>
                  {isSpeaking && (
                    <motion.div
                      initial={{ y: 50, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: 50, opacity: 0 }}
                      className="absolute bottom-16 inset-x-4 bg-emerald-950 text-white p-3 rounded-2xl shadow-xl flex items-center justify-between z-40 border border-emerald-800/30"
                    >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <span className="relative flex h-3 w-3 shrink-0">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                        </span>
                        <div className="overflow-hidden">
                          <p className="text-[9px] uppercase font-bold tracking-wider text-green-300">HALA is Speaking</p>
                          <p className="text-xs font-semibold truncate max-w-[190px]">
                            {voiceReply || "Answering farmer query..."}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={stopSpeaking}
                        className="bg-red-600 hover:bg-red-500 text-white font-extrabold text-[11px] px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                      >
                        <VolumeX className="w-3.5 h-3.5" />
                        Stop
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* BOTTOM NAVIGATION TAB BAR */}
                <div className="bg-white border-t border-neutral-100 py-2.5 px-4 flex justify-between items-center z-10">
                  {[
                    { id: "today", label: translate("today_tab"), icon: <CloudSun className="w-5 h-5" /> },
                    { id: "hala", label: translate("hala_tab"), icon: <Sparkles className="w-5 h-5" /> },
                    { id: "market", label: translate("market_tab"), icon: <TrendingUp className="w-5 h-5" /> },
                    { id: "guide", label: translate("guide_tab"), icon: <BookOpen className="w-5 h-5" /> }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id as any);
                        setViewingResult(false);
                      }}
                      className={`flex flex-col items-center justify-center min-w-[64px] transition-all cursor-pointer ${
                        activeTab === tab.id
                          ? "text-emerald-700 font-extrabold"
                          : "text-neutral-400 font-bold hover:text-neutral-600"
                      }`}
                    >
                      <div className={`p-1.5 rounded-2xl mb-0.5 transition-all ${
                        activeTab === tab.id ? "bg-emerald-50 text-[#0d631b]" : ""
                      }`}>
                        {tab.icon}
                      </div>
                      <span className="text-[10px] tracking-tight">{tab.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* PROFILE / SETTINGS OVERLAY PAGE */}
          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="absolute inset-0 bg-white z-50 flex flex-col justify-between"
                id="screen-profile"
              >
                {/* Profile Header */}
                <div className="px-5 py-4 border-b border-neutral-100 flex justify-between items-center">
                  <button
                    onClick={() => setShowProfile(false)}
                    className="p-1.5 hover:bg-neutral-100 rounded-full"
                  >
                    <ArrowLeft className="w-5 h-5 text-neutral-800" />
                  </button>
                  <h3 className="text-base font-extrabold text-neutral-900">Farmer Profile</h3>
                  <div className="w-8"></div> {/* Spacer balance */}
                </div>

                {/* Profile Body list */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5 no-scrollbar">
                  {/* Avatar Profile Card matching mockup */}
                  <div className="flex flex-col items-center text-center space-y-2 py-2">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-emerald-500 shadow-md">
                      <img
                        src={farmer.avatar}
                        alt="Profile edit picture"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-neutral-900">{farmer.name}</h4>
                      <p className="text-xs text-neutral-400 font-bold mt-1">Punjab, IN</p>
                    </div>
                  </div>

                  {/* Farm info detailed box matching mockup */}
                  <div className="bg-gradient-to-br from-emerald-50 to-green-100 border border-emerald-100 rounded-3xl p-4 space-y-3 shadow-xs">
                    <h5 className="text-sm font-black text-emerald-950">Farm Info</h5>
                    
                    <div className="bg-white/95 rounded-2xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-base">🌱</span>
                        <span className="text-xs font-bold text-neutral-500">Crops</span>
                      </div>
                      <span className="text-xs font-extrabold text-neutral-800">{farmer.crops.join(", ")}</span>
                    </div>

                    <div className="bg-white/95 rounded-2xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-base">📐</span>
                        <span className="text-xs font-bold text-neutral-500">Size</span>
                      </div>
                      <span className="text-xs font-extrabold text-neutral-800">{farmer.size}</span>
                    </div>
                  </div>

                  {/* Settings list options */}
                  <div className="space-y-1">
                    {/* Language selector menu row */}
                    <div className="py-3 px-1 border-b border-neutral-100 flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <Globe className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-extrabold text-neutral-800">Language Selection</span>
                      </div>
                      <div className="flex bg-neutral-100 p-0.5 rounded-lg text-[9px] font-black">
                        {["English", "Hindi", "Punjabi", "Gujarati", "Telugu"].map((lang) => (
                          <button
                            key={lang}
                            onClick={() => setSelectedLanguage(lang as Language)}
                            className={`px-1.5 py-1 rounded ${
                              selectedLanguage === lang ? "bg-[#0d631b] text-white shadow-xs" : "text-neutral-500"
                            }`}
                          >
                            {lang.substring(0,3)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Voice Assistant Speech Settings toggle */}
                    <div className="py-3 px-1 border-b border-neutral-100 flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <Mic className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-extrabold text-neutral-800">Voice Settings</span>
                      </div>
                      <button
                        onClick={() => setVoiceAssistantOn(!voiceAssistantOn)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 ${
                          voiceAssistantOn ? "bg-emerald-600" : "bg-neutral-200"
                        }`}
                      >
                        <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform duration-200 ${
                          voiceAssistantOn ? "translate-x-4.5" : "translate-x-0"
                        }`}></div>
                      </button>
                    </div>

                    {/* Offline mode toggle */}
                    <div className="py-3 px-1 border-b border-neutral-100 flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <WifiOff className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-extrabold text-neutral-800">Offline Cache Database</span>
                      </div>
                      <button
                        onClick={() => {
                          setOfflineMode(!offlineMode);
                        }}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 ${
                          offlineMode ? "bg-emerald-600" : "bg-neutral-200"
                        }`}
                      >
                        <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform duration-200 ${
                          offlineMode ? "translate-x-4.5" : "translate-x-0"
                        }`}></div>
                      </button>
                    </div>

                    {/* Notifications toggle */}
                    <div className="py-3 px-1 border-b border-neutral-100 flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <Bell className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-extrabold text-neutral-800">Alert Notifications</span>
                      </div>
                      <button
                        onClick={() => setNotificationsOn(!notificationsOn)}
                        className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 ${
                          notificationsOn ? "bg-emerald-600" : "bg-neutral-200"
                        }`}
                      >
                        <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-md transform duration-200 ${
                          notificationsOn ? "translate-x-4.5" : "translate-x-0"
                        }`}></div>
                      </button>
                    </div>

                    {/* Support row */}
                    <div className="py-3.5 px-1 border-b border-neutral-100 flex justify-between items-center cursor-pointer">
                      <div className="flex items-center gap-2.5">
                        <Phone className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-extrabold text-neutral-800">Cooperative Support Line</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-neutral-400" />
                    </div>
                  </div>
                </div>

                {/* Logout out footer */}
                <div className="p-5 border-t border-neutral-100">
                  <button
                    onClick={() => {
                      setHasStarted(false);
                      setShowProfile(false);
                    }}
                    className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-extrabold text-sm rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* HISTORICAL FIELD ANALYSIS POPUP MODAL */}
          <AnimatePresence>
            {showHistoryModal && (
              <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-white rounded-3xl p-5 w-full max-w-sm space-y-4 shadow-xl border border-neutral-100"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-extrabold text-neutral-900">Historical Health Index (12m)</h3>
                    <button
                      onClick={() => setShowHistoryModal(false)}
                      className="text-neutral-400 hover:text-neutral-600 font-extrabold text-lg px-2"
                    >
                      &times;
                    </button>
                  </div>

                  <p className="text-xs text-neutral-500">
                    A visual graph of NDVI vegetation density index showing seasonal peaks during monsoon sowing.
                  </p>

                  {/* Seasonal Bar graph chart */}
                  <div className="h-32 flex items-end justify-between px-2 pt-4 border-b border-neutral-200">
                    {[
                      { m: "J", h: 30 }, { m: "F", h: 40 }, { m: "M", h: 45 },
                      { m: "A", h: 32 }, { m: "M", h: 25 }, { m: "J", h: 65 },
                      { m: "J", h: 82 }, { m: "A", h: 80 }, { m: "S", h: 72 },
                      { m: "O", h: 58 }, { m: "N", h: 48 }, { m: "D", h: 35 }
                    ].map((month, idx) => (
                      <div key={idx} className="flex flex-col items-center gap-1 w-full">
                        <div
                          className="w-4 bg-emerald-600 rounded-t-xs hover:bg-emerald-500 transition-all cursor-pointer relative group"
                          style={{ height: `${month.h}px` }}
                        >
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 bg-neutral-900 text-white text-[8px] px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                            {month.h}%
                          </span>
                        </div>
                        <span className="text-[8px] font-bold text-neutral-400">{month.m}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between text-[10px] font-bold text-neutral-500">
                    <span>Sowing Monsoon peak (July)</span>
                    <span className="text-emerald-700">NDVI: 0.82 Max</span>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* NEARBY COOPERATIVE SHOPS MODAL MAP */}
          <AnimatePresence>
            {isMapModalOpen && (
              <div className="absolute inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  className="bg-white rounded-3xl p-5 w-full max-w-sm space-y-4 shadow-xl border border-neutral-100"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-extrabold text-neutral-900">Cooperative Fertilizer Shops</h3>
                    <button
                      onClick={() => setIsMapModalOpen(false)}
                      className="text-neutral-400 hover:text-neutral-600 font-bold text-lg px-2"
                    >
                      &times;
                    </button>
                  </div>

                  <p className="text-xs text-neutral-500">
                    Showing fertilizer and certified pesticide distribution centers near your coordinate in Punjab.
                  </p>

                  {/* Mock Map Vector layout */}
                  <div className="h-44 bg-neutral-100 rounded-2xl relative overflow-hidden border border-neutral-200 shadow-inner">
                    <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
                    {/* Map paths representing streets */}
                    <div className="absolute left-0 right-0 top-1/3 h-2 bg-white rotate-6"></div>
                    <div className="absolute left-1/4 right-1/4 top-0 bottom-0 w-2.5 bg-white -rotate-12"></div>
                    <div className="absolute left-1/2 right-0 bottom-1/4 h-2 bg-white -rotate-3"></div>

                    {/* Selected Shop Pin 1 */}
                    <div className="absolute top-1/4 left-1/3 text-center">
                      <div className="w-6 h-6 rounded-full bg-[#0d631b] flex items-center justify-center shadow-md border-2 border-white animate-bounce">
                        🏠
                      </div>
                      <span className="text-[8px] bg-neutral-900 text-white px-1 py-0.5 rounded font-black whitespace-nowrap absolute -bottom-4 left-1/2 -translate-x-1/2">
                        Iskcon Cooperative (3.2 km)
                      </span>
                    </div>

                    {/* Shop Pin 2 */}
                    <div className="absolute top-2/3 right-1/4 text-center">
                      <div className="w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center shadow-sm border-2 border-white">
                        🏪
                      </div>
                      <span className="text-[8px] bg-neutral-900/80 text-white px-1 py-0.5 rounded font-bold whitespace-nowrap absolute -bottom-4 left-1/2 -translate-x-1/2">
                        Punjab Agri Center (5.5 km)
                      </span>
                    </div>
                  </div>

                  {/* List detail */}
                  <div className="space-y-2">
                    <div className="p-3 bg-neutral-50 rounded-xl flex justify-between items-center text-xs font-semibold">
                      <div>
                        <h4 className="text-neutral-800 font-extrabold">Iskcon Fertilizer Cooperative</h4>
                        <p className="text-[10px] text-neutral-400">Stock availability: Fungicide X (In Stock)</p>
                      </div>
                      <a href="tel:+919876543210" className="p-2 bg-emerald-50 text-[#0d631b] hover:bg-emerald-100 rounded-lg">
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

        </div>
      </div>
    </div>
  );
}
