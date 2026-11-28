import React from "react";
import { useAuth } from "../context/AuthContext";
import { User, ShieldCheck, Cpu, HardDrive, Key, CheckCircle, ExternalLink } from "lucide-react";

export const ProfileSettingsPage: React.FC = () => {
  const { user, loginAsDemoUser } = useAuth();

  if (!user) {
    return <div className="p-8 text-center text-slate-500">Please log in to view settings.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="civic-card p-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <User className="w-5 h-5 text-sky-600" />
            User Profile & System Architecture Settings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your account credentials, wallet cryptographic bindings, and local node connections.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Profile Card */}
        <div className="civic-card p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
            Identity Profile
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 font-medium block">Full Legal Name</span>
              <span className="font-bold text-slate-800 text-sm">{user.fullName}</span>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Email Address</span>
              <span className="font-semibold text-slate-800">{user.email}</span>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">System Governance Role</span>
              <span className="inline-block mt-0.5 px-2.5 py-1 rounded bg-sky-100 text-sky-800 font-bold text-xs">
                {user.role}
              </span>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Jurisdiction Scope</span>
              <span className="font-semibold text-slate-800">{user.jurisdiction || "Karnataka State"}</span>
            </div>
          </div>
        </div>

        {/* Cryptographic Wallet Binding */}
        <div className="civic-card p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <Key className="w-4 h-4 text-emerald-600" />
            Ethereum Wallet Binding
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 font-medium block">Assigned Public Wallet Address</span>
              <div className="font-mono text-[11px] text-slate-900 break-all bg-slate-50 p-2 rounded border border-slate-200 mt-0.5">
                {user.walletAddress || "0x0000000000000000000000000000000000000000"}
              </div>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Key Purpose</span>
              <p className="text-slate-600 mt-0.5 leading-relaxed">
                This wallet signature represents your digital identity in smart contract event transactions,
                validating land ownership and authorization during property transfers.
              </p>
            </div>
          </div>
        </div>

        {/* Technical Architecture Overview */}
        <div className="civic-card p-6 space-y-4 md:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-indigo-600" />
            Local Evaluation Environment Configuration
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-700 block">Blockchain Network</span>
              <div className="text-indigo-700 font-semibold mt-1">Local Hardhat Node #31337</div>
              <div className="text-[10px] text-slate-400 mt-0.5">RPC: http://127.0.0.1:8545</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-700 block">IPFS Document Storage</span>
              <div className="text-emerald-700 font-semibold mt-1">Deterministic Local Adapter</div>
              <div className="text-[10px] text-slate-400 mt-0.5">SHA-256 base58 CID generator</div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-700 block">Database & Indexing</span>
              <div className="text-sky-700 font-semibold mt-1">Prisma ORM (PostgreSQL Schema)</div>
              <div className="text-[10px] text-slate-400 mt-0.5">Relational transaction records</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
