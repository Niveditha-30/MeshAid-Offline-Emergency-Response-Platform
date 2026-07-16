import React, { useState } from "react";
import { 
  Users, Search, Plus, MapPin, Phone, Clock, Camera, CheckCircle, 
  Trash, ArrowRight, Loader, Heart, HelpCircle
} from "lucide-react";
import { MissingPerson } from "../types";

interface MissingPersonsViewProps {
  missingList: MissingPerson[];
  onAddMissing: (person: any) => Promise<void>;
  onMarkFound: (id: string) => Promise<void>;
  isOffline: boolean;
  currentUser: any;
}

export default function MissingPersonsView({
  missingList,
  onAddMissing,
  onMarkFound,
  isOffline,
  currentUser
}: MissingPersonsViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [lastSeen, setLastSeen] = useState("");
  const [description, setDescription] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handlePhotoUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const payload = {
      name,
      age: parseInt(age) || 0,
      lastSeen,
      description,
      contactNumber,
      photo: photo || "",
      status: "MISSING",
      time: new Date().toISOString(),
      synced: !isOffline
    };

    try {
      await onAddMissing(payload);
      setSuccess(true);
      setName("");
      setAge("");
      setLastSeen("");
      setDescription("");
      setContactNumber("");
      setPhoto(null);
      setTimeout(() => {
        setSuccess(false);
        setShowAddForm(false);
      }, 2000);
    } catch (err) {
      console.error("Failed to report missing person", err);
    } finally {
      setLoading(false);
    }
  };

  // Filter missing persons
  const filtered = missingList.filter((m) => {
    const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.lastSeen.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6" id="missing-persons-module">
      
      {/* 1. Controller Header HUD */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4" id="missing-hud">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-4 top-4 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search missing bulletins by name, area seen, apparel..."
            className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-850 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
          />
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-6 py-3.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black text-xs flex items-center gap-1.5 transition-all shadow-glowing-red"
          id="btn-report-missing"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? "View Missing Boards" : "Publish Missing Listing"}</span>
        </button>
      </div>

      {showAddForm ? (
        // --- VIEW A: REPORT FORM ---
        <div className="max-w-xl mx-auto p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-glowing-red/5" id="add-missing-panel">
          <div className="pb-4 border-b border-slate-800 mb-4">
            <h3 className="font-black text-white text-lg flex items-center gap-2 uppercase tracking-tight font-display">
              <Camera className="w-5 h-5 text-red-500" />
              <span>Report Missing Person Bulletin</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Report loved ones or relatives lost in the disaster region</p>
          </div>

          {success && (
            <div className="p-3.5 mb-4 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-2xl text-xs flex items-center gap-1.5 shadow-glowing-emerald/5">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Missing bulletin reported successfully {isOffline ? "offline inside mesh bounds" : "online!"}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name & Age */}
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Person's Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elisa Vance"
                  className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Age</label>
                <input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="28"
                  className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                  required
                />
              </div>
            </div>

            {/* Last Seen */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Last Known Location / Area Seen</label>
              <input
                type="text"
                value={lastSeen}
                onChange={(e) => setLastSeen(e.target.value)}
                placeholder="E.g. Majestic Bus Station Platform 5, near City Railway Station"
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            {/* Apparel & Description */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Apparel, Marks or Identification Details</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="E.g. Wearing a green rain jacket, dark brown hair, blue backpack, 5ft 6in height..."
                className="w-full h-20 p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            {/* Contact details */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Your Contact Phone Hotline</label>
              <input
                type="text"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                required
              />
            </div>

            {/* Image Attachment */}
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Photo of Missing Person</label>
              
              {photo ? (
                <div className="relative rounded-2xl overflow-hidden border border-slate-850 h-36 bg-slate-950 flex items-center justify-center">
                  <img src={photo} alt="Loved one preview" className="h-full object-contain" />
                  <button
                    type="button"
                    onClick={() => setPhoto(null)}
                    className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-xl transition hover:bg-red-500"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-800/80 rounded-2xl p-5 text-center cursor-pointer hover:border-slate-750 bg-slate-950/40 transition">
                  <label className="cursor-pointer block">
                    <Camera className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                    <span className="text-xs text-slate-450 block font-bold uppercase tracking-widest text-[9px] mb-1">Attach portrait photo</span>
                    <span className="text-[10px] text-slate-500">JPG, PNG up to 5MB</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handlePhotoUpload(e.target.files[0]);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition shadow-glowing-red text-xs uppercase tracking-widest"
            >
              {loading ? "Publishing bulletin offline..." : "Broadcast Missing Bulletin"}
            </button>
          </form>
        </div>
      ) : (
        // --- VIEW B: FEED CARDS LIST ---
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="missing-grid-board">
          {filtered.length === 0 ? (
            <div className="col-span-full text-center py-16 bg-slate-900 rounded-3xl border border-dashed border-slate-800 text-slate-500 text-xs">
              No active missing bulletins match your current query bounds.
            </div>
          ) : (
            filtered.map((person) => (
              <div 
                key={person.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-750 rounded-3xl overflow-hidden flex flex-col justify-between transition duration-300 text-xs shadow-sm"
              >
                
                {/* Image panel */}
                <div className="h-44 bg-slate-950 flex items-center justify-center relative border-b border-slate-950">
                  {person.photo ? (
                    <img src={person.photo} alt={person.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-slate-600 flex flex-col items-center justify-center">
                      <Users className="w-10 h-10 mb-2 text-slate-700" />
                      <span className="text-[10px] font-mono text-slate-550 uppercase tracking-widest">No Photo Available</span>
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex gap-1">
                    <span className={`px-3 py-1 rounded-full font-black text-[9px] tracking-widest uppercase ${
                      person.status === "MISSING" 
                        ? "bg-red-600 text-white shadow-md shadow-red-600/10" 
                        : "bg-emerald-600 text-white shadow-md shadow-emerald-600/10"
                    }`}>
                      {person.status}
                    </span>
                  </div>

                  <div className="absolute bottom-3 right-3">
                    <span className="px-2.5 py-0.5 bg-slate-950/80 text-slate-300 font-mono text-[9px] rounded-md backdrop-blur-sm">
                      Age: {person.age}
                    </span>
                  </div>
                </div>

                {/* Info details */}
                <div className="p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-start gap-3">
                      <h4 className="font-bold text-white text-base leading-snug">{person.name}</h4>
                      <span className="text-[10px] text-slate-500">{new Date(person.time).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-start gap-2 p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-[11px] text-slate-400 leading-relaxed">
                      <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                      <span><strong>Last Seen:</strong> {person.lastSeen}</span>
                    </div>

                    <p className="text-slate-400 leading-relaxed line-clamp-3">{person.description}</p>
                  </div>

                  <div className="pt-3.5 border-t border-slate-950 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[9px] text-slate-500 font-bold block uppercase tracking-wider">HOTLINE</span>
                      <a href={`tel:${person.contactNumber}`} className="text-white font-bold hover:underline truncate block max-w-[130px] font-mono">
                        {person.contactNumber}
                      </a>
                    </div>

                    {person.status === "MISSING" && (
                      <button
                        onClick={() => onMarkFound(person.id)}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-[10px] flex items-center gap-1 transition"
                      >
                        <Heart className="w-3 h-3 animate-pulse" /> Found Person
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
}
