import React from "react";
import { 
  AlertTriangle, ShieldAlert, MapPin, Battery, RefreshCw, 
  PhoneCall, HeartPulse, Radio, Wind, CloudRain, ShieldCheck,
  Map, Users, Eye, HelpCircle, ChevronRight, CheckSquare
} from "lucide-react";
import { EmergencyAlert, SOSReport } from "../types";

interface DashboardViewProps {
  alerts: EmergencyAlert[];
  sosReports: SOSReport[];
  isOffline: boolean;
  batteryLevel: number;
  gpsCoords: { lat: number; lng: number } | null;
  onNavigate: (page: string) => void;
  syncQueueCount: number;
  onSyncManual: () => void;
  isSyncing: boolean;
}

export default function DashboardView({
  alerts,
  sosReports,
  isOffline,
  batteryLevel,
  gpsCoords,
  onNavigate,
  syncQueueCount,
  onSyncManual,
  isSyncing
}: DashboardViewProps) {
  
  // Get critical alerts
  const criticalAlerts = alerts.filter(a => a.severity === "CRITICAL" || a.severity === "HIGH");
  // Get active SOS count
  const pendingSOS = sosReports.filter(r => r.status === "PENDING" || r.status === "DISPATCHED");

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* 1. Header Hero Triage Indicator */}
      <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-glowing-red/5 relative overflow-hidden" id="dashboard-hero">
        <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`w-2 h-2 rounded-full animate-ping ${isOffline ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
              <span className={`text-[10px] font-bold uppercase tracking-widest ${isOffline ? 'text-amber-400' : 'text-emerald-400'}`}>
                {isOffline ? "Mesh Network / Offline Mode" : "Online Secured Connection"}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-display">MeshAid Disaster Sentinel</h1>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Offline-first communication & life-support coordination hub. Your medical records, first aid tools, and map nodes remain 100% functional without internet.
            </p>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={() => onNavigate("sos")}
              className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black tracking-tight shadow-glowing-red hover:scale-[1.02] transition-all flex items-center gap-2"
              id="dashboard-sos-btn"
            >
              <ShieldAlert className="w-5 h-5" />
              <span>TRIGGER SOS</span>
            </button>
          </div>
        </div>

        {/* Diagnostic HUD */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-slate-800 text-xs">
          <div className="bg-slate-950/40 p-3.5 rounded-2xl border border-slate-800/40 flex items-center gap-3">
            <Battery className={`w-5 h-5 ${batteryLevel < 20 ? 'text-rose-500 animate-bounce' : 'text-emerald-400'}`} />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Device Battery</p>
              <p className="text-white font-black text-sm">{batteryLevel}%</p>
            </div>
          </div>

          <div className="bg-slate-950/40 p-3.5 rounded-2xl border border-slate-800/40 flex items-center gap-3">
            <MapPin className="w-5 h-5 text-sky-400" />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">GPS Coordinates</p>
              <p className="text-white font-mono font-black text-[11px] truncate max-w-[120px]">
                {gpsCoords ? `${gpsCoords.lat.toFixed(4)}, ${gpsCoords.lng.toFixed(4)}` : "Acquiring..."}
              </p>
            </div>
          </div>

          <div className="bg-slate-950/40 p-3.5 rounded-2xl border border-slate-800/40 flex items-center gap-3">
            <RefreshCw className={`w-5 h-5 text-amber-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <div>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Sync Queue</p>
              <p className="text-white font-black text-sm">
                {syncQueueCount} {syncQueueCount > 0 ? "Pending" : "Synced"}
              </p>
            </div>
          </div>

          <div className="bg-slate-950/40 p-3.5 rounded-2xl border border-slate-800/40 flex items-center justify-between gap-2 w-full">
            <div className="flex items-center gap-3">
              <Radio className={`w-5 h-5 ${isOffline ? 'text-amber-500' : 'text-emerald-500'}`} />
              <div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Network Link</p>
                <p className="text-white font-black text-sm">{isOffline ? "P2P Mesh" : "Global"}</p>
              </div>
            </div>
            {syncQueueCount > 0 && !isOffline && (
              <button
                onClick={onSyncManual}
                disabled={isSyncing}
                className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white shadow-glowing-red rounded-lg font-bold text-[10px] transition"
              >
                {isSyncing ? "Syncing..." : "Sync Now"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. Critical Emergency Bulletins */}
      {criticalAlerts.length > 0 && (
        <div className="bg-rose-950/10 border border-rose-500/20 rounded-3xl p-6 shadow-glowing-red/5" id="dashboard-critical-alerts">
          <div className="flex items-center gap-2 text-rose-400 mb-3">
            <AlertTriangle className="w-5 h-5 animate-bounce" />
            <h2 className="font-bold uppercase tracking-wider text-xs">CRITICAL BULLETINS ACTIVE</h2>
          </div>
          <div className="space-y-3">
            {criticalAlerts.slice(0, 2).map((alert) => (
              <div 
                key={alert.id}
                onClick={() => onNavigate("bulletin")} 
                className="p-4 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-red-500/40 rounded-2xl cursor-pointer transition flex items-start gap-3"
              >
                <div className="p-2.5 bg-rose-500/10 rounded-xl text-rose-500 shrink-0">
                  <Wind className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white text-sm truncate">{alert.title}</h3>
                    <span className="text-[9px] bg-red-600/20 text-red-400 px-2 py-0.5 rounded-full font-bold uppercase border border-red-500/20 shrink-0">
                      {alert.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{alert.description}</p>
                  <p className="text-[10px] text-slate-500 mt-1.5 font-semibold">Area: {alert.area} • Source: {alert.source}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Grid of Main App Features (Modern Cards) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6" id="dashboard-nav-grid">
        <div 
          onClick={() => onNavigate("maps")}
          className="p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-rose-500/30 rounded-3xl cursor-pointer transition duration-300 group flex flex-col justify-between h-40 shadow-sm"
        >
          <div className="w-12 h-12 bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-400 group-hover:scale-110 group-hover:shadow-glowing-blue transition">
            <Map className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Offline Maps</h3>
            <p className="text-[11px] text-slate-400 mt-1">Shelters, police & medical markers.</p>
          </div>
        </div>

        <div 
          onClick={() => onNavigate("first-aid")}
          className="p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-rose-500/30 rounded-3xl cursor-pointer transition duration-300 group flex flex-col justify-between h-40 shadow-sm"
        >
          <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-400 group-hover:scale-110 group-hover:shadow-glowing-emerald transition">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">First Aid Guide</h3>
            <p className="text-[11px] text-slate-400 mt-1">CPR, burns, snakebites searchable.</p>
          </div>
        </div>

        <div 
          onClick={() => onNavigate("resources")}
          className="p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-rose-500/30 rounded-3xl cursor-pointer transition duration-300 group flex flex-col justify-between h-40 shadow-sm"
        >
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-400 group-hover:scale-110 transition">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Resource Hub</h3>
            <p className="text-[11px] text-slate-400 mt-1">Report or request food, water & power.</p>
          </div>
        </div>

        <div 
          onClick={() => onNavigate("notes")}
          className="p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-rose-500/30 rounded-3xl cursor-pointer transition duration-300 group flex flex-col justify-between h-40 shadow-sm"
        >
          <div className="w-12 h-12 bg-fuchsia-500/10 rounded-2xl flex items-center justify-center text-fuchsia-400 group-hover:scale-110 transition">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Survival Notes</h3>
            <p className="text-[11px] text-slate-400 mt-1">Personal checklists & meeting plans.</p>
          </div>
        </div>
      </div>

      {/* 4. Active Incidents & SOS Reports Tracker */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="dashboard-lower-grids">
               {/* Active Emergency Relays */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 flex flex-col" id="dashboard-relay-feed">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-red-500 animate-pulse" />
              <h2 className="font-bold text-white text-sm uppercase tracking-wider">Active Distress Signals</h2>
            </div>
            <span className="text-[10px] font-bold px-3 py-1 bg-red-600/10 text-red-400 border border-red-500/20 rounded-full shadow-glowing-red">
              {pendingSOS.length} Active
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[250px] pr-1">
            {pendingSOS.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                <ShieldCheck className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-xs">No active SOS signals detected in nearby mesh bounds.</p>
              </div>
            ) : (
              pendingSOS.slice(0, 3).map((rep) => (
                <div key={rep.id} className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl text-xs space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-bold text-white text-xs block">{rep.name}</span>
                      <span className="text-[10px] text-slate-500">{rep.type} • {new Date(rep.time).toLocaleTimeString()}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] border ${
                      rep.priority === "CRITICAL" 
                        ? "bg-red-500/10 text-red-400 border-red-500/20 shadow-glowing-red" 
                        : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    }`}>
                      {rep.priority || "MEDIUM"}
                    </span>
                  </div>
                  {rep.summary && (
                    <p className="text-[11px] text-slate-300 italic border-l-2 border-red-500 pl-2 bg-red-500/5 py-1 rounded-r">
                      AI Triage: {rep.summary}
                    </p>
                  )}
                  <p className="text-slate-400 line-clamp-2">{rep.description}</p>
                </div>
              ))
            )}
          </div>
          <button
            onClick={() => onNavigate("sos")}
            className="w-full mt-4 py-3 bg-slate-950 hover:bg-slate-850 text-slate-300 border border-slate-850 rounded-2xl font-bold text-xs flex items-center justify-center gap-1 transition-all"
          >
            <span>View All Reports & Submit SOS</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Hotlines & Crisis Contacts */}
        <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6 flex flex-col" id="dashboard-hotlines">
          <h2 className="font-bold text-white text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-emerald-500" />
            <span>Emergency Lifelines</span>
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs flex-1">
            <a href="tel:112" className="p-3.5 bg-red-600/10 hover:bg-red-600/20 border border-red-500/20 hover:border-red-500/40 rounded-2xl transition flex flex-col justify-between">
              <span className="text-[9px] uppercase font-bold text-red-400">National Emergency</span>
              <span className="text-white font-black text-base mt-1">112</span>
            </a>
            <a href="tel:108" className="p-3.5 bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20 hover:border-emerald-500/40 rounded-2xl transition flex flex-col justify-between">
              <span className="text-[9px] uppercase font-bold text-emerald-400">Ambulance Dispatch</span>
              <span className="text-white font-black text-base mt-1">102 / 108</span>
            </a>
            <a href="tel:101" className="p-3.5 bg-orange-600/10 hover:bg-orange-600/20 border border-orange-500/20 hover:border-orange-500/40 rounded-2xl transition flex flex-col justify-between">
              <span className="text-[9px] uppercase font-bold text-orange-400">Fire & Rescue</span>
              <span className="text-white font-black text-base mt-1">101</span>
            </a>
            <a href="tel:100" className="p-3.5 bg-sky-600/10 hover:bg-sky-600/20 border border-sky-500/20 hover:border-sky-500/40 rounded-2xl transition flex flex-col justify-between">
              <span className="text-[9px] uppercase font-bold text-sky-400">Police Support</span>
              <span className="text-white font-black text-base mt-1">100</span>
            </a>
          </div>
          <div className="mt-4 p-3.5 bg-slate-950/60 rounded-2xl border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p>
              In extreme mesh mode where celular towers are completely offline, write down your designated <strong>family gathering location</strong> in the Notes module so everyone knows where to assemble without networking.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
