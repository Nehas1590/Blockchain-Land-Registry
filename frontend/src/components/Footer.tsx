import React from "react";
import { ShieldCheck, Heart, ExternalLink } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-sm border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-base">
              <div className="w-7 h-7 rounded-lg bg-sky-600 flex items-center justify-center text-white">
                <ShieldCheck className="w-4 h-4" />
              </div>
              Blockchain Land Registry & Fraud Detection
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-md">
              A comprehensive major engineering project integrating Ethereum Solidity Smart Contracts,
              decentralized IPFS document storage, deterministic SHA-256 deed hashing, and real-time
              multi-sale fraud detection algorithms.
            </p>
            <div className="pt-1">
              <span className="inline-block px-2.5 py-1 rounded bg-slate-800 text-amber-400 text-[11px] font-medium border border-slate-700">
                Academic Demonstration Prototype • Karnataka Jurisdiction Scope
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">System Stack</h4>
            <ul className="space-y-1.5 text-xs">
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
                <span>Solidity Smart Contracts (Hardhat)</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>IPFS Content Addressing & Pinning</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                <span>Node.js / Express / Prisma ORM</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                <span>React 18 / TypeScript / Tailwind CSS</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Governance & Verification</h4>
            <ul className="space-y-1.5 text-xs">
              <li>
                <a href="/search" className="hover:text-white transition-colors">Public Parcel Search</a>
              </li>
              <li>
                <a href="/verify" className="hover:text-white transition-colors">Cryptographic Verification</a>
              </li>
              <li>
                <a href="/fraud-dashboard" className="hover:text-white transition-colors">Fraud Detection Scenarios</a>
              </li>
              <li>
                <a href="/blockchain-explorer" className="hover:text-white transition-colors">Local Blockchain Explorer</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 Academic Engineering Capstone Project. All rights reserved.</p>
          <p className="text-[11px] text-slate-400">
            DISCLAIMER: Records are maintained for technical simulation and evaluation purposes.
          </p>
        </div>
      </div>
    </footer>
  );
};
