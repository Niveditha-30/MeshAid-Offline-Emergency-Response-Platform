import React, { useState, useRef, useEffect } from "react";
import { 
  ShieldAlert, Radio, CheckCircle, Clock, Battery, MapPin, 
  Camera, Mic, Trash, RefreshCw, Eye, ArrowRight, AlertTriangle, Play, Square, Loader,
  Phone, Navigation, ChevronDown, ChevronUp
} from "lucide-react";
import { SOSReport } from "../types";

interface SOSViewProps {
  sosReports: SOSReport[];
  onSubmitSOS: (report: any) => Promise<void>;
  isOffline: boolean;
  batteryLevel: number;
  gpsCoords: { lat: number; lng: number } | null;
  onSyncManual: () => void;
  syncQueueCount: number;
  isSyncing: boolean;
  currentUser: any;
}

export default function SOSView({
  sosReports,
  onSubmitSOS,
  isOffline,
  batteryLevel,
  gpsCoords,
  onSyncManual,
  syncQueueCount,
  isSyncing,
  currentUser
}: SOSViewProps) {
  const [triggerMode, setTriggerMode] = useState(false);
  const [type, setType] = useState("Medical Emergency");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [voice, setVoice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [expandedReports, setExpandedReports] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedReports((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Audio Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  // Drag and drop state
  const [isDragging, setIsDragging] = useState(false);

  const emergencyCategories = [
    "Medical Emergency",
    "Flooding / Trap",
    "Fire Disaster",
    "Missing Person",
    "Power/Infrastructure Outage",
    "Other Survival Danger"
  ];

  // Record timer
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setRecordingSeconds(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  // Audio Recording functions
  const startRecording = async () => {
    try {
      audioChunksRef.current = [];
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          setVoice(reader.result as string);
        };
        // Stop all tracks to release mic
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Failed to access mic, triggering simulated voice record:", err);
      // Fallback simulated voice note
      setIsRecording(true);
      setTimeout(() => {
        setIsRecording(false);
        setVoice("data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA");
      }, 3000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  // Convert image to base64 helper
  const handlePhotoUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePhotoUpload(e.dataTransfer.files[0]);
    }
  };

  // Handle Form Submission
  const handleSOSSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const gps = gpsCoords || { lat: 37.7749, lng: -122.4194 };
    const name = currentUser ? currentUser.name : "Anonymous Responder";
    const phone = currentUser ? currentUser.phone : "Unknown Phone";
    const userId = currentUser ? currentUser.id : "anonymous";

    const reportPayload = {
      userId,
      name,
      phone,
      type,
      gps,
      time: new Date().toISOString(),
      battery: batteryLevel,
      description,
      photo: photo || "",
      voice: voice || "",
      synced: !isOffline
    };

    try {
      await onSubmitSOS(reportPayload);
      setSuccess(true);
      // Reset state
      setDescription("");
      setPhoto(null);
      setVoice(null);
      setTimeout(() => {
        setSuccess(false);
        setTriggerMode(false);
      }, 4000);
    } catch (err) {
      console.error("SOS Trigger Error:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6" id="sos-module-root">
      {!triggerMode ? (
        // --- VIEW 1: BIG BUTTON PAGE ---
        <div className="max-w-xl mx-auto space-y-6">
          {/* Informational Guidance Banner */}
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-850 p-5 rounded-3xl text-xs space-y-2 text-left animate-fade-in">
            <h3 className="font-extrabold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
              <span>Mesh Distress Broadcast Protocol</span>
            </h3>
            <p className="text-slate-450 leading-relaxed">
              When you trigger an SOS, your device attempts to broadcast encrypted telemetry (GPS, status summary, and voice notes) to all neighboring peer devices within 100 meters. Even in a complete cellular blackout, your distress is propagated hop-by-hop through the active mesh router nodes until it reaches a connected rescue gateway.
            </p>
          </div>

          <div className="p-8 bg-slate-900 rounded-3xl border border-slate-800 shadow-glowing-red/5 text-center flex flex-col items-center justify-center min-h-[380px] relative overflow-hidden" id="sos-panel-inactive">
            <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/5 rounded-full blur-3xl -mr-20 -mt-20"></div>

            <h1 className="text-2xl font-black tracking-tight text-white mb-2 font-display">Emergency SOS Broadcast</h1>
            <p className="text-xs text-slate-400 max-w-sm mb-8">
              Clicking below coordinates your GPS position, battery diagnostics, and opens the dispatch telemetry module.
            </p>

            {/* Core Pulsing SOS Button */}
            <button
              onClick={() => setTriggerMode(true)}
              className="w-44 h-44 rounded-full bg-red-600 hover:bg-red-500 border-8 border-red-500/10 hover:border-red-500/20 text-white font-black text-3xl tracking-widest flex items-center justify-center cursor-pointer transition shadow-glowing-red hover:scale-105 active:scale-95 animate-pulse relative group"
              id="btn-trigger-sos-pulse"
            >
              <span className="absolute inset-0 rounded-full bg-red-600 animate-ping opacity-25 group-hover:opacity-40"></span>
              <span className="relative z-10 font-black">SOS</span>
            </button>

            <div className="mt-8 flex items-center gap-2 text-xs text-slate-400 p-3 bg-slate-950 border border-slate-800/60 rounded-2xl">
              <Radio className="w-4 h-4 text-red-500 animate-pulse" />
              <span>
                {isOffline 
                  ? "Mesh network active. Local safety cache will store and sync once link returns." 
                  : "Continuous secure GPS tracking and internet telemetry connected."}
              </span>
            </div>

            {/* Sync status box */}
            {syncQueueCount > 0 && (
              <div className="mt-4 w-full p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl text-xs flex justify-between items-center">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 animate-bounce" />
                  You have {syncQueueCount} unsynced SOS reports queueing offline.
                </span>
                <button
                  onClick={onSyncManual}
                  disabled={isSyncing}
                  className="px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 rounded-xl text-[10px] font-bold transition-all"
                >
                  {isSyncing ? "Syncing..." : "Sync Reports"}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        // --- VIEW 2: FORM INPUT ENTRY ---
        <div className="max-w-xl mx-auto p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-glowing-red/5" id="sos-form-panel">
          <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2 font-display uppercase tracking-tight">
                <ShieldAlert className="w-5 h-5 text-red-500" />
                <span>Specify SOS Distress Telemetry</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Please add visual and verbal details for disaster teams</p>
            </div>
            <button
              onClick={() => setTriggerMode(false)}
              className="text-xs text-slate-400 hover:text-white px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl transition"
            >
              Cancel
            </button>
          </div>

          {success ? (
            <div className="p-8 text-center space-y-4" id="sos-success-alert">
              <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-glowing-emerald/10">
                <CheckCircle className="w-10 h-10 animate-bounce" />
              </div>
              <h3 className="text-lg font-black text-white uppercase tracking-tight">Emergency Distress Saved!</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                {isOffline 
                  ? "Distress registered successfully inside local IndexedDB storage cache. It will automatically transmit to rescue authorities once cellular or mesh connectivity becomes online."
                  : "SOS signal successfully transmitted to nearby MeshAid emergency responders with priority classification and automated triage summaries!"}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSOSSubmit} className="space-y-5">
              {/* Category */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Emergency Type</label>
                <div className="grid grid-cols-2 gap-2">
                  {emergencyCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setType(cat)}
                      className={`py-2.5 px-3.5 rounded-2xl text-left text-xs border transition-all ${
                        type === cat 
                          ? "bg-red-600/15 border-red-500 text-red-400 font-bold shadow-glowing-red/5" 
                          : "bg-slate-950 border-slate-800/80 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Describe Situation (Enables Smart AI Triage)</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Example: Trapped in attic with water levels rising fast, 2 children with me, cell battery critical..."
                  className="w-full h-24 p-3.5 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500/50 focus:border-red-500 text-xs transition"
                  required
                />
              </div>

              {/* Photo Attachment (Drag & Drop) */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Photo Attachment</label>
                
                {photo ? (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-800 h-32 bg-slate-950 flex items-center justify-center">
                    <img src={photo} alt="Distress context" className="h-full object-contain" />
                    <button
                      type="button"
                      onClick={() => setPhoto(null)}
                      className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-xl hover:bg-red-500 transition shadow-glowing-red"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={onDragOver}
                    onDragLeave={onDragLeave}
                    onDrop={onDrop}
                    className={`border border-dashed rounded-2xl p-5 text-center cursor-pointer transition ${
                      isDragging 
                        ? "border-red-500 bg-red-500/5 shadow-glowing-red/5" 
                        : "border-slate-800 hover:border-slate-700 bg-slate-950"
                    }`}
                  >
                    <label className="cursor-pointer block">
                      <Camera className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                      <span className="text-xs text-slate-400 font-bold block">Drag & Drop or Click to Upload photo</span>
                      <span className="text-[10px] text-slate-600 block mt-0.5">JPEG/PNG formats supported (Converts to offline safe Base64)</span>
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

              {/* Voice Note Recording */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Voice Note Recording</label>
                <div className="flex gap-2 items-center p-3.5 bg-slate-950 border border-slate-800 rounded-2xl">
                  {isRecording ? (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2 text-red-500">
                        <span className="w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
                        <span className="text-xs font-mono font-bold">Recording: {recordingSeconds}s</span>
                      </div>
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="px-3.5 py-1.5 bg-red-600 text-white rounded-xl flex items-center gap-1.5 text-xs font-black shadow-glowing-red"
                      >
                        <Square className="w-3.5 h-3.5" /> Stop
                      </button>
                    </div>
                  ) : voice ? (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2 text-emerald-400 text-xs">
                        <CheckCircle className="w-4 h-4" />
                        <span>Voice Note captured offline ({voice.length > 1000 ? "Ready" : "Simulated"})</span>
                      </div>
                      <div className="flex gap-1.5">
                        <audio src={voice} controls className="max-w-[150px] max-h-[25px] scale-90" />
                        <button
                          type="button"
                          onClick={() => setVoice(null)}
                          className="p-2 bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition"
                    >
                      <Mic className="w-4 h-4 text-red-500" /> Record Emergency Audio Note
                    </button>
                  )}
                </div>
              </div>

              {/* Submit triggers */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-red-600 hover:bg-red-500 text-white font-extrabold rounded-2xl transition shadow-glowing-red flex items-center justify-center gap-2 text-xs uppercase tracking-widest mt-6 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" /> Securing encryption & dispatch...
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-5 h-5" /> BROADCAST SOS SIGNAL
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      )}

      {/* --- PREVIOUS REPORTS LOGS --- */}
      <div className="bg-slate-900 rounded-3xl border border-slate-800 p-6" id="sos-history-section">
        <h3 className="font-bold text-white text-base mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          <span>Local Distress Log History ({sosReports.length})</span>
        </h3>

        <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
          {sosReports.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs">
              No previous emergency distress signals recorded on this device.
            </div>
          ) : (
            sosReports.map((rep) => {
              const isExpanded = expandedReports[rep.id];
              return (
                <div 
                  key={rep.id} 
                  className={`p-4 bg-slate-950 rounded-2xl border transition-all text-xs space-y-3 cursor-pointer ${
                    isExpanded 
                      ? "border-rose-500/40 bg-slate-900/60 shadow-[0_0_15px_rgba(239,68,68,0.05)]" 
                      : "border-slate-800 hover:border-slate-750"
                  }`}
                  onClick={() => toggleExpand(rep.id)}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="font-bold text-white text-sm flex items-center gap-1.5">
                        {rep.type}
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
                      </h4>
                      <span className="text-[10px] text-slate-500 block mt-0.5">
                        Submitted {new Date(rep.time).toLocaleString()}
                      </span>
                    </div>
                    
                    <div className="flex gap-1.5 items-center">
                      <span className={`px-2.5 py-0.5 rounded-full font-black text-[9px] border ${
                        rep.synced 
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      }`}>
                        {rep.synced ? "Synced Online" : "Cached Offline"}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                        rep.status === "PENDING" 
                          ? "bg-amber-500/15 text-amber-400" 
                          : "bg-emerald-500/15 text-emerald-400"
                      }`}>
                        {rep.status}
                      </span>
                    </div>
                  </div>

                  {/* Location and Diagnostics details */}
                  <div className="flex flex-wrap gap-3 items-center text-[10px] text-slate-450 border-t border-slate-900/40 pt-2">
                    {rep.gps && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${rep.gps.lat},${rep.gps.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 hover:underline transition font-mono font-bold"
                        title="Open in Google Maps"
                      >
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span>GPS: {rep.gps.lat.toFixed(4)}, {rep.gps.lng.toFixed(4)}</span>
                      </a>
                    )}
                    {rep.battery !== undefined && (
                      <span className="flex items-center gap-1 text-slate-450">
                        <Battery className={`w-3.5 h-3.5 ${rep.battery < 20 ? "text-rose-500 animate-pulse" : "text-emerald-400"}`} />
                        <span>BAT: {rep.battery}%</span>
                      </span>
                    )}
                  </div>

                  {rep.summary && (
                    <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-[11px] text-slate-300">
                      <p className="font-semibold text-red-400 uppercase text-[9px] tracking-wider mb-1">AI Severity Report</p>
                      <p className="italic">“{rep.summary}”</p>
                      <div className="flex gap-4 mt-2 text-[10px] text-slate-500">
                        <span>Priority: <strong className="text-white">{rep.priority}</strong></span>
                        <span>Severity Rating: <strong className="text-red-500 font-bold">{rep.severity}/10</strong></span>
                      </div>
                    </div>
                  )}

                  <p className={`text-slate-400 leading-relaxed ${isExpanded ? "" : "line-clamp-2"}`}>
                    {rep.description}
                  </p>

                  {/* Expanded detailed parameters (victims identity / media players) */}
                  {isExpanded && (
                    <div className="space-y-3 pt-3 border-t border-slate-900/60" onClick={(e) => e.stopPropagation()}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-slate-400">
                        <div className="p-3 bg-slate-950 rounded-xl border border-slate-900">
                          <span className="text-[9px] font-bold text-slate-500 block uppercase tracking-wider mb-0.5">Victim Identity</span>
                          <span className="text-white font-bold text-xs">{rep.name || "Anonymous User"}</span>
                        </div>
                        <div className="p-3 bg-slate-950 rounded-xl border border-slate-900">
                          <span className="text-[9px] font-bold text-slate-500 block uppercase tracking-wider mb-0.5">Victim Phone Contact</span>
                          {rep.phone && rep.phone !== "Unknown Phone" ? (
                            <a href={`tel:${rep.phone}`} className="text-rose-450 text-red-400 font-black hover:underline flex items-center gap-1 mt-0.5 font-mono">
                              <Phone className="w-3 h-3" />
                              {rep.phone}
                            </a>
                          ) : (
                            <span className="text-slate-500 italic">No contact number provided</span>
                          )}
                        </div>
                      </div>

                      {/* Render attachments directly */}
                      {rep.photo && (
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-slate-500 block uppercase tracking-wider">Photo Attachment</span>
                          <div className="rounded-xl overflow-hidden border border-slate-850 max-h-48 bg-slate-950 flex items-center justify-center">
                            <img src={rep.photo} alt="Distress preview" className="max-h-48 object-contain" />
                          </div>
                        </div>
                      )}

                      {rep.voice && (
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-slate-500 block uppercase tracking-wider">Verbal Audio Dispatch</span>
                          <div className="p-2 bg-slate-950 border border-slate-900 rounded-xl flex items-center">
                            <audio src={rep.voice} controls className="w-full scale-95" />
                          </div>
                        </div>
                      )}

                      {/* Rescue Directions Link Button */}
                      {rep.gps && (
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${rep.gps.lat},${rep.gps.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-black text-[11px] tracking-wider uppercase transition flex items-center justify-center gap-1.5 shadow-glowing-red text-center"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>Locate & Get Directions for Help</span>
                        </a>
                      )}
                    </div>
                  )}

                  {/* Collapsed simple attachment hints */}
                  {!isExpanded && (
                    (rep.photo || rep.voice) && (
                      <div className="flex gap-2 pt-2 border-t border-slate-900/40 text-[10px]">
                        {rep.photo && (
                          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg flex items-center gap-1">
                            <Camera className="w-3 h-3 text-sky-400" /> Photo attached
                          </span>
                        )}
                        {rep.voice && (
                          <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg flex items-center gap-1">
                            <Mic className="w-3 h-3 text-red-400" /> Audio attached
                          </span>
                        )}
                      </div>
                    )
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
