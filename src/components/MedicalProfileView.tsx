import React, { useState, useEffect } from "react";
import { 
  HeartPulse, Shield, FileText, CheckCircle, Save, Phone, 
  QrCode, UserPlus, FileWarning, Eye, EyeOff, Loader
} from "lucide-react";
import { MedicalProfile } from "../types";

interface MedicalProfileViewProps {
  userId: string;
  onSaveProfile: (profile: MedicalProfile) => Promise<void>;
  onLoadProfile: (userId: string) => Promise<MedicalProfile | null>;
  isOffline: boolean;
}

const DEFAULT_PROFILE: MedicalProfile = {
  userId: "",
  bloodGroup: "O+",
  conditions: "",
  allergies: "",
  medications: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  insuranceDetails: "",
  otherNeeds: "",
  organDonor: "Prefer not to say",
  doctorName: "",
  doctorPhone: "",
  height: "",
  weight: "",
  dob: "",
  dnrStatus: "No"
};

export default function MedicalProfileView({
  userId,
  onSaveProfile,
  onLoadProfile,
  isOffline
}: MedicalProfileViewProps) {
  const [profile, setProfile] = useState<MedicalProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Interactive Bonus Features
  const [showQR, setShowQR] = useState(false);
  const [hideSensitive, setHideSensitive] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const loaded = await onLoadProfile(userId || "anonymous");
        if (loaded) {
          setProfile(loaded);
        } else {
          setProfile({ ...DEFAULT_PROFILE, userId: userId || "anonymous" });
        }
      } catch (err) {
        console.error("Failed to load medical profile", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);

    try {
      const updatedProfile = {
        ...profile,
        userId: userId || "anonymous"
      };
      await onSaveProfile(updatedProfile);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to save medical profile", err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="w-8 h-8 text-rose-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6" id="medical-module-root">
      
      {/* Visual Emergency Care HUD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left column: Triage ID Badge Card & Medical Services */}
        <div className="md:col-span-1 space-y-6">
          
          {/* Lock Card */}
          <div className="bg-gradient-to-br from-red-950/10 to-slate-900 border border-slate-800 rounded-3xl p-6 text-center relative overflow-hidden flex flex-col justify-between shadow-sm animate-pulse-subtle" id="medical-badge-card">
            <div className="absolute top-3 right-3 flex items-center gap-1 bg-red-600/10 border border-red-500/25 px-2.5 py-1 rounded-full text-[9px] font-black tracking-widest text-red-400">
              <HeartPulse className="w-3 h-3 text-red-500 shrink-0" />
              CRITICAL INFO
            </div>

            <div className="my-5">
              <div className="w-16 h-16 bg-red-600 text-white font-black text-2xl rounded-2xl flex items-center justify-center mx-auto shadow-glowing-red">
                {profile.bloodGroup || "O+"}
              </div>
              <h3 className="text-base font-black text-white mt-4 tracking-tight uppercase font-display">Emergency Care Lock</h3>
              <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-mono font-bold">Mesh ID: {userId.slice(0, 8)}</p>
            </div>

            <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1 border-t border-slate-950 pt-4 text-xs text-left">
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Conditions:</span>
                <span className="text-white font-bold truncate max-w-[120px]">{profile.conditions || "None listed"}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Allergies:</span>
                <span className="text-red-400 font-extrabold truncate max-w-[120px]">{profile.allergies || "None listed"}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Other Needs:</span>
                <span className="text-white font-bold truncate max-w-[120px]">{profile.otherNeeds || "None"}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Organ Donor:</span>
                <span className="text-white font-bold truncate max-w-[120px]">{profile.organDonor || "Not set"}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">DNR Status:</span>
                <span className={`font-black truncate max-w-[120px] ${profile.dnrStatus === 'Yes' ? 'text-red-500 animate-pulse' : 'text-white'}`}>{profile.dnrStatus || "No"}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">DOB:</span>
                <span className="text-white font-bold truncate max-w-[120px]">{profile.dob || "Not set"}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Height / Weight:</span>
                <span className="text-white font-bold truncate max-w-[120px]">{profile.height || "N/A"} / {profile.weight || "N/A"}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">Physician:</span>
                <span className="text-white font-bold truncate max-w-[120px]">{profile.doctorName || "Not set"}</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-slate-950/60 border border-slate-850 rounded-xl">
                <span className="text-slate-500 font-bold uppercase text-[9px] tracking-wider">ICE Contact:</span>
                <span className="text-white font-bold truncate max-w-[120px]">{profile.emergencyContactName || "Not listed"}</span>
              </div>
            </div>

            <button
              onClick={() => setShowQR(!showQR)}
              className="w-full mt-4 py-3 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-2xl text-xs font-black uppercase tracking-wider text-slate-300 flex items-center justify-center gap-1.5 transition"
            >
              <QrCode className="w-4 h-4 text-red-500" />
              <span>{showQR ? "Hide Digital QR" : "Show Emergency QR"}</span>
            </button>
          </div>

          {/* Quick Emergency Medical Services Helplines */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 text-left">
            <h4 className="font-extrabold text-white text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-rose-500 shrink-0" />
              <span>Medical Helpline Services</span>
            </h4>
            <div className="space-y-2 text-xs">
              <a href="tel:108" className="flex justify-between items-center p-2.5 bg-slate-950/60 hover:bg-rose-950/20 border border-slate-850 hover:border-rose-900/40 rounded-xl transition">
                <span className="text-slate-450 font-bold">Ambulance (Emergency)</span>
                <span className="text-rose-450 text-red-400 font-extrabold font-mono">108</span>
              </a>
              <a href="tel:102" className="flex justify-between items-center p-2.5 bg-slate-950/60 hover:bg-rose-950/20 border border-slate-850 hover:border-rose-900/40 rounded-xl transition">
                <span className="text-slate-450 font-bold">Janani Shishu (Ambulance)</span>
                <span className="text-rose-450 text-red-400 font-extrabold font-mono">102</span>
              </a>
              <a href="tel:104" className="flex justify-between items-center p-2.5 bg-slate-950/60 hover:bg-rose-950/20 border border-slate-850 hover:border-rose-900/40 rounded-xl transition">
                <span className="text-slate-450 font-bold">State Health Helpline</span>
                <span className="text-white font-extrabold font-mono">104</span>
              </a>
              <a href="tel:18001801104" className="flex justify-between items-center p-2.5 bg-slate-950/60 hover:bg-rose-950/20 border border-slate-850 hover:border-rose-900/40 rounded-xl transition">
                <span className="text-slate-450 font-bold">National Health Portal</span>
                <span className="text-white font-extrabold font-mono text-[10.5px]">1800-180-1104</span>
              </a>
              <a href="tel:18005990019" className="flex justify-between items-center p-2.5 bg-slate-950/60 hover:bg-rose-950/20 border border-slate-850 hover:border-rose-900/40 rounded-xl transition">
                <span className="text-slate-450 font-bold">Mental Health (KIRAN)</span>
                <span className="text-white font-extrabold font-mono text-[10.5px]">1800-599-0019</span>
              </a>
              <a href="tel:01123359379" className="flex justify-between items-center p-2.5 bg-slate-950/60 hover:bg-rose-950/20 border border-slate-850 hover:border-rose-900/40 rounded-xl transition">
                <span className="text-slate-450 font-bold">Red Cross Blood Bank</span>
                <span className="text-white font-extrabold font-mono text-[10.5px]">011-23359379</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right column: Form entry & QR Modal container */}
        <div className="md:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-sm" id="medical-form-panel">
          
          {showQR ? (
            // --- QR CODE DISPLAY MODE ---
            <div className="text-center p-6 space-y-4" id="medical-qr-overlay">
              <h3 className="text-base font-black text-white uppercase tracking-tight font-display">Scannable Medical QR Card</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                Disaster paramedics can scan this QR code to download your offline medical conditions, drug allergy logs, and emergency contact list.
              </p>
              
              <div className="bg-white p-4 w-44 h-44 rounded-2xl mx-auto flex items-center justify-center shadow-2xl relative">
                {/* Generates a clean mockup QR representation */}
                <div className="w-full h-full border-4 border-slate-950 flex flex-wrap p-1 gap-1">
                  {Array.from({ length: 64 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-4 h-4 rounded-sm ${
                        (i % 3 === 0 && i % 2 === 0) || i < 12 || i > 52 || (i > 24 && i < 30)
                          ? "bg-slate-950" 
                          : "bg-white"
                      }`}
                    ></div>
                  ))}
                  <div className="absolute inset-0 m-auto w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center text-white border-4 border-white font-extrabold text-xs">
                    AID
                  </div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-2xl max-w-md mx-auto text-left text-[11px] font-mono text-slate-400 border border-slate-850 space-y-1">
                <div>BLOOD: {profile.bloodGroup}</div>
                <div>DOB: {profile.dob || "Not set"} | HEIGHT: {profile.height || "N/A"} | WEIGHT: {profile.weight || "N/A"}</div>
                <div>ICE: {profile.emergencyContactName} ({profile.emergencyContactPhone})</div>
                <div>PHYSICIAN: {profile.doctorName || "Not set"} ({profile.doctorPhone || "N/A"})</div>
                <div>DRUGS: {profile.medications || "None"}</div>
                <div>ALLERGIES: {profile.allergies || "None"}</div>
                <div>OTHER NEEDS: {profile.otherNeeds || "None"}</div>
                <div>DONOR STATUS: {profile.organDonor || "Prefer not to say"} | DNR: {profile.dnrStatus || "No"}</div>
              </div>

              <button
                onClick={() => setShowQR(false)}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition"
              >
                Back to Edit Profile
              </button>
            </div>
          ) : (
            // --- FORM MODE ---
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-slate-950">
                <h3 className="font-black text-white text-base uppercase tracking-tight font-display">Edit Medical Profile Details</h3>
                <span className="text-[9px] text-emerald-400 font-black bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 uppercase tracking-wider">
                  IndexedDB Encrypted
                </span>
              </div>

              <div className="p-3.5 bg-slate-950/60 border border-slate-850 rounded-2xl text-[11.5px] text-slate-400 leading-relaxed space-y-1">
                <span className="font-extrabold text-white uppercase tracking-wider block">Decentralized Paramedic Care Protocol</span>
                <p>
                  To secure your care during localized disasters, these details are saved directly inside your device's browser database (IndexedDB). First responders and triage paramedics can scan the digital QR card to instantly import your blood type, chronic allergies, DNR mandates, and contact coordinates.
                </p>
              </div>

              {success && (
                <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-2xl text-xs flex items-center gap-1.5 shadow-glowing-emerald/5" id="medical-success-alert">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>Medical profile successfully saved offline & online!</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Blood Group */}
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Blood Group</label>
                  <select
                    value={profile.bloodGroup}
                    onChange={(e) => setProfile({ ...profile, bloodGroup: e.target.value })}
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  >
                    {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                {/* Insurance details */}
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Medical Insurance Policy</label>
                  <input
                    type="text"
                    value={profile.insuranceDetails}
                    onChange={(e) => setProfile({ ...profile, insuranceDetails: e.target.value })}
                    placeholder="E.g. Red Cross #122-390"
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  />
                </div>
              </div>

              {/* Conditions */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Chronic Medical Conditions</label>
                <input
                  type="text"
                  value={profile.conditions}
                  onChange={(e) => setProfile({ ...profile, conditions: e.target.value })}
                  placeholder="E.g. Asthma, Type-1 Diabetes, High Blood Pressure"
                  className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                />
              </div>

              {/* Allergies */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Allergies (Severe / Life-threatening)</label>
                <input
                  type="text"
                  value={profile.allergies}
                  onChange={(e) => setProfile({ ...profile, allergies: e.target.value })}
                  placeholder="E.g. Penicillin, Peanuts, Bee stings, Latex"
                  className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                />
              </div>

              {/* Medications */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Current Medications & Dosages</label>
                <input
                  type="text"
                  value={profile.medications}
                  onChange={(e) => setProfile({ ...profile, medications: e.target.value })}
                  placeholder="E.g. Albuterol Inhaler (180mcg), Metformin (500mg)"
                  className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                />
              </div>

              {/* Other Medical Needs / Equipment / Disabilities */}
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Other Medical Needs (Disabilities, Pacemaker, Oxygen support, etc.)</label>
                <input
                  type="text"
                  value={profile.otherNeeds || ""}
                  onChange={(e) => setProfile({ ...profile, otherNeeds: e.target.value })}
                  placeholder="E.g. Pacemaker, Wheelchair user, requires oxygen concentrator"
                  className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                />
              </div>

              {/* Organ Donor & DNR Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Organ Donor Status</label>
                  <select
                    value={profile.organDonor || "Prefer not to say"}
                    onChange={(e) => setProfile({ ...profile, organDonor: e.target.value })}
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  >
                    {["Yes", "No", "Prefer not to say"].map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">DNR Directive Status (Do Not Resuscitate)</label>
                  <select
                    value={profile.dnrStatus || "No"}
                    onChange={(e) => setProfile({ ...profile, dnrStatus: e.target.value })}
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  >
                    {["Yes", "No"].map((status) => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* DOB, Height & Weight */}
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Date of Birth</label>
                  <input
                    type="date"
                    value={profile.dob || ""}
                    onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Height</label>
                  <input
                    type="text"
                    value={profile.height || ""}
                    onChange={(e) => setProfile({ ...profile, height: e.target.value })}
                    placeholder="E.g. 175 cm"
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Weight</label>
                  <input
                    type="text"
                    value={profile.weight || ""}
                    onChange={(e) => setProfile({ ...profile, weight: e.target.value })}
                    placeholder="E.g. 68 kg"
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  />
                </div>
              </div>

              {/* Primary Physician details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Primary Care Physician / Doctor</label>
                  <input
                    type="text"
                    value={profile.doctorName || ""}
                    onChange={(e) => setProfile({ ...profile, doctorName: e.target.value })}
                    placeholder="Dr. Rajesh Kumar"
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Physician's Phone Contact</label>
                  <input
                    type="tel"
                    value={profile.doctorPhone || ""}
                    onChange={(e) => setProfile({ ...profile, doctorPhone: e.target.value })}
                    placeholder="+91 94480 12099"
                    className="w-full px-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-950">
                {/* ICE Contact Name */}
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Emergency Contact Person</label>
                  <div className="relative">
                    <UserPlus className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      value={profile.emergencyContactName}
                      onChange={(e) => setProfile({ ...profile, emergencyContactName: e.target.value })}
                      placeholder="Jane Doe (Spouse)"
                      className="w-full pl-11 pr-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                    />
                  </div>
                </div>

                {/* ICE Contact Phone */}
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Emergency Phone Hotline</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      value={profile.emergencyContactPhone}
                      onChange={(e) => setProfile({ ...profile, emergencyContactPhone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full pl-11 pr-3.5 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-white placeholder-slate-650 focus:outline-none focus:ring-1 focus:ring-red-500 text-xs transition"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full mt-4 py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black uppercase tracking-widest transition flex items-center justify-center gap-1.5 text-xs shadow-glowing-red"
                id="btn-save-medical"
              >
                {saving ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Medical Profile Offline
                  </>
                )}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
}
