import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, ShieldCheck, MapPin, Battery, RefreshCw, Radio, 
  Map, Users, Eye, HelpCircle, CheckSquare, HeartPulse, Megaphone, 
  Settings, LogIn, LogOut, Info, Shield, Wifi, WifiOff, Loader, 
  BatteryCharging, Mic
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Views
import DashboardView from "./components/DashboardView";
import SOSView from "./components/SOSView";
import OfflineMapsView from "./components/OfflineMapsView";
import FirstAidView from "./components/FirstAidView";
import ResourceSharingView from "./components/ResourceSharingView";
import MissingPersonsView from "./components/MissingPersonsView";
import EmergencyBulletinView from "./components/EmergencyBulletinView";
import NotesView from "./components/NotesView";
import MedicalProfileView from "./components/MedicalProfileView";
import SettingsView from "./components/SettingsView";
import AuthView from "./components/AuthView";
import AboutView from "./components/AboutView";

// Utilities
import { 
  saveToStore, getAllFromStore, getFromStore, getUnsyncedItems, markAsSynced, clearStore 
} from "./utils/indexedDb";
import { User, EmergencyAlert, SOSReport, ResourceShare, MissingPerson, MedicalProfile } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [batteryLevel, setBatteryLevel] = useState<number>(84);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  
  // Power & Voice states
  const [batterySaving, setBatterySaving] = useState<boolean>(false);
  const [voiceActive, setVoiceActive] = useState<boolean>(false);

  // Auth User state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  // Feed states
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([]);
  const [sosReports, setSosReports] = useState<SOSReport[]>([]);
  const [resources, setResources] = useState<ResourceShare[]>([]);
  const [missingList, setMissingList] = useState<MissingPerson[]>([]);

  // Sync state
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncQueueCount, setSyncQueueCount] = useState<number>(0);

  // 1. On Mount: Get GPS, battery, mock/local auth, and initial feeds
  useEffect(() => {
    // Standard Geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        (err) => {
          console.warn("Geolocation denied, using mock coordinates", err);
          setGpsCoords({ lat: 12.9716, lng: 77.5946 }); // default Bengaluru
        }
      );
    } else {
      setGpsCoords({ lat: 12.9716, lng: 77.5946 });
    }

    // Standard Battery Status API
    if ((navigator as any).getBattery) {
      (navigator as any).getBattery().then((batt: any) => {
        setBatteryLevel(Math.round(batt.level * 100));
        batt.onlevelchange = () => {
          setBatteryLevel(Math.round(batt.level * 100));
        };
      });
    }

    // Auto load mock user for offline test resilience
    const cachedUser = localStorage.getItem("meshaid_user");
    const cachedToken = localStorage.getItem("meshaid_token");
    if (cachedUser && cachedToken) {
      try {
        setCurrentUser(JSON.parse(cachedUser));
        setToken(cachedToken);
      } catch (e) {
        console.error("Failed to parse cached auth", e);
      }
    } else {
      // Default fallback offline responder
      const defaultUser = {
        id: "usr_marcus",
        name: "Marcus Aurelius",
        email: "marcus@meshaid.net",
        phone: "+91 98450 10299",
        role: "CITIZEN_RESPONDER"
      };
      setCurrentUser(defaultUser);
      setToken("offline-secure-mesh-token");
    }

    // Load initial data
    loadAllFeeds();
  }, []);

  // 2. Refresh Sync Queue Count periodically
  useEffect(() => {
    const interval = setInterval(async () => {
      await refreshSyncQueueCount();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Sync handler on offline -> online transitions
  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      triggerAutoSync();
    };
    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const refreshSyncQueueCount = async () => {
    try {
      const unsyncedSOS = await getUnsyncedItems("sos_reports");
      const unsyncedRes = await getUnsyncedItems("resources");
      const unsyncedMiss = await getUnsyncedItems("missing_persons");
      setSyncQueueCount(unsyncedSOS.length + unsyncedRes.length + unsyncedMiss.length);
    } catch (e) {
      console.error("Failed to fetch unsynced counts", e);
    }
  };

  const loadAllFeeds = async () => {
    try {
      // Load offline cached files from IndexedDB first for instant rendering
      const cachedSOS = await getAllFromStore("sos_reports");
      const cachedRes = await getAllFromStore("resources");
      const cachedMiss = await getAllFromStore("missing_persons");
      const cachedAlerts = await getAllFromStore("alerts");

      if (cachedSOS.length > 0) setSosReports(cachedSOS);
      if (cachedRes.length > 0) setResources(cachedRes);
      if (cachedMiss.length > 0) setMissingList(cachedMiss);
      if (cachedAlerts.length > 0) setAlerts(cachedAlerts);

      // If online, fetch fresh data from Express backend and cache them
      if (!isOffline) {
        const [resSOS, resRes, resMiss, resAlerts] = await Promise.all([
          fetch("/api/sos").then(r => r.json()).catch(() => []),
          fetch("/api/resources").then(r => r.json()).catch(() => []),
          fetch("/api/missing").then(r => r.json()).catch(() => []),
          fetch("/api/alerts").then(r => r.json()).catch(() => [])
        ]);

        if (resSOS && resSOS.length > 0) {
          setSosReports(resSOS);
          // Clear and Sync to IndexedDB
          await clearStore("sos_reports");
          resSOS.forEach((item: any) => saveToStore("sos_reports", item));
        }
        if (resRes && resRes.length > 0) {
          setResources(resRes);
          await clearStore("resources");
          resRes.forEach((item: any) => saveToStore("resources", item));
        }
        if (resMiss && resMiss.length > 0) {
          setMissingList(resMiss);
          await clearStore("missing_persons");
          resMiss.forEach((item: any) => saveToStore("missing_persons", item));
        }
        if (resAlerts && resAlerts.length > 0) {
          setAlerts(resAlerts);
          await clearStore("alerts");
          resAlerts.forEach((item: any) => saveToStore("alerts", item));
        }
      }
    } catch (e) {
      console.error("Failed to load initial feeds", e);
    }
  };

  // Automated/manual syncing triggers
  const triggerAutoSync = async () => {
    if (isOffline) return;
    setIsSyncing(true);
    try {
      // Sync SOS reports
      const unsyncedSOS = await getUnsyncedItems("sos_reports");
      for (const item of unsyncedSOS) {
        try {
          const res = await fetch("/api/sos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item)
          });
          if (res.ok) {
            await markAsSynced("sos_reports", item.id);
          }
        } catch (e) {
          console.error("Sync SOS failed for item: " + item.id, e);
        }
      }

      // Sync Resources
      const unsyncedRes = await getUnsyncedItems("resources");
      for (const item of unsyncedRes) {
        try {
          const res = await fetch("/api/resources", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item)
          });
          if (res.ok) {
            await markAsSynced("resources", item.id);
          }
        } catch (e) {
          console.error("Sync resource failed for item: " + item.id, e);
        }
      }

      // Sync Missing Persons
      const unsyncedMiss = await getUnsyncedItems("missing_persons");
      for (const item of unsyncedMiss) {
        try {
          const res = await fetch("/api/missing", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item)
          });
          if (res.ok) {
            await markAsSynced("missing_persons", item.id);
          }
        } catch (e) {
          console.error("Sync missing person failed for item: " + item.id, e);
        }
      }

      await loadAllFeeds();
      await refreshSyncQueueCount();
    } catch (e) {
      console.error("Auto-sync process exception", e);
    } finally {
      setIsSyncing(false);
    }
  };

  // Form submit handles
  const handleSOSSubmit = async (reportPayload: any) => {
    const id = "sos_" + Math.random().toString(36).substr(2, 9);
    const fullReport = { ...reportPayload, id };

    // Save to local IndexedDB first
    await saveToStore("sos_reports", fullReport);
    setSosReports(prev => [fullReport, ...prev]);

    if (!isOffline) {
      try {
        const res = await fetch("/api/sos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fullReport)
        });
        if (res.ok) {
          const syncedData = await res.json();
          // Update the list with AI summaries returned from server
          await saveToStore("sos_reports", syncedData);
          setSosReports(prev => prev.map(item => item.id === id ? syncedData : item));
        }
      } catch (err) {
        console.warn("Failed to sync SOS online, remains queued in IndexedDB", err);
      }
    }
    await refreshSyncQueueCount();
  };

  const handleResourceSubmit = async (resourcePayload: any) => {
    const id = "res_" + Math.random().toString(36).substr(2, 9);
    const fullResource = { ...resourcePayload, id };

    await saveToStore("resources", fullResource);
    setResources(prev => [fullResource, ...prev]);

    if (!isOffline) {
      try {
        const res = await fetch("/api/resources", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fullResource)
        });
        if (res.ok) {
          await markAsSynced("resources", id);
          // Set to synced in React state
          setResources(prev => prev.map(item => item.id === id ? { ...item, synced: true } : item));
        }
      } catch (err) {
        console.warn("Failed to sync resource online", err);
      }
    }
    await refreshSyncQueueCount();
  };

  const handleMissingSubmit = async (missingPayload: any) => {
    const id = "miss_" + Math.random().toString(36).substr(2, 9);
    const fullMissing = { ...missingPayload, id };

    await saveToStore("missing_persons", fullMissing);
    setMissingList(prev => [fullMissing, ...prev]);

    if (!isOffline) {
      try {
        const res = await fetch("/api/missing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fullMissing)
        });
        if (res.ok) {
          await markAsSynced("missing_persons", id);
          setMissingList(prev => prev.map(item => item.id === id ? { ...item, synced: true } : item));
        }
      } catch (err) {
        console.warn("Failed to sync missing online", err);
      }
    }
    await refreshSyncQueueCount();
  };

  const handleMarkFound = async (id: string) => {
    const updated = missingList.map(item => item.id === id ? { ...item, status: "FOUND" } : item);
    setMissingList(updated);
    
    // Save to IndexedDB
    const person = await getFromStore("missing_persons", id);
    if (person) {
      person.status = "FOUND";
      await saveToStore("missing_persons", person);
    }

    if (!isOffline) {
      try {
        await fetch(`/api/missing/${id}/found`, { method: "PUT" });
      } catch (err) {
        console.error("Failed to sync found status online", err);
      }
    }
  };

  const handleAddAlert = async (alertPayload: any) => {
    const id = "alt_" + Math.random().toString(36).substr(2, 9);
    const fullAlert = { ...alertPayload, id, time: new Date().toISOString() };

    await saveToStore("alerts", fullAlert);
    setAlerts(prev => [fullAlert, ...prev]);

    if (!isOffline) {
      try {
        await fetch("/api/alerts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fullAlert)
        });
      } catch (err) {
        console.error("Failed to dispatch alert online", err);
      }
    }
  };

  const handleSaveMedicalProfile = async (medicalProfile: MedicalProfile) => {
    await saveToStore("medical_profile", medicalProfile);
    
    // Attempt online sync proxy
    if (!isOffline) {
      try {
        await fetch(`/api/medical/${medicalProfile.userId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(medicalProfile)
        });
      } catch (err) {
        console.warn("Failed to sync medical profile online", err);
      }
    }
  };

  const handleLoadMedicalProfile = async (userId: string): Promise<MedicalProfile | null> => {
    const cached = await getFromStore("medical_profile", userId);
    if (cached) return cached;

    if (!isOffline) {
      try {
        const res = await fetch(`/api/medical/${userId}`);
        if (res.ok) {
          const profile = await res.json();
          await saveToStore("medical_profile", profile);
          return profile;
        }
      } catch (err) {
        console.error("Failed to load medical profile from server", err);
      }
    }
    return null;
  };

  const handleLoginSuccess = (user: User, token: string) => {
    setCurrentUser(user);
    setToken(token);
    localStorage.setItem("meshaid_user", JSON.stringify(user));
    localStorage.setItem("meshaid_token", token);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem("meshaid_user");
    localStorage.removeItem("meshaid_token");
  };

  const handleUpdateUserProfile = (name: string, phone: string) => {
    if (currentUser) {
      const updated = { ...currentUser, name, phone };
      setCurrentUser(updated);
      localStorage.setItem("meshaid_user", JSON.stringify(updated));
    }
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <DashboardView
            alerts={alerts}
            sosReports={sosReports}
            isOffline={isOffline}
            batteryLevel={batteryLevel}
            gpsCoords={gpsCoords}
            onNavigate={setActiveTab}
            syncQueueCount={syncQueueCount}
            onSyncManual={triggerAutoSync}
            isSyncing={isSyncing}
          />
        );
      case "sos":
        return (
          <SOSView
            sosReports={sosReports}
            onSubmitSOS={handleSOSSubmit}
            isOffline={isOffline}
            batteryLevel={batteryLevel}
            gpsCoords={gpsCoords}
            onSyncManual={triggerAutoSync}
            syncQueueCount={syncQueueCount}
            isSyncing={isSyncing}
            currentUser={currentUser}
          />
        );
      case "maps":
        return <OfflineMapsView isOffline={isOffline} gpsCoords={gpsCoords} />;
      case "first-aid":
        return <FirstAidView />;
      case "resources":
        return (
          <ResourceSharingView
            resources={resources}
            onAddResource={handleResourceSubmit}
            isOffline={isOffline}
            gpsCoords={gpsCoords}
            currentUser={currentUser}
          />
        );
      case "missing":
        return (
          <MissingPersonsView
            missingList={missingList}
            onAddMissing={handleMissingSubmit}
            onMarkFound={handleMarkFound}
            isOffline={isOffline}
            currentUser={currentUser}
          />
        );
      case "bulletin":
        return (
          <EmergencyBulletinView
            alerts={alerts}
            onAddAlert={handleAddAlert}
            isOffline={isOffline}
            currentUser={currentUser}
          />
        );
      case "notes":
        return (
          <NotesView
            onLoadNotes={() => getAllFromStore("notes")}
            onSaveNotes={async (updatedNotes) => {
              // Clear and save bulk to prevent deleted items from persisting
              await clearStore("notes");
              await Promise.all(updatedNotes.map(n => saveToStore("notes", n)));
            }}
          />
        );
      case "medical":
        return (
          <MedicalProfileView
            userId={currentUser?.id || "anonymous"}
            onSaveProfile={handleSaveMedicalProfile}
            onLoadProfile={handleLoadMedicalProfile}
            isOffline={isOffline}
          />
        );
      case "auth":
        return (
          <AuthView
            currentUser={currentUser}
            onLoginSuccess={handleLoginSuccess}
            onLogout={handleLogout}
            isOffline={isOffline}
          />
        );
      case "about":
        return <AboutView />;
      case "settings":
        return (
          <SettingsView
            currentUser={currentUser}
            onUpdateUser={handleUpdateUserProfile}
            isOffline={isOffline}
            onToggleOffline={() => {
              const nextOffline = !isOffline;
              setIsOffline(nextOffline);
              if (!nextOffline) triggerAutoSync();
            }}
            batterySaving={batterySaving}
            onToggleBatterySaving={() => setBatterySaving(!batterySaving)}
            voiceActive={voiceActive}
            onToggleVoice={() => setVoiceActive(!voiceActive)}
            isSyncing={isSyncing}
            onSyncManual={triggerAutoSync}
          />
        );
      default:
        return <div className="text-white text-center py-12">View unimplemented</div>;
    }
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: <Radio className="w-4 h-4" /> },
    { id: "sos", label: "Trigger SOS", icon: <ShieldAlert className="w-4 h-4 text-rose-500" /> },
    { id: "maps", label: "Offline Maps", icon: <Map className="w-4 h-4" /> },
    { id: "first-aid", label: "First Aid Guide", icon: <HeartPulse className="w-4 h-4 text-emerald-500" /> },
    { id: "resources", label: "Resource Hub", icon: <Users className="w-4 h-4" /> },
    { id: "missing", label: "Missing Persons", icon: <Users className="w-4 h-4" /> },
    { id: "bulletin", label: "Bulletins", icon: <Megaphone className="w-4 h-4" /> },
    { id: "notes", label: "Survival Notes", icon: <CheckSquare className="w-4 h-4" /> },
    { id: "medical", label: "Medical Profile", icon: <HeartPulse className="w-4 h-4" /> },
    { id: "auth", label: "Identity Auth", icon: <LogIn className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
    { id: "about", label: "About", icon: <Info className="w-4 h-4" /> }
  ];

  return (
    <div className={`min-h-screen bg-slate-950 font-sans text-slate-100 antialiased flex flex-col md:flex-row selection:bg-rose-600/30 selection:text-rose-200 transition-all duration-500 ${
      batterySaving ? "subtle-eco" : ""
    }`}>
      
      {/* 1. Professional Desktop Left Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 bg-[#0c101a] border-r border-slate-850 flex-col justify-between h-screen sticky top-0 p-5 z-20" id="desktop-sidebar-rail">
        <div className="flex flex-col gap-6 h-full min-h-0">
          
          {/* Brand Header */}
          <div className="flex items-center gap-3 px-2 py-1 cursor-pointer" onClick={() => setActiveTab("dashboard")}>
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center shadow-[0_4px_15px_rgba(239,68,68,0.25)] hover:scale-105 active:scale-95 transition-all">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-black text-white text-lg tracking-tight block font-display leading-none">MeshAid</span>
              <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block mt-0.5">CRISIS HUB</span>
            </div>
          </div>

          {/* Navigation Items list (Horizontal layout) */}
          <nav className="flex-1 overflow-y-auto pr-1 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800" id="desktop-sidebar-menu">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-left transition-all duration-200 group border ${
                  activeTab === item.id 
                    ? "bg-rose-500/10 border-rose-500/25 text-white font-bold shadow-[0_0_12px_rgba(239,68,68,0.05)]" 
                    : "bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/[0.03]"
                }`}
              >
                <div className={`${activeTab === item.id ? "text-rose-500 scale-105" : "text-slate-500 group-hover:text-slate-300"} transition-all`}>
                  {React.cloneElement(item.icon, { 
                    className: `${item.icon.props.className || ''} !w-5 !h-5` 
                  })}
                </div>
                <span className="text-xs tracking-wide">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* User profile block at bottom */}
        {currentUser ? (
          <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3 mt-4">
            <div 
              onClick={() => setActiveTab("auth")}
              className="flex items-center gap-3.5 cursor-pointer group min-w-0"
              title="View identity profile"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-emerald-500 transition flex items-center justify-center font-black text-xs text-white shrink-0">
                {currentUser.name.charAt(0)}
              </div>
              <div className="min-w-0 leading-tight">
                <span className="text-[11px] font-bold text-white block truncate group-hover:underline">{currentUser.name}</span>
                <span className="text-[9px] text-slate-500 block truncate uppercase font-mono">RESPONDER</span>
              </div>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-glowing-emerald shrink-0"></div>
          </div>
        ) : (
          <div className="pt-4 border-t border-slate-800/80 mt-4">
            <button
              onClick={() => setActiveTab("auth")}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-bold rounded-xl text-slate-300 hover:text-white transition"
            >
              <LogIn className="w-4 h-4 text-rose-500" />
              <span>Register Mesh ID</span>
            </button>
          </div>
        )}</aside>

      {/* 2. Mobile Top Header */}
      <header className="md:hidden border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-[1001] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shadow-glowing-red">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-white text-sm tracking-tight block">MeshAid</span>
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block leading-none">Emergency Offline Network</span>
          </div>
        </div>

        {/* Quick status bar for Mobile */}
        <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 p-1 rounded-full text-[10px]">
          <button
            onClick={() => {
              const nextOffline = !isOffline;
              setIsOffline(nextOffline);
              if (!nextOffline) triggerAutoSync();
            }}
            className={`px-2 py-0.5 rounded-full font-bold flex items-center gap-1 transition ${
              isOffline 
                ? "bg-amber-600/15 text-amber-400" 
                : "bg-emerald-600/15 text-emerald-400"
            }`}
          >
            {isOffline ? <WifiOff className="w-2.5 h-2.5" /> : <Wifi className="w-2.5 h-2.5" />}
            <span>{isOffline ? "P2P" : "Online"}</span>
          </button>
          <span className="px-1.5 text-slate-400 font-mono">
            {batteryLevel}%
          </span>
        </div>
      </header>

      {/* 3. Mobile Horizontal Navigation Tabs */}
      <div className="md:hidden flex overflow-x-auto gap-2 py-3 px-4 border-b border-slate-800 bg-slate-900/40 scrollbar-none">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap shrink-0 ${
              activeTab === item.id 
                ? "bg-rose-600 text-white shadow-glowing-red" 
                : "bg-slate-850 text-slate-400 hover:text-white border border-slate-800"
            }`}
          >
            {React.cloneElement(item.icon, { 
              className: `${item.icon.props.className || ''} !w-5 !h-5` 
            })}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* 4. Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-slate-950 p-4 md:p-8 overflow-y-auto">
        {/* Workspace Header */}
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-6 border-b border-slate-800 mb-6" id="main-workspace-header">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-display">
              {navItems.find(item => item.id === activeTab)?.label || "Emergency Hub"}
            </h1>
            <p className="text-slate-400 text-xs font-medium mt-1">
              Sector 7G • {isOffline ? "Mesh Network / Offline Cache Active" : "Online Secured Gateway Link"}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* Sync Badge */}
            <div className={`px-4 py-2 rounded-full flex items-center gap-2 border transition ${
              isOffline 
                ? "bg-amber-500/10 border-amber-500/20 text-amber-400" 
                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-glowing-emerald"
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isOffline ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'}`}></span>
              <span className="text-[10px] font-bold uppercase tracking-widest">
                {isOffline ? "Offline Mode" : "Sync Engaged"}
              </span>
            </div>

            {/* Diagnostics HUD Pill */}
            <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-full flex items-center gap-4 text-xs font-mono text-slate-300">
              <span>BAT: {batteryLevel}%</span>
              <span>GPS: {gpsCoords ? "LOCKED" : "ACQUIRING"}</span>
              <span>NET: {isOffline ? "MESH-O" : "SECURE"}</span>
            </div>
          </div>
        </header>

        {/* View render portal */}
        <main className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="outline-none"
            >
              {renderActiveView()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800 mt-12 pt-6 text-center text-[11px] text-slate-500 flex flex-col sm:flex-row sm:justify-between items-center gap-4" id="main-app-footer">
          <span>MeshAid offline network framework is open source under Apache-2.0.</span>
          <div className="flex gap-4">
            <a href="#about" onClick={(e) => { e.preventDefault(); setActiveTab("about"); }} className="hover:text-slate-300 transition">Security Audit</a>
            <a href="#settings" onClick={(e) => { e.preventDefault(); setActiveTab("settings"); }} className="hover:text-slate-300 transition">Mesh Diagnostics</a>
          </div>
        </footer>
      </div>

    </div>
  );
}
