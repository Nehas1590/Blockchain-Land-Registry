import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { blockchainApi } from "../services/api";
import { BlockchainTransaction, UserRole } from "../types";
import { ScrollText, Cpu, ArrowRightLeft, Building2, ExternalLink, Filter, Coins, ShieldCheck } from "lucide-react";

export const TransactionHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<BlockchainTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [eventTypeFilter, setEventTypeFilter] = useState("");

  const fetchTxs = () => {
    setLoading(true);
    blockchainApi
      .getTransactions(eventTypeFilter ? { eventType: eventTypeFilter } : undefined)
      .then((res) => {
        setTransactions(res.data.transactions || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTxs();
  }, [eventTypeFilter]);

  const isLandowner = user?.role === UserRole.LANDOWNER;
  const isBuyer = user?.role === UserRole.BUYER;
  const isRegistrar = user?.role === UserRole.REGISTRAR;
  const isAdmin = user?.role === UserRole.ADMIN;

  const pageTitle = isLandowner
    ? "My Landowner Transaction History"
    : isBuyer
    ? "My Purchase Transaction History"
    : isRegistrar
    ? "Official Registrar Transaction Audit Trail"
    : "System-Wide Blockchain Ledger Monitor";

  const pageSubtitle = isLandowner
    ? "Immutable blockchain-verified audit records for your registered land parcels, transfers, and wallet events."
    : isBuyer
    ? "Immutable blockchain-verified audit records for your land purchase applications and title deed transfers."
    : isRegistrar
    ? "State-wide verified land registrations, deed mutations, and flagged survey events under your jurisdiction."
    : "Complete chronological audit ledger recording all verified registrations, ownership transfers, and dispute events on Ethereum.";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="civic-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span
              className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                isAdmin
                  ? "bg-purple-100 text-purple-800"
                  : isRegistrar
                  ? "bg-indigo-100 text-indigo-800"
                  : isLandowner
                  ? "bg-sky-100 text-sky-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {user?.role} Scope
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-indigo-600" />
            {pageTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">{pageSubtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {(isLandowner || isBuyer) && (
            <Link
              to="/wallet"
              className="px-3.5 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-semibold text-xs flex items-center gap-1.5 shadow-sm transition"
            >
              <Coins className="w-4 h-4 text-amber-600" />
              LandCoin Payments
            </Link>
          )}
          {(isRegistrar || isAdmin) && (
            <Link
              to="/blockchain-explorer"
              className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-sky-600/30 shrink-0"
            >
              <Cpu className="w-4 h-4" /> Blockchain Explorer
            </Link>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="civic-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-700">Filter Event:</span>
          <select
            value={eventTypeFilter}
            onChange={(e) => setEventTypeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-sky-500"
          >
            <option value="">All Permitted Blockchain Events</option>
            <option value="LandRegistered">LandRegistered (Initial Titling)</option>
            <option value="OwnershipTransferred">OwnershipTransferred</option>
            {(isRegistrar || isAdmin) && (
              <option value="RegistrationFlagged">RegistrationFlagged</option>
            )}
          </select>
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-slate-800">{transactions.length}</span> transactions
        </div>
      </div>

      {/* Transactions Table */}
      <div className="civic-card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading blockchain transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Cpu className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700">No Transactions Found</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {isBuyer
                ? "You have not completed any property purchase transfers yet. When an accepted offer is approved by the Registrar, the blockchain deed will appear here."
                : isLandowner
                ? "No blockchain transactions associated with your properties or wallet found yet."
                : "No blockchain transactions match the selected event filter."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Transaction Hash</th>
                  <th className="px-6 py-3 font-semibold">Event Type</th>
                  <th className="px-6 py-3 font-semibold">Block #</th>
                  <th className="px-6 py-3 font-semibold">Associated Property</th>
                  <th className="px-6 py-3 font-semibold">Sender Wallet</th>
                  <th className="px-6 py-3 font-semibold">Date & Time</th>
                  <th className="px-6 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3.5 font-mono text-sky-700 font-semibold truncate max-w-[160px]" title={tx.txHash}>
                      {tx.txHash.slice(0, 16)}...
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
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
                    <td className="px-6 py-3.5 font-mono text-slate-700">{tx.blockNumber}</td>
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-900">{tx.property?.propertyTitle || "Parcel"}</div>
                      <div className="text-[10px] font-mono text-slate-400">{tx.property?.jurisdictionKey}</div>
                    </td>
                    <td className="px-6 py-3.5 font-mono text-slate-600 truncate max-w-[140px]" title={tx.senderAddress}>
                      {tx.senderAddress.slice(0, 10)}...{tx.senderAddress.slice(-4)}
                    </td>
                    <td className="px-6 py-3.5 text-slate-500 whitespace-nowrap">
                      {new Date(tx.timestamp).toLocaleDateString()} {new Date(tx.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="px-6 py-3.5 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" /> Confirmed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
