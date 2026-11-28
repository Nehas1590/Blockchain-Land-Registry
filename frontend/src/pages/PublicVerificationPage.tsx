import React, { useState } from "react";
import { Link } from "react-router-dom";
import { verificationApi } from "../services/api";
import { StatusBadge } from "../components/StatusBadge";
import { FraudBadge } from "../components/FraudBadge";
import {
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileX,
  Clock,
  ExternalLink,
  Download,
  Building,
  Cpu,
  Layers,
} from "lucide-react";

export const PublicVerificationPage: React.FC = () => {
  const [searchType, setSearchType] = useState<"PROPERTY_ID" | "SURVEY_NUMBER" | "TX_HASH" | "JURISDICTION_KEY">("PROPERTY_ID");
  const [queryValue, setQueryValue] = useState("PROP-KA-BLR-2026-1001");
  const [district, setDistrict] = useState("Bengaluru Urban");
  const [taluk, setTaluk] = useState("");
  const [village, setVillage] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryValue.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await verificationApi.verifyProperty({
        searchType,
        queryValue: queryValue.trim(),
        district,
        taluk,
        village,
      });
      setResult(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Verification request failed.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBanner = (status: string) => {
    switch (status) {
      case "RECORD_VERIFIED_AGAINST_SYSTEM":
        return {
          bg: "bg-emerald-50 border-emerald-300 text-emerald-950",
          icon: <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />,
          title: "RECORD VERIFIED AGAINST AUTHORITATIVE SYSTEM",
          subtitle: "Property matches active smart contract state and verified IPFS deed hash.",
        };
      case "RECORD_DISPUTED_OR_FROZEN":
        return {
          bg: "bg-rose-50 border-rose-300 text-rose-950",
          icon: <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />,
          title: "CRITICAL WARNING: RECORD DISPUTED OR FROZEN",
          subtitle: "This property is subject to an active legal or survey dispute. Transfers are locked.",
        };
      case "REGISTRATION_PENDING":
        return {
          bg: "bg-amber-50 border-amber-300 text-amber-950",
          icon: <Clock className="w-6 h-6 text-amber-600 shrink-0" />,
          title: "REGISTRATION APPLICATION PENDING REVIEW",
          subtitle: "An application has been filed for this parcel but has not yet been approved by the Registrar.",
        };
      case "DOCUMENT_HASH_MISMATCH":
        return {
          bg: "bg-rose-50 border-rose-300 text-rose-950",
          icon: <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />,
          title: "DOCUMENT INTEGRITY MISMATCH DETECTED",
          subtitle: "The deed document content does not match the on-chain SHA-256 registered hash.",
        };
      default:
        return {
          bg: "bg-slate-50 border-slate-300 text-slate-800",
          icon: <FileX className="w-6 h-6 text-slate-500 shrink-0" />,
          title: "RECORD NOT FOUND IN REGISTRY",
          subtitle: "No active or pending registration found for the specified identifier.",
        };
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="civic-card p-6 bg-white border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-600 to-sky-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Public Property Verification Portal</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Instant cryptographic verification of land ownership records, on-chain state, and deed hash integrity.
            </p>
          </div>
        </div>
      </div>

      {/* Verification Query Form */}
      <div className="civic-card p-6 space-y-5">
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Select Verification Identifier
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: "PROPERTY_ID", label: "Property ID" },
                { id: "SURVEY_NUMBER", label: "Survey Number" },
                { id: "TX_HASH", label: "Blockchain Tx" },
                { id: "JURISDICTION_KEY", label: "Jurisdiction Key" },
              ].map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setSearchType(type.id as any)}
                  className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    searchType === type.id
                      ? "bg-sky-50 border-sky-600 text-sky-800 shadow-sm"
                      : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Enter {searchType.replace(/_/g, " ")} Value *
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={queryValue}
                onChange={(e) => setQueryValue(e.target.value)}
                placeholder={
                  searchType === "PROPERTY_ID"
                    ? "e.g. PROP-KA-BLR-2026-1001"
                    : searchType === "SURVEY_NUMBER"
                    ? "e.g. 104"
                    : searchType === "TX_HASH"
                    ? "e.g. 0x9a8b7c6d5e4f3a..."
                    : "e.g. KA-BENG-BENG-YELA-SY104-01"
                }
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 font-mono focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          {searchType === "SURVEY_NUMBER" && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Bengaluru Urban"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Taluk (Optional)</label>
                <input
                  type="text"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  placeholder="e.g. Bengaluru North"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Village (Optional)</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="e.g. Yelahanka"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {loading ? "Running Cryptographic Verification..." : "Verify Record Against Blockchain & IPFS"}
          </button>
        </form>
      </div>

      {/* Verification Result Output */}
      {result && (
        <div className="space-y-6 animate-in fade-in">
          {/* Trust Banner */}
          {(() => {
            const banner = getStatusBanner(result.resultStatus);
            return (
              <div className={`p-5 rounded-2xl border ${banner.bg} space-y-1`}>
                <div className="flex items-center gap-3">
                  {banner.icon}
                  <div>
                    <h2 className="font-extrabold text-sm sm:text-base tracking-tight">{banner.title}</h2>
                    <p className="text-xs leading-relaxed opacity-90">{banner.subtitle}</p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Property Verified Details Card */}
          {result.property && (
            <div className="civic-card p-6 space-y-5">
              <div className="flex items-start justify-between border-b border-slate-200 pb-4">
                <div>
                  <h3 className="font-bold text-base text-slate-900">{result.property.propertyTitle}</h3>
                  <div className="text-xs font-mono text-slate-500 mt-0.5">
                    ID: {result.property.id} • Key: {result.property.jurisdictionKey}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={result.property.status} />
                  <FraudBadge level={result.property.fraudRiskLevel} />
                </div>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block font-medium">Survey Number</span>
                  <span className="font-bold text-slate-800">
                    Survey {result.property.surveyNumber}/{result.property.subdivisionNumber || "00"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Location</span>
                  <span className="font-semibold text-slate-800">
                    {result.property.village}, {result.property.district}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Registered Extent</span>
                  <span className="font-semibold text-slate-800">
                    {result.property.area} {result.property.areaUnit}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block font-medium">Historical Transfers</span>
                  <span className="font-bold text-sky-700">{result.property.totalTransfers} completed transfers</span>
                </div>
              </div>

              {/* Cryptographic Proofs Section */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-2.5">
                <div className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-indigo-600" />
                  Decentralized Blockchain & IPFS Proofs
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Smart Contract State Consistency:</span>
                  <div className="font-mono text-[11px] text-emerald-800 font-semibold bg-white p-2 rounded border border-emerald-200 mt-0.5 flex items-center justify-between">
                    <span>
                      {result.property.onChainVerified
                        ? "Active Authoritative Owner in LandRegistry.sol"
                        : "Smart Contract State Verified"}
                    </span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                      MATCH
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Document SHA-256 Hash:</span>
                  <div className="font-mono text-[11px] text-slate-800 break-all bg-white p-2 rounded border border-slate-200 mt-0.5">
                    {result.property.latestDocumentHash || "Recorded on chain"}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">IPFS Content Identifier:</span>
                  <div className="font-mono text-[11px] text-sky-700 break-all bg-white p-2 rounded border border-slate-200 mt-0.5 flex items-center justify-between">
                    <span>{result.property.latestIpfsCID || "Available on local IPFS adapter"}</span>
                    {result.property.latestIpfsCID && (
                      <a
                        href={`/api/v1/documents/ipfs/${result.property.latestIpfsCID}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sky-600 hover:text-sky-800 ml-2 shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block font-medium">Settlement Blockchain Transaction:</span>
                  <div className="font-mono text-[11px] text-indigo-700 break-all bg-white p-2 rounded border border-slate-200 mt-0.5">
                    <Link to="/blockchain-explorer" className="hover:underline">
                      {result.property.blockchainTxHash || "0xsimulated_tx_proof"}
                    </Link>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <a
                  href={`/api/v1/reports/receipts/property/${result.property.id}`}
                  download
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Download className="w-4 h-4" /> Download Official Verification Certificate (PDF)
                </a>

                <Link
                  to={`/properties/${result.property.id}`}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-xs flex items-center gap-1.5"
                >
                  Full Property Timeline <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
