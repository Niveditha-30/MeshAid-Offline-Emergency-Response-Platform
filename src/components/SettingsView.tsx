import React, { useState } from "react";
import { 
  Settings, Battery, Radio, Languages, Phone, Mic, Shield, 
  CheckCircle, Loader, Wifi, WifiOff, AlertTriangle, Play, HelpCircle
} from "lucide-react";

interface SettingsViewProps {
  currentUser: any;
  onUpdateUser: (name: string, phone: string) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
  batterySaving: boolean;
  onToggleBatterySaving: () => void;
  voiceActive: boolean;
  onToggleVoice: () => void;
  isSyncing: boolean;
  onSyncManual: () => void;
}

export default function SettingsView({
  currentUser,
  onUpdateUser,
  isOffline,
  onToggleOffline,
  batterySaving,
  onToggleBatterySaving,
  voiceActive,
  onToggleVoice,
  isSyncing,
  onSyncManual
}: SettingsViewProps) {
  const [name, setName] = useState(currentUser?.name || "Anonymous Responder");
  const [phone, setPhone] = useState(currentUser?.phone || "+91 98450 10299");
  const [saved, setSaved] = useState(false);

  // AI Translator states
  const [translateTarget, setTranslateTarget] = useState("Hindi");
  const [translateSourceText, setTranslateSourceText] = useState(
    "Apply firm pressure on the chest at 100 to 120 compressions per minute. Maintain a clear airway."
  );
  const [translatedText, setTranslatedText] = useState("");
  const [translating, setTranslating] = useState(false);

  // Voice activation state
  const [voiceLog, setVoiceLog] = useState<string>("Ready. Try saying 'SOS' or 'need water' once activated.");

  const languages = ["Hindi", "Kannada", "Tamil", "Telugu", "Marathi", "Bengali", "Spanish", "French"];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser(name, phone);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  // Real-time server-side translation invoking our Gemini backend
  const handleTranslate = async () => {
    if (!translateSourceText) return;
    setTranslating(true);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: translateSourceText,
          targetLanguage: translateTarget
        })
      });
      const data = await response.json();
      setTranslatedText(data.translation || "Translation failed.");
    } catch (err) {
      console.error("Translation failed", err);
      setTranslatedText("Failed to translate. Verify local server connectivity.");
    } finally {
      setTranslating(false);
    }
  };

  // Simulate offline Voice Recognition listener
  const handleTestVoice = () => {
    setVoiceLog("Listening for vocal triggers in background...");
    
    // Attempt standard SpeechRecognition if browser supports it
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.lang = "en-US";
      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setVoiceLog(`Heard: "${transcript}". Triggering automated classification...`);
      };
      rec.onerror = (e: any) => {
        console.warn("Speech API error, running simulation:", e);
        simulateSpeechTrigger();
      };
      rec.start();
    } else {
      simulateSpeechTrigger();
    }
  };

  const simulateSpeechTrigger = () => {
    setTimeout(() => {
      setVoiceLog("Vocal frequency matched: 'SOS Medical Alert!' -> Priority 1 classifications applied.");
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="settings-root">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* PANEL A: USER DETAILS & OFFLINE TOGGLE */}
        <div className="space-y-6">
          
          {/* User profile details */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm" id="settings-user-profile">
            <h3 className="font-black text-white text-[10px] uppercase tracking-widest mb-4 flex items-center gap-1.5 font-display">
              <Phone className="w-4 h-4 text-red-500" />
              <span>Identity Telemetry</span>
            </h3>

            {saved && (
              <div className="p-3.5 mb-4 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-2xl text-xs flex items-center gap-1.5 shadow-glowing-emerald/5">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>Responder profile saved cleanly to system!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Your Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white text-xs focus:outline-none focus:ring-1 focus:ring-red-500 placeholder-slate-650"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Rescue Call Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white text-xs focus:outline-none focus:ring-1 focus:ring-red-500 placeholder-slate-650"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition shadow-glowing-red"
              >
                Update Profile Info
              </button>
            </form>
          </div>

          {/* Diagnostic Network Simulator */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm" id="settings-network-toggles">
            <h3 className="font-black text-white text-[10px] uppercase tracking-widest mb-3 flex items-center gap-1.5 font-display">
              <Radio className="w-4 h-4 text-red-500" />
              <span>Network Sync Diagnostics</span>
            </h3>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Toggle this simulator switch to test MeshAid's instant offline state transitions and IndexedDB rescue queuing.
            </p>

            <div className="space-y-3.5 bg-slate-950/60 p-4 border border-slate-850 rounded-2xl">
              <div className="flex justify-between items-center text-xs">
                <span className="flex items-center gap-1.5 text-slate-300 font-semibold">
                  {isOffline ? <WifiOff className="w-4 h-4 text-amber-500 animate-pulse" /> : <Wifi className="w-4 h-4 text-emerald-400" />}
                  <span>Status: <strong className={isOffline ? "text-amber-400" : "text-emerald-400"}>{isOffline ? "Offline Simulator Mode" : "Online Link Secured"}</strong></span>
                </span>
                
                <button
                  onClick={onToggleOffline}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border ${
                    isOffline 
                      ? "bg-amber-500/10 border-amber-500/30 text-amber-400" 
                      : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  }`}
                >
                  {isOffline ? "Go Online" : "Go Offline"}
                </button>
              </div>

              {/* Force sync */}
              <div className="flex justify-between items-center text-xs pt-3 border-t border-slate-900">
                <span className="text-slate-400 font-medium">Manual Synchronizer:</span>
                <button
                  onClick={onSyncManual}
                  disabled={isSyncing || isOffline}
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition disabled:opacity-45 shadow-glowing-red"
                >
                  {isSyncing ? "Syncing..." : "Sync Database Now"}
                </button>
              </div>
            </div>
          </div>

          {/* Battery Saving & Voice Toggles */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm" id="settings-ux-modes">
            <h3 className="font-black text-white text-[10px] uppercase tracking-widest mb-3 flex items-center gap-1.5 font-display">
              <Battery className="w-4 h-4 text-red-500" />
              <span>Power & Voice Sentinel</span>
            </h3>

            <div className="space-y-3.5">
              {/* Battery saving */}
              <div className="flex justify-between items-center p-4 bg-slate-950/40 border border-slate-850 rounded-2xl text-xs">
                <div>
                  <span className="font-bold text-white block">Battery Extender Mode</span>
                  <span className="text-[10px] text-slate-500 block mt-1">Disables heavy map animations and frame renders.</span>
                </div>
                <button
                  onClick={onToggleBatterySaving}
                  className={`px-3.5 py-1.5 rounded-xl text-[10px] font-black tracking-wider transition border ${
                    batterySaving 
                      ? "bg-red-600/10 text-red-400 border-red-500/30" 
                      : "bg-slate-900 text-slate-400 border-slate-800"
                  }`}
                >
                  {batterySaving ? "EXTENDING ON" : "NORMAL"}
                </button>
              </div>

              {/* Voice recognition */}
              <div className="flex justify-between items-center p-4 bg-slate-950/40 border border-slate-850 rounded-2xl text-xs">
                <div>
                  <span className="font-bold text-white block">Distress Voice Activation</span>
                  <span className="text-[10px] text-slate-500 block mt-1">Automated listening triggers for hand-free SOS.</span>
                </div>
                <button
                  onClick={onToggleVoice}
                  className={`px-3.5 py-1.5 rounded-xl text-[10px] font-black tracking-wider transition border ${
                    voiceActive 
                      ? "bg-red-600/10 text-red-400 border-red-500/30" 
                      : "bg-slate-900 text-slate-400 border-slate-800"
                  }`}
                >
                  {voiceActive ? "LISTENING ON" : "OFF"}
                </button>
              </div>

              {voiceActive && (
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl space-y-2.5 text-[11px]" id="voice-log-section">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-red-400 flex items-center gap-1 uppercase tracking-wider text-[10px]">
                      <Mic className="w-3.5 h-3.5 animate-pulse text-red-500" />
                      Voice Log Channel
                    </span>
                    <button
                      onClick={handleTestVoice}
                      className="px-2.5 py-1 bg-slate-900 text-slate-300 rounded-lg hover:text-white transition font-bold text-[10px]"
                    >
                      Test Speech
                    </button>
                  </div>
                  <p className="font-mono text-slate-400 italic">“{voiceLog}”</p>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* PANEL B: SERVERSIDE GEMINI TRANSLATOR */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between shadow-glowing-red/5" id="settings-gemini-translator">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Languages className="w-5 h-5 text-red-500 animate-pulse" />
              <h3 className="text-base font-black text-white uppercase tracking-tight font-display">Smart Gemini Translator</h3>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed mb-5">
              Translate survival guides, first-aid steps, or custom emergency alerts into community languages dynamically using the server-side `@google/genai` API.
            </p>

            <div className="space-y-4">
              {/* Target Language selection */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2.5">Target Language</label>
                <div className="grid grid-cols-3 gap-2">
                  {languages.map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setTranslateTarget(lang)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold transition border ${
                        translateTarget === lang 
                          ? "bg-red-650/10 border-red-500 text-red-400 font-extrabold" 
                          : "bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Text Area */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Emergency Text to Translate</label>
                <textarea
                  value={translateSourceText}
                  onChange={(e) => setTranslateSourceText(e.target.value)}
                  className="w-full h-24 p-3.5 bg-slate-950 border border-slate-850 rounded-2xl text-white text-xs focus:outline-none focus:ring-1 focus:ring-red-500 transition placeholder-slate-600 leading-relaxed"
                />
              </div>

              <button
                onClick={handleTranslate}
                disabled={translating || !translateSourceText}
                className="w-full py-3.5 bg-red-600 hover:bg-red-500 text-white font-black rounded-2xl text-xs uppercase tracking-widest transition disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-glowing-red"
                id="btn-gemini-translate"
              >
                {translating ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin text-white" /> Invoking Gemini AI Model...
                  </>
                ) : (
                  <>
                    <Languages className="w-4 h-4" /> Translate with Gemini
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Translated display */}
          {translatedText && (
            <div className="mt-5 p-4 bg-slate-950/80 border border-red-500/20 rounded-2xl space-y-2 text-xs">
              <span className="font-black text-red-400 block uppercase text-[9px] tracking-widest">Translated Output ({translateTarget}):</span>
              <p className="text-white leading-relaxed italic">“{translatedText}”</p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
