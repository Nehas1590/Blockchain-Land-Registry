import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Search,
  Cpu,
  Layers,
  ArrowRight,
  FileCheck2,
  Lock,
  Database,
  Scale,
  Sparkles,
  CheckCircle2,
  Building2,
  Landmark,
  UserCheck,
  FileText,
  LogIn,
  UserPlus,
} from "lucide-react";
import { adminApi } from "../services/api";

export const LandingPage: React.FC = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    adminApi
      .getDashboardStats()
      .then((res) => setStats(res.data.stats))
      .catch((e) => console.warn("Could not fetch landing stats", e));
  }, []);

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/80 via-white to-slate-50 pt-16 pb-24 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100/90 border border-sky-300 text-sky-900 text-xs font-bold tracking-wide shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
              SECURE DECENTRALIZED LAND TITLING SYSTEM
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Blockchain-Based Secure Land Registration &{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-indigo-600 to-sky-700">
                Ownership Transfer System Using IPFS
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl mx-auto">
              A transparent, decentralized title registry designed to eliminate duplicate title fraud, 
              prevent unauthorized double sales, verify immutable deed hashes on IPFS, 
              and maintain an auditable Bhoomi Ledger demo aligned with revenue land records.
            </p>

            {/* Main Action Buttons */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/login"
                className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-lg shadow-sky-600/25 flex items-center gap-2 transition-all"
              >
                <LogIn className="w-4 h-4" />
                Sign In to Portal
              </Link>
              <Link
                to="/register"
                className="px-6 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm shadow-sm flex items-center gap-2 transition-all"
              >
                <UserPlus className="w-4 h-4 text-sky-600" />
                Register New Account
              </Link>
              <Link
                to="/search"
                className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm shadow-md flex items-center gap-2 transition-all"
              >
                <Search className="w-4 h-4 text-sky-400" />
                Search Land Registry
              </Link>
              <Link
                to="/verify"
                className="px-6 py-3 rounded-xl bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 text-emerald-800 font-semibold text-sm shadow-sm flex items-center gap-2 transition-all"
              >
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                Public Verification
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live System Metrics Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="civic-card p-5 text-center bg-white shadow-md border-slate-200">
            <div className="text-3xl font-extrabold text-sky-700">
              {stats?.properties?.total ?? 10}
            </div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
              Registered Land Parcels
            </div>
          </div>
          <div className="civic-card p-5 text-center bg-white shadow-md border-slate-200">
            <div className="text-3xl font-extrabold text-emerald-600">
              {stats?.transfers?.completed ?? 3}
            </div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
              Settled On-Chain Transfers
            </div>
          </div>
          <div className="civic-card p-5 text-center bg-white shadow-md border-slate-200">
            <div className="text-3xl font-extrabold text-indigo-600">
              {stats?.users?.total ?? 22}
            </div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
              Verified Role Accounts
            </div>
          </div>
          <div className="civic-card p-5 text-center bg-white shadow-md border-slate-200">
            <div className="text-3xl font-extrabold text-rose-600">
              {stats?.fraud?.totalAlerts ?? 4}
            </div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">
              Fraud Alerts Detected
            </div>
          </div>
        </div>
      </section>

      {/* Four Distinct User Roles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Four Role-Governed Access Modules
          </h2>
          <p className="text-sm text-slate-500">
            Strict separation of responsibilities enforces governance, transparency, and integrity at each lifecycle step.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="civic-card p-6 space-y-3 bg-white hover:border-sky-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center font-bold">
              🌾
            </div>
            <h3 className="font-bold text-slate-900 text-base">1. Landowner</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Submit Form 16 registration deeds, track verification status, list land for sale with asking price, 
              receive competing buyer purchase offers, and select exactly one buyer.
            </p>
          </div>

          <div className="civic-card p-6 space-y-3 bg-white hover:border-emerald-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              🤝
            </div>
            <h3 className="font-bold text-slate-900 text-base">2. Buyer</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Browse approved properties listed for sale, inspect location and survey records, submit customized purchase offers with proposed consideration, and track offer outcomes.
            </p>
          </div>

          <div className="civic-card p-6 space-y-3 bg-white hover:border-indigo-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              🏛️
            </div>
            <h3 className="font-bold text-slate-900 text-base">3. Registrar</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Inspect application deeds, check for duplicate survey numbers and encumbrances, approve or decline applications, commit to Bhoomi Ledger, and execute on-chain transfers.
            </p>
          </div>

          <div className="civic-card p-6 space-y-3 bg-white hover:border-purple-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              👑
            </div>
            <h3 className="font-bold text-slate-900 text-base">4. Administrator</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              System-wide supervision, user account management, fraud alert reviews, audit trail verification, and decentralized smart contract monitoring.
            </p>
          </div>
        </div>
      </section>

      {/* End-to-End Workflow Architecture */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            End-to-End System Workflow
          </h2>
          <p className="text-sm text-slate-500">
            From initial deed submission to Bhoomi ledger recording, buyer bidding, single buyer selection, and final on-chain transfer.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="civic-card p-6 space-y-3 bg-white border-l-4 border-l-sky-500">
            <div className="text-xs font-bold text-sky-600 uppercase tracking-wider">Phase I</div>
            <h3 className="font-bold text-sm text-slate-900">Deed Submission & Survey Checks</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Landowner submits survey number, taluk, village, boundaries, and uploads original deed document. 
              The system calculates SHA-256 deed hash and stores content on IPFS.
            </p>
          </div>

          <div className="civic-card p-6 space-y-3 bg-white border-l-4 border-l-indigo-500">
            <div className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Phase II</div>
            <h3 className="font-bold text-sm text-slate-900">Registrar Review & Bhoomi Ledger</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Registrar verifies cadastral survey records against Bhoomi simulation, confirms document integrity, 
              issues blockchain transaction ID, and adds the verified property to the Bhoomi Ledger.
            </p>
          </div>

          <div className="civic-card p-6 space-y-3 bg-white border-l-4 border-l-emerald-500">
            <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Phase III</div>
            <h3 className="font-bold text-sm text-slate-900">Buyer Selection & Ownership Transfer</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Competing buyers submit purchase offers. Landowner selects exactly ONE buyer (remaining offers automatically decline). 
              Registrar signs on-chain to commit new ownership to the Ethereum ledger.
            </p>
          </div>
        </div>
      </section>

      {/* Simulated Bhoomi Notice */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 bg-slate-900 text-white rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-amber-400" />
              Academic Demonstration Scope Notice
            </div>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              This academic prototype simulates official State Bhoomi land records and Ethereum smart contract transactions. 
              All survey verifications and IPFS cryptographic hashes operate within a secure educational demonstration environment.
            </p>
          </div>
          <Link
            to="/bhoomi-ledger"
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 whitespace-nowrap transition-colors"
          >
            Explore Bhoomi Ledger →
          </Link>
        </div>
      </section>
    </div>
  );
};
