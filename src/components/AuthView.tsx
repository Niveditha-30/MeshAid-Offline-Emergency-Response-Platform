import React, { useState } from "react";
import { User } from "../types";
import { Shield, Mail, Lock, User as UserIcon, Phone, AlertCircle, LogIn, Key, Compass } from "lucide-react";

interface AuthViewProps {
  currentUser: User | null;
  onLoginSuccess: (user: User, token: string) => void;
  onLogout: () => void;
  isOffline: boolean;
}

export default function AuthView({ currentUser, onLoginSuccess, onLogout, isOffline }: AuthViewProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  
  // Form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (isOffline) {
      setError("Authentication requires server network connectivity. MeshAid is currently simulated in offline/mesh mode.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isRegistering ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegistering 
        ? { name, email, password, phone }
        : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      onLoginSuccess(data.user, data.token);
      setSuccess("Successfully authenticated!");
      
      // Reset forms
      setEmail("");
      setPassword("");
      setName("");
      setPhone("");
    } catch (err: any) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    
    if (!email) {
      setError("Please fill in your email address.");
      return;
    }

    setLoading(true);
    // Offline simulation or normal
    setTimeout(() => {
      setSuccess("An emergency password reset link has been dispatched to your email address (Simulated offline/online delivery).");
      setLoading(false);
    }, 800);
  };

  if (currentUser) {
    return (
      <div className="max-w-md mx-auto p-6 bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 shadow-xl" id="auth-profile-card">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-500 shadow-lg shadow-emerald-500/10">
            <UserIcon className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-white">{currentUser.name}</h2>
          <p className="text-xs text-slate-400 mt-1">Verified MeshAid Citizen Responder</p>
        </div>

        <div className="space-y-4 text-sm mb-6">
          <div className="flex justify-between items-center p-3 bg-slate-950/40 rounded-xl border border-slate-800/40">
            <span className="text-slate-400">Email Address</span>
            <span className="text-white font-medium">{currentUser.email}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-slate-950/40 rounded-xl border border-slate-800/40">
            <span className="text-slate-400">Phone Hotline</span>
            <span className="text-white font-medium">{currentUser.phone || "Not set"}</span>
          </div>
          <div className="flex justify-between items-center p-3 bg-slate-950/40 rounded-xl border border-slate-800/40">
            <span className="text-slate-400">Auth Method</span>
            <span className="text-rose-500 font-semibold text-xs tracking-wider uppercase px-2 py-0.5 bg-rose-500/10 rounded border border-rose-500/20">Secure JWT</span>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full py-3 bg-rose-600/15 text-rose-400 hover:bg-rose-600/25 border border-rose-500/20 hover:border-rose-500/40 rounded-xl font-medium transition duration-200"
          id="btn-logout"
        >
          De-authenticate Responder Profile
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 shadow-xl" id="auth-form-card">
      <div className="text-center mb-6">
        <div className="w-14 h-14 bg-rose-600/10 rounded-2xl flex items-center justify-center mx-auto mb-3 text-rose-500 shadow-md">
          <Shield className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-white">
          {showForgot ? "Reset Dispatch Key" : isRegistering ? "Register MeshAid ID" : "Responder Credentials"}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {showForgot 
            ? "Recover your local encryption keys" 
            : isRegistering 
              ? "Join the peer-to-peer survival mesh" 
              : "Authorize with secure emergency relays"}
        </p>
      </div>

      {isOffline && (
        <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl text-xs flex gap-2" id="auth-offline-warning">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            <strong>Simulated Offline Mode Active.</strong> Authentication is locked. Please toggle internet connectivity on the top status bar to login/register.
          </span>
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/25 text-rose-400 rounded-xl text-xs flex gap-2" id="auth-error-box">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded-xl text-xs" id="auth-success-box">
          {success}
        </div>
      )}

      {showForgot ? (
        <form onSubmit={handleForgotPassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800/80 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 text-sm transition"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-rose-600 text-white rounded-xl font-semibold hover:bg-rose-500 active:bg-rose-700 transition shadow-lg shadow-rose-600/20 hover:shadow-rose-500/30 font-medium text-sm flex items-center justify-center gap-2"
          >
            {loading ? "Sending link..." : "Dispatch Password Reset Link"}
          </button>

          <button
            type="button"
            onClick={() => { setShowForgot(false); setError(""); setSuccess(""); }}
            className="w-full py-2.5 bg-transparent text-slate-400 hover:text-white rounded-xl text-xs font-medium transition"
          >
            Return to Credentials Login
          </button>
        </form>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Marcus Aurelius"
                    className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800/80 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 text-sm transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Phone Hotline (for emergency relays)</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 555-0199"
                    className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800/80 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 text-sm transition"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800/80 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 text-sm transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Password Key</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 bg-slate-950 border border-slate-800/80 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 text-sm transition"
                required
              />
            </div>
          </div>

          {!isRegistering && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => { setShowForgot(true); setError(""); setSuccess(""); }}
                className="text-xs font-semibold text-rose-500 hover:text-rose-400 transition"
              >
                Forgot your credentials?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || isOffline}
            className="w-full py-3.5 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 disabled:opacity-50 disabled:pointer-events-none text-white rounded-xl font-bold transition shadow-lg shadow-rose-600/20 hover:shadow-rose-500/30 text-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              "Securing relay tunnels..."
            ) : isRegistering ? (
              <>
                <Key className="w-4 h-4" /> Register Responder Key
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4" /> Authorize Secure Access
              </>
            )}
          </button>

          <div className="text-center mt-4">
            <button
              type="button"
              onClick={() => { setIsRegistering(!isRegistering); setError(""); setSuccess(""); }}
              className="text-xs text-slate-400 hover:text-white transition"
            >
              {isRegistering ? "Already have an emergency key? Sign In" : "Need a secure responder ID? Register Now"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
