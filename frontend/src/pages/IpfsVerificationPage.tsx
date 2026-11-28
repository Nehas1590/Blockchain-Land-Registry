import React, { useState } from "react";
import { verificationApi, documentApi } from "../services/api";
import {
  CheckCircle,
  AlertTriangle,
  Upload,
  Search,
  ExternalLink,
  ShieldCheck,
  FileText,
  FileCode,
} from "lucide-react";

export const IpfsVerificationPage: React.FC = () => {
  const [tab, setTab] = useState<"CID" | "FILE">("CID");

  // Mode 1: CID Lookup
  const [cidQuery, setCidQuery] = useState("QmDemoPropertyDocumentCID0001HashValidation");
  const [cidResult, setCidResult] = useState<any>(null);
  const [cidLoading, setCidLoading] = useState(false);
  const [cidError, setCidError] = useState<string | null>(null);

  // Mode 2: File Integrity Check
  const [propId, setPropId] = useState("PROP-KA-BLR-2026-1001");
  const [testFile, setTestFile] = useState<File | null>(null);
  const [fileResult, setFileResult] = useState<any>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleCidVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cidQuery.trim()) return;

    setCidLoading(true);
    setCidError(null);
    setCidResult(null);

    try {
      const res = await documentApi.verifyCid(cidQuery.trim());
      setCidResult(res.data);
    } catch (err: any) {
      setCidError(err.response?.data?.message || "No document record found for this IPFS CID.");
    } finally {
      setCidLoading(false);
    }
  };

  const handleFileVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testFile) {
      setFileError("Please select a document file to verify.");
      return;
    }

    setFileLoading(true);
    setFileError(null);
    setFileResult(null);

    try {
      const formData = new FormData();
      formData.append("propertyId", propId.trim());
      formData.append("file", testFile);

      const res = await verificationApi.verifyDocumentIntegrity(formData);
      setFileResult(res.data);
    } catch (err: any) {
      setFileError(err.response?.data?.message || "Verification request failed.");
    } finally {
      setFileLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="civic-card p-6">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          IPFS Document Verification & Tamper Detection
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Cryptographically compare uploaded documents against recorded SHA-256 hashes and Ethereum smart contract state.
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-semibold">
        <button
          onClick={() => setTab("CID")}
          className={`pb-3 border-b-2 transition-colors ${
            tab === "CID"
              ? "border-sky-600 text-sky-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          Verify by IPFS Content ID (CID)
        </button>
        <button
          onClick={() => setTab("FILE")}
          className={`pb-3 border-b-2 transition-colors ${
            tab === "FILE"
              ? "border-sky-600 text-sky-700"
              : "border-transparent text-slate-500 hover:text-slate-700"
          }`}
        >
          Verify Uploaded Deed File Against Property
        </button>
      </div>

      {/* Mode 1: CID Lookup */}
      {tab === "CID" && (
        <div className="civic-card p-6 space-y-5">
          <form onSubmit={handleCidVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                IPFS Content Identifier (CID)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  value={cidQuery}
                  onChange={(e) => setCidQuery(e.target.value)}
                  placeholder="e.g. QmDemoPropertyDocumentCID0001HashValidation"
                  className="flex-1 px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <button
                  type="submit"
                  disabled={cidLoading}
                  className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs transition-colors shrink-0 disabled:opacity-50"
                >
                  {cidLoading ? "Resolving..." : "Verify CID"}
                </button>
              </div>
            </div>
          </form>

          {cidError && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{cidError}</span>
            </div>
          )}

          {cidResult && (
            <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span className="font-bold text-sm text-slate-900">IPFS Document Integrity Verified</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  SHA-256 MATCH
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 font-medium block">File Name</span>
                  <span className="font-semibold text-slate-800">{cidResult.fileName}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Document Type</span>
                  <span className="font-semibold text-slate-800">{cidResult.documentType}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Associated Property</span>
                  <span className="font-semibold text-sky-800">
                    {cidResult.property ? `${cidResult.property.propertyTitle} (${cidResult.property.id})` : "Standalone Document"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">File Size</span>
                  <span className="font-semibold text-slate-800">{(cidResult.fileSize / 1024).toFixed(1)} KB</span>
                </div>
                <div className="md:col-span-2">
                  <span className="text-slate-400 font-medium block">Recorded SHA-256 Hash</span>
                  <div className="font-mono text-[11px] text-slate-800 break-all bg-white p-2 rounded border border-slate-200 mt-0.5">
                    {cidResult.recordedHash}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end pt-2">
                <a
                  href={`/api/v1/documents/ipfs/${cidResult.cid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                >
                  View Document via IPFS Gateway <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode 2: File Integrity Check */}
      {tab === "FILE" && (
        <div className="civic-card p-6 space-y-5">
          <form onSubmit={handleFileVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property ID to Compare Against
              </label>
              <input
                type="text"
                required
                value={propId}
                onChange={(e) => setPropId(e.target.value)}
                placeholder="e.g. PROP-KA-BLR-2026-1001"
                className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-sky-500 transition-colors bg-slate-50/50">
              <input
                type="file"
                id="verify-file"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={(e) => e.target.files && setTestFile(e.target.files[0])}
                className="hidden"
              />
              <label htmlFor="verify-file" className="cursor-pointer space-y-2 block">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                {testFile ? (
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{testFile.name}</div>
                    <div className="text-xs text-slate-500">{(testFile.size / 1024).toFixed(1)} KB • Ready to check hash</div>
                  </div>
                ) : (
                  <div>
                    <span className="text-xs font-semibold text-sky-600 hover:underline">Select deed file to test for tampering</span>
                    <span className="text-[11px] text-slate-400 block mt-0.5">PDF, PNG, or JPEG</span>
                  </div>
                )}
              </label>
            </div>

            <button
              type="submit"
              disabled={fileLoading}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {fileLoading ? "Hashing & Verifying On-Chain..." : "Calculate Hash & Test Integrity"}
            </button>
          </form>

          {fileError && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>{fileError}</span>
            </div>
          )}

          {fileResult && (
            <div
              className={`p-5 rounded-xl border space-y-4 animate-in fade-in ${
                fileResult.isIntegrityVerified
                  ? "bg-emerald-50/60 border-emerald-300 text-emerald-950"
                  : "bg-rose-50/70 border-rose-300 text-rose-950"
              }`}
            >
              <div className="flex items-center justify-between border-b pb-3 border-current/20">
                <div className="flex items-center gap-2">
                  {fileResult.isIntegrityVerified ? (
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                  )}
                  <span className="font-bold text-sm">
                    {fileResult.isIntegrityVerified
                      ? "Document Integrity Confirmed (Authentic)"
                      : "CRITICAL TAMPER WARNING: Document Modified or Forged!"}
                  </span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    fileResult.isIntegrityVerified
                      ? "bg-emerald-200 text-emerald-900"
                      : "bg-rose-200 text-rose-900"
                  }`}
                >
                  {fileResult.status}
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-slate-500 font-medium block">Uploaded File's SHA-256 Hash:</span>
                  <div className="font-mono text-[11px] bg-white p-2 rounded border border-slate-200 break-all mt-0.5">
                    {fileResult.calculatedHash}
                  </div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium block">Authoritative Registered Deed Hash:</span>
                  <div className="font-mono text-[11px] bg-white p-2 rounded border border-slate-200 break-all mt-0.5">
                    {fileResult.recordedHash}
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed font-medium pt-1">
                {fileResult.message}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
