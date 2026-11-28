import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../services/api";
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  Eye,
  EyeOff,
  Check,
  Users,
  Building2,
  Landmark,
  X,
  Info,
  Compass,
} from "lucide-react";

type Account = {
  id: string;
  fullName: string;
  email: string;
  role: string;
};

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Form State
  const [email, setEmail] = useState("rajeshwar.rao@example.com");
  const [password, setPassword] = useState("Password123!");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Quick Role Selector active tab
  const [selectedRole, setSelectedRole] = useState<"LANDOWNER" | "BUYER" | "REGISTRAR" | "ADMIN">("LANDOWNER");

  // Accounts state (10 Landowners & 10 Buyers preserved from database)
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(false);
  const [showAccountDrawer, setShowAccountDrawer] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"LANDOWNER" | "BUYER" | "OFFICIAL">("LANDOWNER");
  const [forgotModalOpen, setForgotModalOpen] = useState(false);

  // Fetch accounts on mount
  useEffect(() => {
    setAccountsLoading(true);
    authApi
      .getDemoAccounts()
      .then((res) => {
        setAccounts(res.data.accounts || []);
      })
      .catch((err) => {
        console.warn("Could not load accounts list", err);
      })
      .finally(() => setAccountsLoading(false));
  }, []);

  // Standard demo credentials mapping for 1-click role selection
  const roleDefaultMap: Record<string, { email: string; label: string; icon: string }> = {
    LANDOWNER: {
      email: "rajeshwar.rao@example.com",
      label: "Landowner",
      icon: "🌾",
    },
    BUYER: {
      email: "arjun.v@example.com",
      label: "Buyer",
      icon: "🤝",
    },
    REGISTRAR: {
      email: "registrar.blr@landregistry.gov.in",
      label: "Registrar",
      icon: "🏛️",
    },
    ADMIN: {
      email: "admin@landregistry.gov.in",
      label: "Admin",
      icon: "👑",
    },
  };

  const handleRoleSelect = (roleKey: "LANDOWNER" | "BUYER" | "REGISTRAR" | "ADMIN") => {
    setSelectedRole(roleKey);
    const target = roleDefaultMap[roleKey];
    if (target) {
      setEmail(target.email);
      setPassword("Password123!");
      setError(null);
    }
  };

  const handleSelectAccountFromDrawer = (acc: Account) => {
    setEmail(acc.email);
    setPassword("Password123!");
    setSelectedRole(acc.role as any);
    setError(null);
    setShowAccountDrawer(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email.trim().toLowerCase(), password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid credentials. Please verify your email and password.");
    } finally {
      setLoading(false);
    }
  };

  const landowners = accounts.filter((a) => a.role === "LANDOWNER");
  const buyers = accounts.filter((a) => a.role === "BUYER");
  const officials = accounts.filter((a) => a.role === "REGISTRAR" || a.role === "ADMIN");

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col lg:flex-row bg-[#F7F5F0] text-slate-800">
      {/* ========================================================================= */}
      {/* LEFT COLUMN: Modern Real-Estate Photography & Project Branding            */}
      {/* ========================================================================= */}
      <div className="relative w-full lg:w-7/12 min-h-[380px] lg:min-h-auto flex flex-col justify-between p-8 sm:p-12 lg:p-16 overflow-hidden bg-[#0F2942]">
        {/* High-Resolution Aerial Land Photography Background */}
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 scale-105"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80')`,
          }}
        />

        {/* Sophisticated Gradient Veil (Deep Navy + Muted Sage Green) */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#0B1E32]/95 via-[#0F2942]/85 to-[#2D5A4C]/80 backdrop-blur-[1.5px]" />

        {/* Subtle Cadastral Pattern Overlay */}
        <div
          className="absolute inset-0 opacity-[0.12] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
          }}
        />

        {/* Top Floating Badge */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center shadow-md">
            <Landmark className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <span className="text-white font-extrabold text-base tracking-tight">LandRegistry</span>
            <span className="text-amber-300 font-bold ml-1">Platform</span>
          </div>
        </div>

        {/* Center: Prominent Project Title & Single Clean Tagline */}
        <div className="relative z-10 my-auto py-10 max-w-xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-amber-200 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Decentralized Cadastre & Title Infrastructure
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
            Blockchain-Based Secure Land Record Management Using IPFS
          </h1>

          <p className="text-base sm:text-lg text-emerald-100/90 font-medium tracking-wide pt-1">
            Secure Land. Trusted Ownership. Transparent Records.
          </p>

          {/* Clean Real-Estate Technology Feature Pill */}
          <div className="pt-4 flex flex-wrap items-center gap-2 text-xs text-white/90">
            <span className="px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-1.5 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Cryptographic Deeds
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-1.5 font-medium">
              <Building2 className="w-3.5 h-3.5 text-amber-300" />
              Smart Contract Escrow
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/15 flex items-center gap-1.5 font-medium">
              <Compass className="w-3.5 h-3.5 text-sky-300" />
              IPFS Content Addressing
            </span>
          </div>
        </div>

        {/* Bottom Status Pill */}
        <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/10 text-xs text-slate-300">
          <span>Karnataka State Revenue Cadastre Scope</span>
          <span className="hidden sm:inline font-mono text-[11px] text-amber-200/80">
            256-Bit SHA Hashing • Immutable Consensus
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* RIGHT COLUMN: Premium, Clean Sign-In Form                                 */}
      {/* ========================================================================= */}
      <div className="w-full lg:w-5/12 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-[#F7F5F0]">
        <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 shadow-lg shadow-stone-300/40 border border-[#E5E3DC] space-y-6">
          {/* Sign In Header */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2D5A4C] bg-[#2D5A4C]/10 px-2.5 py-0.5 rounded-full">
                Portal Access
              </span>
              <span className="text-xs text-stone-400 font-mono">v2.4 Live</span>
            </div>
            <h2 className="text-2xl font-bold text-[#0F2942] tracking-tight pt-1">
              Sign In
            </h2>
            <p className="text-xs text-stone-500">
              Select your role or enter credentials to access your land registry dashboard.
            </p>
          </div>

          {/* Role Segmented Selector (Landowner, Buyer, Registrar, Admin) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-stone-600 font-medium">
              <span>Select Role</span>
              <button
                type="button"
                onClick={() => setShowAccountDrawer(true)}
                className="text-[11px] text-[#2D5A4C] hover:text-[#1B3A5A] hover:underline font-semibold"
              >
                Browse all accounts ({accounts.length}) &rarr;
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1 p-1 bg-[#EFEFEA] rounded-xl border border-[#E2E2D8]">
              {(["LANDOWNER", "BUYER", "REGISTRAR", "ADMIN"] as const).map((rKey) => {
                const target = roleDefaultMap[rKey];
                const active = selectedRole === rKey;
                return (
                  <button
                    key={rKey}
                    type="button"
                    onClick={() => handleRoleSelect(rKey)}
                    className={`py-2 px-1 rounded-lg text-xs transition-all flex flex-col items-center gap-0.5 ${
                      active
                        ? "bg-[#0F2942] text-white font-bold shadow-sm"
                        : "text-stone-600 hover:text-stone-900 hover:bg-white/60"
                    }`}
                  >
                    <span className="text-xs">{target.icon}</span>
                    <span className="text-[10px] tracking-tight">{target.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-stone-700">
                Email Address / Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-3 py-2.5 text-xs rounded-xl border border-[#D5D3CA] focus:outline-none focus:ring-2 focus:ring-[#2D5A4C]/20 focus:border-[#2D5A4C] transition-all text-slate-800 bg-[#FCFBF9] hover:bg-white font-medium"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-stone-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotModalOpen(true)}
                  className="text-[11px] text-[#2D5A4C] hover:underline font-medium"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 text-xs rounded-xl border border-[#D5D3CA] focus:outline-none focus:ring-2 focus:ring-[#2D5A4C]/20 focus:border-[#2D5A4C] transition-all text-slate-800 bg-[#FCFBF9] hover:bg-white font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-600 p-0.5"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between pt-0.5">
              <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-stone-300 text-[#2D5A4C] focus:ring-[#2D5A4C]"
                />
                <span>Remember this device</span>
              </label>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl bg-[#0F2942] hover:bg-[#183857] text-white font-semibold text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 group"
            >
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-300 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Registration Link */}
          <div className="text-center text-xs text-stone-500 pt-3 border-t border-[#EAE8E0]">
            <span>Don't have an account yet? </span>
            <Link to="/register" className="font-semibold text-[#2D5A4C] hover:underline">
              Register New Citizen Account &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: All 10 Landowners & 10 Buyers Account Explorer                     */}
      {/* ========================================================================= */}
      {showAccountDrawer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-stone-200 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#2D5A4C]" />
                <h3 className="text-sm font-bold text-[#0F2942]">Select Registered Account</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAccountDrawer(false)}
                className="text-stone-400 hover:text-stone-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#EFEFEA] rounded-xl text-xs font-semibold">
              <button
                type="button"
                onClick={() => setDrawerTab("LANDOWNER")}
                className={`py-1.5 rounded-lg transition-all ${
                  drawerTab === "LANDOWNER" ? "bg-white text-[#0F2942] font-bold shadow-sm" : "text-stone-600"
                }`}
              >
                🌾 Landowners ({landowners.length})
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab("BUYER")}
                className={`py-1.5 rounded-lg transition-all ${
                  drawerTab === "BUYER" ? "bg-white text-[#0F2942] font-bold shadow-sm" : "text-stone-600"
                }`}
              >
                🤝 Buyers ({buyers.length})
              </button>
              <button
                type="button"
                onClick={() => setDrawerTab("OFFICIAL")}
                className={`py-1.5 rounded-lg transition-all ${
                  drawerTab === "OFFICIAL" ? "bg-white text-[#0F2942] font-bold shadow-sm" : "text-stone-600"
                }`}
              >
                🏛️ Officials ({officials.length})
              </button>
            </div>

            {/* Account List */}
            {accountsLoading ? (
              <div className="p-6 text-center text-xs text-stone-400">Loading accounts...</div>
            ) : (
              <div className="max-h-60 overflow-y-auto divide-y divide-stone-100 rounded-xl border border-stone-200 text-xs">
                {drawerTab === "LANDOWNER" &&
                  landowners.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleSelectAccountFromDrawer(acc)}
                      className="w-full p-2.5 text-left flex items-center justify-between hover:bg-[#F7F5F0] transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-stone-800">{acc.fullName}</div>
                        <div className="text-[11px] text-stone-500 font-mono">{acc.email}</div>
                      </div>
                      <span className="text-[10px] text-[#2D5A4C] font-semibold">Select &rarr;</span>
                    </button>
                  ))}

                {drawerTab === "BUYER" &&
                  buyers.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleSelectAccountFromDrawer(acc)}
                      className="w-full p-2.5 text-left flex items-center justify-between hover:bg-[#F7F5F0] transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-stone-800">{acc.fullName}</div>
                        <div className="text-[11px] text-stone-500 font-mono">{acc.email}</div>
                      </div>
                      <span className="text-[10px] text-[#2D5A4C] font-semibold">Select &rarr;</span>
                    </button>
                  ))}

                {drawerTab === "OFFICIAL" &&
                  officials.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => handleSelectAccountFromDrawer(acc)}
                      className="w-full p-2.5 text-left flex items-center justify-between hover:bg-[#F7F5F0] transition-colors"
                    >
                      <div>
                        <div className="font-semibold text-stone-800">
                          {acc.role === "REGISTRAR" ? "🏛️ Registrar: " : "👑 Admin: "}
                          {acc.fullName}
                        </div>
                        <div className="text-[11px] text-stone-500 font-mono">{acc.email}</div>
                      </div>
                      <span className="text-[10px] text-[#2D5A4C] font-semibold">Select &rarr;</span>
                    </button>
                  ))}
              </div>
            )}

            <div className="text-right pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setShowAccountDrawer(false)}
                className="px-4 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Credentials Reference Reminder                                    */}
      {/* ========================================================================= */}
      {forgotModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-stone-200 space-y-4 text-center">
            <div className="w-10 h-10 rounded-full bg-[#2D5A4C]/10 text-[#2D5A4C] flex items-center justify-center mx-auto border border-[#2D5A4C]/20">
              <Info className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#0F2942]">Demo Test Credentials</h3>
              <p className="text-xs text-stone-500">
                All pre-seeded demo accounts share the following password:
              </p>
            </div>
            <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200 font-mono text-xs font-bold text-stone-800 select-all">
              Password123!
            </div>
            <button
              type="button"
              onClick={() => {
                setPassword("Password123!");
                setForgotModalOpen(false);
              }}
              className="w-full py-2 rounded-xl bg-[#0F2942] hover:bg-[#183857] text-white font-semibold text-xs"
            >
              Fill Password & Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
