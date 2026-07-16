import React, { useState } from "react";
import { 
  Users, Plus, Search, MapPin, Phone, Clock, PlusCircle, CheckCircle, 
  Droplet, Wheat, Pill, Shield, BatteryCharging, Home, Loader
} from "lucide-react";
import { ResourceShare } from "../types";

interface ResourceSharingViewProps {
  resources: ResourceShare[];
  onAddResource: (resource: any) => Promise<void>;
  isOffline: boolean;
  gpsCoords: { lat: number; lng: number } | null;
  currentUser: any;
}

export default function ResourceSharingView({
  resources,
  onAddResource,
  isOffline,
  gpsCoords,
  currentUser
}: ResourceSharingViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [type, setType] = useState<any>("Water");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [contact, setContact] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const resourceTypes = [
    { type: "Water", icon: <Droplet className="w-4 h-4 text-sky-400" /> },
    { type: "Food", icon: <Wheat className="w-4 h-4 text-amber-500" /> },
    { type: "Medicine", icon: <Pill className="w-4 h-4 text-rose-500" /> },
    { type: "Blankets", icon: <Shield className="w-4 h-4 text-purple-400" /> },
    { type: "Charging Station", icon: <BatteryCharging className="w-4 h-4 text-emerald-400" /> },
    { type: "Shelter", icon: <Home className="w-4 h-4 text-sky-500" /> }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const gps = gpsCoords || { lat: 37.7749, lng: -122.4194 };
    const payload = {
      userId: currentUser?.id || "anonymous",
      type,
      name,
      description,
      gps,
      quantity,
      contact,
      time: new Date().toISOString(),
      synced: !isOffline
    };

    try {
      await onAddResource(payload);
      setSuccess(true);
      setName("");
      setDescription("");
      setQuantity("");
      setContact("");
      setTimeout(() => {
        setSuccess(false);
        setShowAddForm(false);
      }, 2000);
    } catch (err) {
      console.error("Resource Sharing submission failed", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter resources
  const filtered = resources.filter((res) => {
    const matchesSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType === "All" || res.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6" id="resources-sharing-root">
      
      {/* 1. Navigation controllers HUD */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4" id="resources-hud">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-4 top-4 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search water tanks, soup kitchens, solar pads..."
            className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-850 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
          />
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-xs flex items-center gap-1.5 transition-all shadow-glowing-red"
            id="btn-report-resource"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? "View Resources Feed" : "Report Available Supplies"}</span>
          </button>
        </div>
      </div>

      {showAddForm ? (
        // --- VIEW A: ADD RESOURCE FORM ---
        <div className="max-w-xl mx-auto p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-glowing-red/5" id="add-resource-panel">
          <div className="pb-4 border-b border-slate-800 mb-4">
            <h3 className="font-black text-white text-lg flex items-center gap-2 uppercase tracking-tight font-display">
              <PlusCircle className="w-5 h-5 text-red-500" />
              <span>Report Resource / Aid Hub</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Publish community supplies (automatically coordinates current GPS)</p>
          </div>

          {success && (
            <div className="p-3.5 mb-4 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-2xl text-xs flex items-center gap-1.5 shadow-glowing-emerald/5">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Supply item reported successfully {isOffline ? "offline inside mesh queue" : "online!"}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type selector */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Resource Type</label>
              <div className="grid grid-cols-3 gap-2">
                {resourceTypes.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setType(item.type)}
                    className={`py-2.5 px-3 rounded-2xl border text-xs flex items-center gap-1.5 justify-center font-bold transition-all ${
                      type === item.type 
                        ? "bg-red-600/10 border-red-500 text-red-400 shadow-glowing-red/5" 
                        : "bg-slate-950 border-slate-800/60 text-slate-400 hover:border-slate-750"
                    }`}
                  >
                    {item.icon}
                    <span>{item.type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Resource Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="E.g. Clear Water Tanker, Charging Station Array"
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Quantity / Capacity Available</label>
              <input
                type="text"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="E.g. 500 Liters, 10 outlets, 5 spare tents"
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Detailed Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="E.g. Purified water available at Central Square Park. Bring your own containers. Open until sunset."
                className="w-full h-20 p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            {/* Contact details */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Contact Number (For coordinates confirmation)</label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+1 555-0199"
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition shadow-glowing-red text-xs uppercase tracking-widest"
            >
              {loading ? (
                "Encrypting supply report..."
              ) : (
                "Publish Available Supplies"
              )}
            </button>
          </form>
        </div>
      ) : (
        // --- VIEW B: FEED VIEW ---
        <div className="space-y-4">
          
          {/* Quick filter tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {["All", "Water", "Food", "Medicine", "Blankets", "Charging Station", "Shelter"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilterType(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  filterType === tab 
                    ? "bg-slate-800 border-slate-700 text-white font-bold shadow-sm" 
                    : "bg-slate-950 border-slate-850 text-slate-500 hover:border-slate-800 hover:text-slate-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Grid list of resources */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="resources-grid-feed">
            {filtered.length === 0 ? (
              <div className="col-span-full text-center py-12 bg-slate-900 rounded-3xl border border-dashed border-slate-800 text-slate-500 text-xs">
                No active relief supplies matching selected category. Use the top button to share new supplies!
              </div>
            ) : (
              filtered.map((item) => (
                <div 
                  key={item.id} 
                  className="p-5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-750 rounded-3xl flex flex-col justify-between space-y-4 transition duration-300 text-xs shadow-sm"
                >
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="font-bold text-white text-sm leading-snug">{item.name}</h4>
                        <span className="text-[10px] text-slate-500 block mt-0.5">{new Date(item.time).toLocaleTimeString()}</span>
                      </div>
                      
                      <span className={`px-2.5 py-0.5 rounded-full font-black text-[9px] border ${
                        item.synced !== false 
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}>
                        {item.synced !== false ? "Verified Live" : "Mesh Cached"}
                      </span>
                    </div>

                    <p className="text-slate-400 leading-relaxed line-clamp-3">{item.description}</p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-950">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Availability:</span>
                      <span className="text-white font-extrabold">{item.quantity}</span>
                    </div>

                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Node Contact:</span>
                      <span className="text-red-400 font-mono font-bold">{item.contact || "N/A"}</span>
                    </div>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${item.gps.lat},${item.gps.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex justify-between items-center text-[10px] text-slate-500 hover:text-rose-450 hover:text-red-400 transition-colors pt-1.5 cursor-pointer"
                      title="Open in Google Maps"
                    >
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-red-500" />
                        <span className="font-bold">GPS Locked</span>
                      </span>
                      <span className="font-mono hover:underline">{item.gps.lat.toFixed(4)}, {item.gps.lng.toFixed(4)}</span>
                    </a>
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
