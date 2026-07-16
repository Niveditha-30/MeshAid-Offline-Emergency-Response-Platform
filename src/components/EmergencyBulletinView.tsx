import React, { useState } from "react";
import { 
  AlertTriangle, Radio, Megaphone, Search, Filter, ShieldAlert,
  Clock, MapPin, CheckCircle, Plus, Info, ChevronRight, Loader
} from "lucide-react";
import { EmergencyAlert } from "../types";

interface EmergencyBulletinViewProps {
  alerts: EmergencyAlert[];
  onAddAlert: (alert: any) => Promise<void>;
  isOffline: boolean;
  currentUser: any;
}

export default function EmergencyBulletinView({
  alerts,
  onAddAlert,
  isOffline,
  currentUser
}: EmergencyBulletinViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Flood Warning");
  const [severity, setSeverity] = useState("HIGH");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("");
  const [source, setSource] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSeverity, setFilterSeverity] = useState("All");

  const alertCategories = [
    "Flood Warning",
    "Cyclone Alert",
    "Road Closure",
    "Weather Alert",
    "Fire Alert",
    "Infrastructure Damage",
    "Shelter Alert"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const payload = {
      title,
      category,
      severity,
      description,
      area,
      source: source || "Mesh Sentinel Dispatch"
    };

    try {
      await onAddAlert(payload);
      setSuccess(true);
      setTitle("");
      setDescription("");
      setArea("");
      setSource("");
      setTimeout(() => {
        setSuccess(false);
        setShowAddForm(false);
      }, 2000);
    } catch (err) {
      console.error("Alert addition failed", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter alerts
  const filtered = alerts.filter((alt) => {
    const matchesSearch = alt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      alt.area.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = filterSeverity === "All" || alt.severity === filterSeverity;
    return matchesSearch && matchesSeverity;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6" id="bulletin-module">
      
      {/* 1. Header controls */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4" id="bulletin-hud">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-4 top-4 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search alerts, warnings, barricades..."
            className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-850 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
          />
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-xs flex items-center gap-1.5 transition-all shadow-glowing-red"
          id="btn-report-alert"
        >
          <Megaphone className="w-4 h-4" />
          <span>{showAddForm ? "View Active Bulletins" : "Broadcast Crisis Warning"}</span>
        </button>
      </div>

      {showAddForm ? (
        // --- VIEW A: BROADCAST FORM ---
        <div className="max-w-xl mx-auto p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-glowing-red/5" id="add-alert-panel">
          <div className="pb-4 border-b border-slate-800 mb-4">
            <h3 className="font-black text-white text-lg flex items-center gap-2 uppercase tracking-tight font-display">
              <Megaphone className="w-5 h-5 text-red-500 animate-pulse" />
              <span>Broadcast Official Crisis Alert</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Publish flash warnings, road blockades, and shelter activations</p>
          </div>

          {success && (
            <div className="p-3.5 mb-4 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-2xl text-xs flex items-center gap-1.5 shadow-glowing-emerald/5">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Emergency bulletin alert dispatched successfully!</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Alert Subject / Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="E.g. Main Street Bridge Overpass Blocked"
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                >
                  {alertCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Severity */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Severity Triage</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                >
                  {["CRITICAL", "HIGH", "MEDIUM", "INFO"].map((sev) => (
                    <option key={sev} value={sev}>{sev}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Alert Warning Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe details of the closure, safety instructions, or expected timeline..."
                className="w-full h-24 p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            {/* Area */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Affected Region / Area</label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="E.g. Western District, All coastal sectors"
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            {/* Agency Source */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Reporting Authority Source</label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="E.g. Red Cross Operations Command"
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition shadow-glowing-red text-xs uppercase tracking-widest"
            >
              {loading ? "Transmitting warning bulletin..." : "Broadcast Alert to Mesh Grid"}
            </button>
          </form>
        </div>
      ) : (
        // --- VIEW B: ALERTS BULLETIN FEED ---
        <div className="space-y-4">
          
          {/* Severity Filters */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {["All", "CRITICAL", "HIGH", "MEDIUM", "INFO"].map((sev) => (
              <button
                key={sev}
                onClick={() => setFilterSeverity(sev)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  filterSeverity === sev 
                    ? "bg-slate-800 border-slate-700 text-white font-bold shadow-sm" 
                    : "bg-slate-950 border-slate-850 text-slate-500 hover:border-slate-800 hover:text-slate-300"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          {/* Bulletin timeline */}
          <div className="space-y-4" id="bulletins-timeline">
            {filtered.length === 0 ? (
              <div className="text-center py-16 bg-slate-900 rounded-3xl border border-dashed border-slate-800 text-slate-500 text-xs">
                No emergency bulletins are logged under this priority.
              </div>
            ) : (
              filtered.map((alt) => (
                <div 
                  key={alt.id}
                  className={`p-5 rounded-3xl border transition-all text-xs space-y-3.5 ${
                    alt.severity === "CRITICAL" 
                      ? "bg-red-950/10 border-red-500/30 hover:border-red-500/50 shadow-glowing-red/5" 
                      : alt.severity === "HIGH"
                        ? "bg-amber-950/10 border-amber-500/25 hover:border-amber-500/40"
                        : "bg-slate-900 border-slate-800 hover:border-slate-750"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-950 pb-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={`w-4 h-4 shrink-0 ${
                        alt.severity === "CRITICAL" 
                          ? "text-red-500 animate-pulse" 
                          : alt.severity === "HIGH"
                            ? "text-amber-500"
                            : "text-blue-400"
                      }`} />
                      <h4 className="font-bold text-white text-sm sm:text-base leading-snug">{alt.title}</h4>
                    </div>

                    <div className="flex gap-1.5 items-center">
                      <span className={`px-2.5 py-0.5 rounded-full font-black text-[9px] border ${
                        alt.severity === "CRITICAL" 
                          ? "bg-red-600/15 text-red-400 border-red-500/20 animate-pulse" 
                          : alt.severity === "HIGH"
                            ? "bg-amber-500/15 text-amber-400 border-amber-500/20"
                            : "bg-blue-500/15 text-blue-400 border-blue-500/10"
                      }`}>
                        {alt.category}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full font-black text-[9px] uppercase tracking-wider ${
                        alt.severity === "CRITICAL" 
                          ? "bg-red-600 text-white" 
                          : alt.severity === "HIGH"
                            ? "bg-amber-500 text-slate-950"
                            : "bg-slate-800 text-slate-300"
                      }`}>
                        {alt.severity}
                      </span>
                    </div>
                  </div>

                  <p className="text-slate-300 leading-relaxed text-xs sm:text-sm">{alt.description}</p>

                  <div className="pt-2.5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 text-[10px] text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <span>Affected Sector: <strong className="text-white">{alt.area}</strong></span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>Issued: {new Date(alt.time).toLocaleString()} • Authority: <strong className="text-slate-400">{alt.source}</strong></span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>
      )}

    </div>
  );
}
