import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { propertyApi } from "../services/api";
import { Property } from "../types";
import { StatusBadge } from "../components/StatusBadge";
import {
  Landmark,
  ShieldCheck,
  Search,
  ExternalLink,
  FileText,
  Cpu,
  Layers,
  CheckCircle2,
  Copy,
  Check,
  Filter,
  Eye,
  Building2,
  Calendar,
  MapPin,
  FileCheck2,
} from "lucide-react";

export const BhoomiLedgerPage: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const fetchLedger = () => {
    setLoading(true);
    // In our system, GET /properties returns ONLY properties in the active ledger (Registrar-approved)
    propertyApi
      .getAll()
      .then((res) => {
        setProperties(res.data.properties || []);
      })
      .catch((err) => console.error("Failed to load Bhoomi Ledger records:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Distinct districts for filtering
  const districts = ["ALL", ...Array.from(new Set(properties.map((p) => p.district).filter(Boolean)))];

  // Filtered properties
  const filteredProperties = properties.filter((p) => {
    // District filter
    if (districtFilter !== "ALL" && p.district !== districtFilter) {
      return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.propertyTitle.toLowerCase().includes(q);
      const matchId = p.id.toLowerCase().includes(q);
      const matchApp = p.applicationRef?.toLowerCase().includes(q) || false;
      const matchOwner = p.registeredOwner?.fullName?.toLowerCase().includes(q) || false;
      const matchSurvey = String(p.surveyNumber).includes(q);
      const matchVillage = p.village?.toLowerCase().includes(q) || false;
      const matchDistrict = p.district?.toLowerCase().includes(q) || false;
      const matchTaluk = p.taluk?.toLowerCase().includes(q) || false;
      const matchTx = p.blockchainTxHash?.toLowerCase().includes(q) || false;
      const matchCid = p.latestIpfsCID?.toLowerCase().includes(q) || false;

      return (
        matchTitle ||
        matchId ||
        matchApp ||
        matchOwner ||
        matchSurvey ||
        matchVillage ||
        matchDistrict ||
        matchTaluk ||
        matchTx ||
        matchCid
      );
    }

    return true;
  });

  const totalArea = properties.reduce((acc, p) => acc + (p.area || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-indigo-950 text-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider">
              <Landmark className="w-4 h-4" />
              Official State Revenue Land Titling Record Store
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Bhoomi Digital Land Ledger (Demo)
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Official academic demonstration of the Karnataka Bhoomi Land Records integration.
              Only Registrar-approved and authenticated properties enter this permanent digital ledger.
              Every record links an immutable Ethereum transaction with a cryptographic IPFS Title Deed hash.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Registrar Verified Records Only
            </span>
          </div>
        </div>
      </div>

      {/* Metric Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="civic-card p-5">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Approved Properties</span>
            <Building2 className="w-4 h-4 text-sky-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{properties.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Stored in Bhoomi demo registry</div>
        </div>

        <div className="civic-card p-5">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Total Land Area</span>
            <Layers className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold text-indigo-600">{totalArea.toFixed(2)} Acres</div>
          <div className="text-[11px] text-slate-500 mt-1">Across Karnataka revenue taluks</div>
        </div>

        <div className="civic-card p-5">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Blockchain Transactions</span>
            <Cpu className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-600">
            {properties.filter((p) => p.blockchainTxHash).length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Simulated on Hardhat Ethereum</div>
        </div>

        <div className="civic-card p-5">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Verified IPFS Deeds</span>
            <FileText className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-600">
            {properties.filter((p) => p.latestIpfsCID).length}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">Cryptographic SHA-256 sealed</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="civic-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by survey number, title, village, owner, ID..."
              className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 bg-white"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d === "ALL" ? "All Districts" : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-400 font-medium">
          Showing <span className="font-bold text-slate-800">{filteredProperties.length}</span> of{" "}
          <span className="font-bold text-slate-800">{properties.length}</span> verified ledger parcels
        </div>
      </div>

      {/* Main Bhoomi Ledger Table */}
      <div className="civic-card overflow-hidden">
        <div className="civic-card-header bg-slate-900 text-white">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold text-white">Bhoomi Ledger Permanent Records</h2>
          </div>
          <span className="text-xs text-slate-300 font-mono">Status: ACTIVE_AND_AUTHENTICATED</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading Bhoomi Ledger records...</div>
        ) : filteredProperties.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Landmark className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700">No Ledger Records Match Your Search</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Only properties approved by the Registrar appear in this ledger. Try adjusting your search query.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 border-b border-slate-200 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3.5">Property & App ID</th>
                  <th className="px-5 py-3.5">Owner Details</th>
                  <th className="px-5 py-3.5">Survey & Location</th>
                  <th className="px-5 py-3.5">Area & Type</th>
                  <th className="px-5 py-3.5">IPFS Document CID</th>
                  <th className="px-5 py-3.5">Blockchain Tx</th>
                  <th className="px-5 py-3.5">Ledger Status</th>
                  <th className="px-5 py-3.5 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-normal">
                {filteredProperties.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">{p.propertyTitle}</div>
                      <div className="font-mono text-[10px] text-sky-700 font-semibold">{p.id}</div>
                      {p.applicationRef && (
                        <div className="text-[10px] text-slate-400 font-mono">App: {p.applicationRef}</div>
                      )}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-800">{p.registeredOwner?.fullName || "Owner"}</div>
                      <div className="text-[10px] font-mono text-slate-400 truncate max-w-[150px]">
                        ID: {p.registeredOwnerId}
                      </div>
                      {p.registeredOwner?.email && (
                        <div className="text-[10px] text-slate-400">{p.registeredOwner.email}</div>
                      )}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-800">
                        Survey {p.surveyNumber}/{p.subdivisionNumber || "00"}
                      </div>
                      <div className="text-[10px] text-slate-600">
                        {p.village}, {p.taluk}
                      </div>
                      <div className="text-[10px] text-slate-400">{p.district}, {p.state}</div>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-900">
                        {p.area} {p.areaUnit}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        {p.propertyType}
                      </div>
                      {p.askingPrice ? (
                        <span className="text-[10px] font-bold text-emerald-700 block mt-0.5">
                          ₹{p.askingPrice.toLocaleString()}
                        </span>
                      ) : null}
                    </td>

                    <td className="px-5 py-3.5">
                      {p.latestIpfsCID ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-[10px] bg-slate-100 text-sky-800 px-1.5 py-0.5 rounded border border-slate-200 truncate max-w-[120px]">
                              {p.latestIpfsCID}
                            </span>
                            <button
                              onClick={() => handleCopy(p.latestIpfsCID!)}
                              className="text-slate-400 hover:text-slate-600"
                              title="Copy IPFS CID"
                            >
                              {copiedText === p.latestIpfsCID ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                          <a
                            href={`/api/v1/documents/ipfs/${p.latestIpfsCID}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[10px] font-semibold text-sky-600 hover:underline flex items-center gap-0.5"
                          >
                            <FileText className="w-2.5 h-2.5" /> View Deed PDF
                          </a>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No CID</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5">
                      {p.blockchainTxHash ? (
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-[10px] text-emerald-700 font-semibold truncate max-w-[110px]">
                              {p.blockchainTxHash}
                            </span>
                            <button
                              onClick={() => handleCopy(p.blockchainTxHash!)}
                              className="text-slate-400 hover:text-slate-600"
                              title="Copy Transaction Hash"
                            >
                              {copiedText === p.blockchainTxHash ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          </div>
                          <div className="text-[10px] text-slate-400">
                            Block #{p.blockNumber || 1045}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Pending commit</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-max">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          VERIFIED
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {new Date(p.registeredAt).toLocaleDateString()}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setSelectedProperty(p)}
                        className="px-2.5 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold text-xs border border-sky-200 transition-colors inline-flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" /> Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Property Inspection Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 my-8">
            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <Landmark className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-sm">
                  Official Bhoomi Ledger Title Record: {selectedProperty.id}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProperty(null)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Core Ledger Identification */}
              <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 font-medium block">Property Identifier</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{selectedProperty.id}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Origin Application ID</span>
                  <span className="font-mono font-bold text-slate-800">
                    {selectedProperty.applicationRef || "Initial Government Titling"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Recorded Legal Owner</span>
                  <span className="font-bold text-slate-900 text-sm">
                    {selectedProperty.registeredOwner?.fullName}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500 block truncate">
                    ID: {selectedProperty.registeredOwnerId}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Owner Wallet Address</span>
                  <span className="font-mono text-[10px] text-indigo-700 block truncate font-semibold">
                    {selectedProperty.currentOwnerWallet || "0x70997970C51812dc3A010C7d01b50e0d17dc79C8"}
                  </span>
                </div>
              </div>

              {/* Geographic & Revenue Specifications */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-2 text-xs">
                <div className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">
                  Revenue Cadastral Specifications (Karnataka Bhoomi)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-slate-400 block font-medium">Survey Number:</span>
                    <span className="font-bold text-slate-800">
                      {selectedProperty.surveyNumber}/{selectedProperty.subdivisionNumber || "00"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Land Area:</span>
                    <span className="font-bold text-slate-800">
                      {selectedProperty.area} {selectedProperty.areaUnit}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Property Type:</span>
                    <span className="font-semibold text-slate-800">{selectedProperty.propertyType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Village / Hobli:</span>
                    <span className="font-medium text-slate-800">{selectedProperty.village}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Taluk:</span>
                    <span className="font-medium text-slate-800">{selectedProperty.taluk}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">District & State:</span>
                    <span className="font-medium text-slate-800">
                      {selectedProperty.district}, {selectedProperty.state}
                    </span>
                  </div>
                </div>
              </div>

              {/* Cryptographic & Blockchain Proofs */}
              <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-200 space-y-3 text-xs">
                <div className="font-bold text-emerald-900 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Decentralized Ledger Cryptographic Proofs
                </div>

                <div className="space-y-2 font-mono text-[11px]">
                  <div>
                    <span className="text-slate-500 block text-[10px]">Blockchain Transaction Hash (Simulated Ethereum):</span>
                    <div className="flex items-center gap-1.5 text-emerald-800 font-semibold break-all">
                      <span>{selectedProperty.blockchainTxHash || "0x..."}</span>
                      <button
                        onClick={() => handleCopy(selectedProperty.blockchainTxHash || "")}
                        className="text-slate-400 hover:text-slate-600 shrink-0"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 block text-[10px]">Title Deed SHA-256 Hash:</span>
                    <div className="flex items-center gap-1.5 text-slate-800 break-all">
                      <span>{selectedProperty.latestDocumentHash || "e3b0c44298fc1c149afbf4c8996fb924..."}</span>
                      <button
                        onClick={() => handleCopy(selectedProperty.latestDocumentHash || "")}
                        className="text-slate-400 hover:text-slate-600 shrink-0"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 block text-[10px]">IPFS Content Identifier (CID):</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sky-700 font-semibold">{selectedProperty.latestIpfsCID}</span>
                      {selectedProperty.latestIpfsCID && (
                        <a
                          href={`/api/v1/documents/ipfs/${selectedProperty.latestIpfsCID}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-sans font-bold text-sky-700 hover:underline flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-sky-200"
                        >
                          <FileText className="w-3 h-3" /> Open Form 16 Deed <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between pt-2">
                <Link
                  to={`/properties/${selectedProperty.id}`}
                  className="text-xs text-sky-600 font-bold hover:underline flex items-center gap-1"
                >
                  View Public Verification Certificate →
                </Link>
                <button
                  onClick={() => setSelectedProperty(null)}
                  className="px-5 py-2 rounded-lg bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800"
                >
                  Close Record
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
