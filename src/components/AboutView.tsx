import React from "react";
import { 
  ShieldCheck, Radio, WifiOff, Users, Database, HeartPulse, 
  ChevronRight, ArrowRight, ShieldAlert, Cpu
} from "lucide-react";

export default function AboutView() {
  return (
    <div className="max-w-4xl mx-auto space-y-6" id="about-module-root">
      
      {/* Hero card */}
      <div className="relative p-8 bg-gradient-to-br from-red-950/10 via-slate-900 to-slate-900 border border-slate-800 rounded-3xl overflow-hidden flex flex-col md:flex-row items-center gap-6 shadow-sm" id="about-hero-card">
        <div className="absolute top-0 left-0 w-80 h-80 bg-red-650/5 rounded-full blur-3xl -ml-20 -mt-20"></div>

        <div className="p-4 bg-red-600/10 border border-red-500/20 rounded-2xl text-red-500 animate-pulse shrink-0">
          <ShieldAlert className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white tracking-tight uppercase font-display">MeshAid Platform Protocol</h2>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
            MeshAid is an offline-first disaster coordination framework. When severe natural disasters destroy cellular towers, optical backhauls, and internet infrastructure, MeshAid activates browser-native peer caches and local storage to synchronize mutual-aid reports, SOS triage signals, and first aid guides securely.
          </p>
        </div>
      </div>

      {/* Grid Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="about-grid-features">
        
        {/* Card 1: Offline first */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-3.5 text-xs">
          <div className="p-2.5 bg-slate-950 w-fit rounded-xl text-red-500 border border-slate-850">
            <WifiOff className="w-5 h-5" />
          </div>
          <h4 className="font-black text-white text-sm uppercase tracking-tight font-display">IndexedDB Queue</h4>
          <p className="text-slate-400 leading-relaxed">
            All submitted SOS distress triggers, medical logs, missing bulletins, and supply reports are securely saved locally inside IndexedDB.
          </p>
        </div>

        {/* Card 2: PWA caching */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-3.5 text-xs">
          <div className="p-2.5 bg-slate-950 w-fit rounded-xl text-red-500 border border-slate-850">
            <Cpu className="w-5 h-5" />
          </div>
          <h4 className="font-black text-white text-sm uppercase tracking-tight font-display">PWA Service Worker</h4>
          <p className="text-slate-400 leading-relaxed">
            MeshAid registers background assets, UI stylesheets, OpenStreetMap layers, and medical guidelines so the entire app works 100% offline.
          </p>
        </div>

        {/* Card 3: AI triage */}
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-3.5 text-xs">
          <div className="p-2.5 bg-slate-950 w-fit rounded-xl text-red-500 border border-slate-850">
            <Database className="w-5 h-5" />
          </div>
          <h4 className="font-black text-white text-sm uppercase tracking-tight font-display">Smart AI Triage</h4>
          <p className="text-slate-400 leading-relaxed">
            Server-side Gemini AI parses distress descriptions on-the-fly, generating a safety priority ranking and emergency classification.
          </p>
        </div>

      </div>

      {/* Protocol Architecture diagram simulation */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl space-y-4" id="about-architecture-diagram">
        <h3 className="font-black text-white text-[10px] uppercase tracking-widest flex items-center gap-1.5 font-display">
          <Radio className="w-4 h-4 text-red-500 animate-pulse" />
          <span>Automated Synchronization Protocol Flow</span>
        </h3>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-slate-950/60 rounded-2xl border border-slate-850 text-center text-xs">
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 w-full sm:w-1/4">
            <span className="font-black uppercase text-[10px] tracking-wider text-red-400 block mb-1">1. User SOS</span>
            <span className="text-[10px] text-slate-500 leading-normal block">Captured offline with GPS & microphone voice note</span>
          </div>
          
          <ChevronRight className="w-5 h-5 text-slate-700 hidden sm:block shrink-0" />

          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 w-full sm:w-1/4">
            <span className="font-black uppercase text-[10px] tracking-wider text-amber-400 block mb-1">2. Local Cache</span>
            <span className="text-[10px] text-slate-500 leading-normal block">Stored in persistent browser-local IndexedDB</span>
          </div>

          <ChevronRight className="w-5 h-5 text-slate-700 hidden sm:block shrink-0" />

          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 w-full sm:w-1/4">
            <span className="font-black uppercase text-[10px] tracking-wider text-emerald-400 block mb-1">3. Relay Sync</span>
            <span className="text-[10px] text-slate-500 leading-normal block">Dispatches automatically once network connectivity returns</span>
          </div>
        </div>
      </div>
    </div>
  );
}
