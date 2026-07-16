import React, { useState } from "react";
import { FIRST_AID_GUIDES } from "../data/firstAidData";
import { 
  Heart, Flame, Activity, ShieldAlert, Shield, Waves, Sparkles, 
  Search, CheckCircle, Info, Bookmark, HelpCircle
} from "lucide-react";

export default function FirstAidView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [activeGuideId, setActiveGuideId] = useState<string | null>("fa_cpr");

  const categories = ["All", "Life Support", "Injuries", "Bites & Poison", "Disaster Survival"];

  // Filter guides
  const filteredGuides = FIRST_AID_GUIDES.filter((guide) => {
    const matchesSearch = guide.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      guide.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.steps.some(step => step.toLowerCase().includes(searchQuery.toLowerCase())) ||
      guide.tips.some(tip => tip.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === "All" || guide.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Get icon by name
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case "Heart":
        return <Heart className="w-5 h-5 text-rose-500 animate-pulse" />;
      case "Flame":
        return <Flame className="w-5 h-5 text-orange-500" />;
      case "ShieldAlert":
        return <ShieldAlert className="w-5 h-5 text-amber-500" />;
      case "Activity":
        return <Activity className="w-5 h-5 text-rose-600" />;
      case "Shield":
        return <Shield className="w-5 h-5 text-sky-500" />;
      case "Waves":
        return <Waves className="w-5 h-5 text-sky-400" />;
      case "Sparkles":
        return <Sparkles className="w-5 h-5 text-amber-400" />;
      default:
        return <HelpCircle className="w-5 h-5 text-slate-400" />;
    }
  };

  const activeGuide = FIRST_AID_GUIDES.find(g => g.id === activeGuideId);

  return (
    <div className="max-w-6xl mx-auto space-y-6" id="first-aid-module">
      
      {/* Search HUD */}
      <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4" id="first-aid-search-hud">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-4 top-4 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search symptoms, injuries, CPR instructions..."
            className="w-full pl-11 pr-4 py-3.5 bg-slate-950 border border-slate-850 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
          />
        </div>

        {/* Categories tags */}
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                selectedCategory === cat 
                  ? "bg-red-600/10 border-red-500/40 text-red-400 font-bold" 
                  : "bg-slate-950 border-slate-850/60 text-slate-500 hover:border-slate-800 hover:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Informational Disclaimer Banner */}
      <div className="bg-rose-950/15 border border-rose-500/20 text-rose-350 p-4.5 rounded-3xl text-xs flex gap-3 items-start leading-relaxed shadow-sm">
        <Info className="w-5 h-5 shrink-0 text-rose-500 mt-0.5 animate-pulse" />
        <div>
          <span className="font-extrabold uppercase tracking-wider block mb-1">Peer Medical Triage Disclaimer</span>
          These guidelines are for offline reference and immediate peer assistance during disaster blackouts. They are not a substitute for professional medical treatment. When network links become active, call emergency dispatchers immediately.
        </div>
      </div>

      {/* Main split display: left list, right detail */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Side: Filtered Guides List */}
        <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1" id="first-aid-list">
          {filteredGuides.length === 0 ? (
            <div className="text-center py-12 bg-slate-900 rounded-3xl border border-dashed border-slate-800 text-slate-500 text-xs">
              No specific first aid guidelines matched your keywords.
            </div>
          ) : (
            filteredGuides.map((guide) => (
              <div
                key={guide.id}
                onClick={() => setActiveGuideId(guide.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                  activeGuideId === guide.id 
                    ? "bg-red-600/10 border-red-500/40 hover:border-red-500/60" 
                    : "bg-slate-900 border-slate-800 hover:border-slate-750"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-950 rounded-xl shrink-0">
                    {getIcon(guide.icon)}
                  </div>
                  <div>
                    <h4 className={`text-xs font-bold leading-snug ${activeGuideId === guide.id ? "text-red-400" : "text-white"}`}>
                      {guide.title}
                    </h4>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">{guide.category}</span>
                  </div>
                </div>
                <Bookmark className={`w-3.5 h-3.5 ${activeGuideId === guide.id ? 'text-red-500' : 'text-slate-600'}`} />
              </div>
            ))
          )}
        </div>

        {/* Right Side: Step-by-Step Instructions details */}
        <div className="md:col-span-2" id="first-aid-details">
          {activeGuide ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6 shadow-sm">
              
              {/* Heading */}
              <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  {getIcon(activeGuide.icon)}
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white font-display">{activeGuide.title}</h3>
                  <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20 uppercase tracking-wide mt-1 inline-block">
                    {activeGuide.category}
                  </span>
                </div>
              </div>

              {/* Steps checklist */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Survival Procedure Steps</h4>
                <div className="space-y-3">
                  {activeGuide.steps.map((step, index) => (
                    <div key={index} className="flex gap-4 p-4 bg-slate-950/40 border border-slate-800 rounded-2xl">
                      <div className="w-6 h-6 rounded-full bg-red-600/15 border border-red-500/20 flex items-center justify-center font-black text-red-400 text-xs shrink-0 mt-0.5">
                        {index + 1}
                      </div>
                      <p className="text-slate-300 text-xs leading-relaxed font-medium">{step}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safety tips */}
              <div className="p-5 bg-red-950/10 border border-red-500/20 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-red-400">
                  <Info className="w-4 h-4" />
                  <h5 className="font-bold text-xs uppercase tracking-wider">Critical Care Avoidance Tips</h5>
                </div>
                <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-1.5 pl-1 leading-relaxed">
                  {activeGuide.tips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>

            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center text-slate-500 text-xs">
              Select a first aid emergency guide from the left panel to display high-priority steps.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
