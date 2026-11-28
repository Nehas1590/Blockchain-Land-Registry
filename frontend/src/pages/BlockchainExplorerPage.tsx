import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { blockchainApi } from "../services/api";
import { BlockchainTransaction } from "../types";
import {
  Cpu,
  Layers,
  ArrowRightLeft,
  Building2,
  CheckCircle,
  ExternalLink,
  X,
  FileCode,
  ShieldCheck,
} from "lucide-react";

export const BlockchainExplorerPage: React.FC = () => {
  const [status, setStatus] = useState<any>(null);
  const [transactions, setTransactions] = useState<BlockchainTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState<BlockchainTransaction | null>(null);

  useEffect(() => {
    Promise.all([blockchainApi.getStatus(), blockchainApi.getTransactions()])
      .then(([statusRes, txRes]) => {
        setStatus(statusRes.data);
        setTransactions(txRes.data.transactions || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      {/* Network Header */}
      <div className="civic-card p-6 bg-slate-900 text-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Project Blockchain Explorer</h1>
              <div className="text-xs text-indigo-400 font-mono mt-0.5">
                Network: LOCAL DEVELOPMENT NETWORK • Chain ID: {status?.chainId || 31337}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-400">Hardhat Node Active</span>
          </div>
        </div>

        {/* Network Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 text-xs">
          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Current Block Height</span>
            <span className="text-base font-bold text-white font-mono">#{status?.latestBlockNumber || 1002}</span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Contract Address</span>
            <span className="text-xs font-mono text-sky-400 truncate block">
              {status?.contractAddress || "0x5FbDB2315678afecb367f032d93F642f64180aa3"}
            </span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Registrar Signer</span>
            <span className="text-xs font-mono text-emerald-400 truncate block">
              {status?.registrarWalletAddress || "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266"}
            </span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">EVM Compatibility</span>
            <span className="text-xs font-semibold text-white">Ethereum Paris (Solidity 0.8.28)</span>
          </div>
        </div>
      </div>

      {/* Transactions Feed */}
      <div className="civic-card overflow-hidden">
        <div className="civic-card-header">
          <h2 className="text-sm font-bold text-slate-900">Recent Blockchain Transactions & Event Logs</h2>
          <span className="text-xs text-slate-400 font-medium">{transactions.length} transactions indexed</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading blockchain blocks...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Tx Hash</th>
                  <th className="px-6 py-3 font-semibold">Event</th>
                  <th className="px-6 py-3 font-semibold">Block</th>
                  <th className="px-6 py-3 font-semibold">Property</th>
                  <th className="px-6 py-3 font-semibold">Sender</th>
                  <th className="px-6 py-3 font-semibold">Age</th>
                  <th className="px-6 py-3 font-semibold text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3.5 font-mono text-sky-700 font-semibold truncate max-w-[170px]">
                      {tx.txHash}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          tx.eventType === "LandRegistered"
                            ? "bg-sky-50 text-sky-800 border border-sky-200"
                            : tx.eventType === "OwnershipTransferred"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-amber-50 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {tx.eventType}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-slate-600">#{tx.blockNumber}</td>
                    <td className="px-6 py-3.5 font-semibold text-slate-900">
                      {tx.property ? tx.property.propertyTitle : tx.propertyId || "System"}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-slate-500 truncate max-w-[140px]">
                      {tx.senderAddress}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">{new Date(tx.timestamp).toLocaleTimeString()}</td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedTx(tx)}
                        className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px]"
                      >
                        View Proof
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Details Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <FileCode className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-sm">Transaction Event Receipt</h3>
              </div>
              <button onClick={() => setSelectedTx(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div>
                <span className="text-slate-400 font-medium block">Transaction Hash</span>
                <div className="font-mono text-[11px] text-sky-800 break-all bg-slate-50 p-2 rounded border border-slate-200 mt-0.5">
                  {selectedTx.txHash}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 font-medium block">Event Name</span>
                  <span className="font-bold text-slate-800">{selectedTx.eventType}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Block Number</span>
                  <span className="font-mono font-bold text-slate-800">#{selectedTx.blockNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Confirmation Status</span>
                  <span className="font-bold text-emerald-700">CONFIRMED (Local Network)</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Gas Used</span>
                  <span className="font-mono text-slate-700">{selectedTx.gasUsed || "148,200"} units</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-medium block">Sender / Authorizing Registrar</span>
                <div className="font-mono text-[11px] text-slate-700 truncate bg-slate-50 p-1.5 rounded border border-slate-200 mt-0.5">
                  {selectedTx.senderAddress}
                </div>
              </div>

              {selectedTx.details && (
                <div>
                  <span className="text-slate-400 font-medium block">Event Payload Details</span>
                  <pre className="font-mono text-[10px] text-slate-800 bg-slate-900 text-slate-200 p-3 rounded-lg overflow-x-auto mt-0.5">
                    {JSON.stringify(JSON.parse(selectedTx.details), null, 2)}
                  </pre>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedTx(null)}
                  className="px-4 py-2 bg-sky-600 text-white rounded-lg font-semibold text-xs hover:bg-sky-700"
                >
                  Close Receipt
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
