import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { propertyApi } from "../services/api";
import { RegistrationApplication } from "../types";
import { StatusBadge } from "../components/StatusBadge";
import { FraudBadge } from "../components/FraudBadge";
import {
  FileCheck2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  ExternalLink,
  ShieldCheck,
  User,
  MapPin,
  Clock,
  Search,
  Filter,
  Eye,
  Building,
  Check,
} from "lucide-react";

export const RegistrarReviewPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const targetAppId = id || searchParams.get("appId");

  const [applications, setApplications] = useState<RegistrationApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<RegistrationApplication | null>(null);
  const [filterTab, setFilterTab] = useState<"PENDING" | "APPROVED" | "REJECTED" | "ALL">("PENDING");
  const [searchQuery, setSearchQuery] = useState("");

  // Review Form
  const [decision, setDecision] = useState<"APPROVED" | "REJECTED" | "FLAGGED_FOR_INVESTIGATION">("APPROVED");
  const [reason, setReason] = useState("");
  const [verifiedSurvey, setVerifiedSurvey] = useState(true);
  const [verifiedDeed, setVerifiedDeed] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const parseDocValidation = (app: any) => {
    try {
      if (app?.documents?.[0]?.verificationNotes) {
        return JSON.parse(app.documents[0].verificationNotes);
      }
      if (app?.bhoomiVerificationDetails) {
        return JSON.parse(app.bhoomiVerificationDetails);
      }
    } catch (e) {
      // not json
    }
    return null;
  };

  const fetchApps = () => {
    setLoading(true);
    propertyApi
      .getApplications()
      .then((res) => {
        const apps: RegistrationApplication[] = res.data.applications || [];
        setApplications(apps);

        // If target application specified via URL, auto-select it
        if (targetAppId) {
          const found = apps.find(
            (a) => a.id === targetAppId || a.applicationId === targetAppId
          );
          if (found) {
            setSelectedApp(found);
            // Switch tab to include this app if needed
            if (found.status === "APPROVED") setFilterTab("APPROVED");
            else if (found.status === "REJECTED") setFilterTab("REJECTED");
            else setFilterTab("PENDING");
          }
        }
      })
      .catch((err) => {
        console.error(err);
        setActionError(err.response?.data?.message || "Failed to load applications.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchApps();
  }, [targetAppId]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    setSubmitting(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const res = await propertyApi.reviewApplication(selectedApp.id, {
        decision,
        reason,
        verifiedSurveyRecord: verifiedSurvey,
        verifiedDeedMatch: verifiedDeed,
      });

      setActionSuccess(
        decision === "APPROVED"
          ? `Application approved successfully! Property committed to blockchain. Tx: ${res.data.blockchainTxHash}`
          : `Application status updated to ${decision}.`
      );
      setSelectedApp(null);
      setReason("");
      fetchApps();
    } catch (err: any) {
      setActionError(err.response?.data?.message || "Failed to process review.");
    } finally {
      setSubmitting(false);
    }
  };

  // Counts
  const pendingCount = applications.filter(
    (a) => a.status === "PENDING_REVIEW" || a.status === "UNDER_INVESTIGATION"
  ).length;
  const approvedCount = applications.filter((a) => a.status === "APPROVED").length;
  const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;

  // Filtered applications
  const filteredApps = applications.filter((app) => {
    // Tab filter
    if (filterTab === "PENDING") {
      if (app.status !== "PENDING_REVIEW" && app.status !== "UNDER_INVESTIGATION") return false;
    } else if (filterTab === "APPROVED") {
      if (app.status !== "APPROVED") return false;
    } else if (filterTab === "REJECTED") {
      if (app.status !== "REJECTED") return false;
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = app.applicationId.toLowerCase().includes(q);
      const matchTitle = app.propertyTitle.toLowerCase().includes(q);
      const matchApplicant = app.applicant?.fullName?.toLowerCase().includes(q);
      const matchSurvey = String(app.surveyNumber).includes(q);
      const matchVillage = app.village?.toLowerCase().includes(q);
      return matchId || matchTitle || matchApplicant || matchSurvey || matchVillage;
    }

    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="civic-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-indigo-600" />
            Registrar Application Verification & Approval Panel
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Official Sub-Registrar review of land registration applications, Bhoomi survey records, and Form 16 deeds. Approvals are settled directly on the Ethereum blockchain.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/transfers"
            className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 shadow-sm"
          >
            Ownership Transfer Queue →
          </Link>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {actionError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)} className="font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Filter Tabs & Search Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setFilterTab("PENDING")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              filterTab === "PENDING"
                ? "bg-white text-indigo-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Awaiting Review</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setFilterTab("APPROVED")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              filterTab === "APPROVED"
                ? "bg-white text-emerald-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Approved & Active</span>
            <span className="text-[10px] opacity-75">({approvedCount})</span>
          </button>

          <button
            onClick={() => setFilterTab("REJECTED")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              filterTab === "REJECTED"
                ? "bg-white text-rose-700 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>Rejected</span>
            <span className="text-[10px] opacity-75">({rejectedCount})</span>
          </button>

          <button
            onClick={() => setFilterTab("ALL")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
              filterTab === "ALL"
                ? "bg-white text-slate-800 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <span>All Records</span>
            <span className="text-[10px] opacity-75">({applications.length})</span>
          </button>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by survey, title, owner..."
            className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
        </div>
      </div>

      {/* Review Queue Table */}
      <div className="civic-card overflow-hidden">
        <div className="civic-card-header">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900">Registration Applications Queue</h2>
            {filterTab === "PENDING" && pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                Action Required
              </span>
            )}
          </div>
          <span className="text-xs text-slate-400 font-medium">
            Showing {filteredApps.length} of {applications.length} applications
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading applications...</div>
        ) : filteredApps.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700">No Applications in this View</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {filterTab === "PENDING"
                ? "All land registration applications have been verified and processed by the Registrar."
                : "No applications found matching the selected filter or search term."}
            </p>
            {filterTab === "PENDING" && (
              <button
                onClick={() => setFilterTab("ALL")}
                className="mt-2 text-xs font-semibold text-indigo-600 hover:underline"
              >
                View all historical records →
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Application ID</th>
                  <th className="px-6 py-3 font-semibold">Property Title</th>
                  <th className="px-6 py-3 font-semibold">Landowner / Applicant</th>
                  <th className="px-6 py-3 font-semibold">Survey / Location</th>
                  <th className="px-6 py-3 font-semibold">Deed Document</th>
                  <th className="px-6 py-3 font-semibold">Bhoomi / Fraud Risk</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-bold text-slate-900">{app.applicationId}</td>
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-800">{app.propertyTitle}</div>
                      {app.askingPrice ? (
                        <div className="text-[10px] font-bold text-emerald-700">
                          For Sale: ₹{app.askingPrice.toLocaleString()}
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400">Not listed for purchase</div>
                      )}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="font-medium text-slate-800">{app.applicant?.fullName}</div>
                      <div className="text-[10px] font-mono text-slate-400">{app.applicant?.email}</div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">
                      <div>Survey {app.surveyNumber}/{app.subdivisionNumber || "00"}</div>
                      <div className="text-[10px] text-slate-400">
                        {app.village}, {app.area} {app.areaUnit}
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      {app.documents && app.documents.length > 0 ? (
                        <div className="space-y-1">
                          <a
                            href={`/api/v1/documents/ipfs/${app.documents[0].ipfsCID}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-semibold hover:bg-sky-100"
                            title="View uploaded document PDF"
                          >
                            <FileText className="w-3 h-3 text-sky-600" />
                            {app.documents[0].documentType || "View Document"}
                          </a>
                          {app.documents[0].isVerified && (
                            <span className="block text-[10px] text-emerald-700 font-bold">
                              ✓ Format Validated
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">No document</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 space-y-1">
                      <div>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            app.duplicateStatus === "NO_CONFLICT_FOUND"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-rose-50 text-rose-700 border border-rose-300"
                          }`}
                        >
                          {app.duplicateStatus.replace(/_/g, " ")}
                        </span>
                      </div>
                      <FraudBadge level={app.fraudRiskLevel} score={app.fraudRiskScore} />
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      {app.status === "PENDING_REVIEW" || app.status === "UNDER_INVESTIGATION" ? (
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-bold text-xs shadow-sm shadow-indigo-600/30 transition-all inline-flex items-center gap-1"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" />
                          Verify & Review
                        </button>
                      ) : (
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium text-xs border border-slate-200"
                        >
                          View Details
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 my-8">
            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-sm">
                  Sub-Registrar Land Title Verification: {selectedApp.applicationId}
                </h3>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-400 font-medium block">Land Owner / Title Holder</span>
                  <span className="font-bold text-slate-800 text-sm">{selectedApp.applicant?.fullName}</span>
                  <span className="font-mono text-[10px] text-slate-500 block truncate">
                    {selectedApp.applicant?.email}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Bhoomi Jurisdiction Key</span>
                  <span className="font-mono font-bold text-slate-800 truncate block">
                    {selectedApp.jurisdictionKey}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Survey Specification</span>
                  <span className="font-semibold text-slate-800">
                    Survey #{selectedApp.surveyNumber}/{selectedApp.subdivisionNumber || "00"}, {selectedApp.area} {selectedApp.areaUnit} ({selectedApp.village}, {selectedApp.taluk})
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-medium block">Asking Price / Valuation</span>
                  <span className="font-bold text-emerald-700">
                    {selectedApp.askingPrice
                      ? `₹${selectedApp.askingPrice.toLocaleString()} (Listed for Sale)`
                      : selectedApp.marketValue
                      ? `₹${selectedApp.marketValue.toLocaleString()} (Govt. Guidance)`
                      : "Not specified"}
                  </span>
                </div>
              </div>

              {/* Boundary Schedule */}
              <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs">
                <div className="font-bold text-slate-700 uppercase text-[10px] tracking-wider mb-2">
                  Schedule Boundaries (Form 16)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block font-medium">North:</span>
                    <span className="text-slate-700 font-medium">{selectedApp.boundariesNorth || "Road"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">South:</span>
                    <span className="text-slate-700 font-medium">{selectedApp.boundariesSouth || "Survey boundary"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">East:</span>
                    <span className="text-slate-700 font-medium">{selectedApp.boundariesEast || "Private Land"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">West:</span>
                    <span className="text-slate-700 font-medium">{selectedApp.boundariesWest || "Gramathana Road"}</span>
                  </div>
                </div>
              </div>

              {/* Conflict details if any */}
              {selectedApp.conflictDetails && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-lg flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Automated Cadastral Conflict Alert: </span>
                    {selectedApp.conflictDetails}
                  </div>
                </div>
              )}

              {/* Document Format Recognition & OCR Structural Validation Panel */}
              {(() => {
                const docVal = parseDocValidation(selectedApp);
                const doc = selectedApp.documents?.[0];
                return (
                  <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <div className="flex items-center gap-2">
                        <FileCheck2 className="w-4 h-4 text-indigo-600" />
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                          Karnataka Document Format Recognition & OCR Audit
                        </h4>
                      </div>
                      {doc && (
                        <a
                          href={`/api/v1/documents/ipfs/${doc.ipfsCID}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-[11px] font-bold flex items-center gap-1 transition-all"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          View Document PDF <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    {doc && (
                      <div className="text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-semibold text-slate-700">File: </span>
                          <span className="font-medium">{doc.fileName}</span> ({(doc.fileSize / 1024).toFixed(1)} KB)
                        </div>
                        <div className="font-mono text-[10px] text-slate-500 truncate max-w-xs">
                          SHA-256: {doc.sha256Hash.slice(0, 20)}...
                        </div>
                      </div>
                    )}

                    {docVal ? (
                      <div className="space-y-3 pt-1">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white p-3 rounded-lg border border-slate-200 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">Detected Document Type:</span>
                            <span className="font-bold text-slate-800 block truncate">{docVal.detectedTypeLabel}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">Format Match Score:</span>
                            <span className="font-bold text-indigo-600 block">{docVal.matchScore}% ({docVal.confidence} Confidence)</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">Screening Status:</span>
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                docVal.status === "FORMAT_VALIDATED"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : "bg-amber-100 text-amber-800 border border-amber-200"
                              }`}
                            >
                              {docVal.status === "FORMAT_VALIDATED" ? "Format Validated" : "Manual Review Required"}
                            </span>
                          </div>
                        </div>

                        {/* Extracted Fields */}
                        {docVal.extractedFields && Object.keys(docVal.extractedFields).length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              Extracted Legal Parameters (OCR):
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-white p-3 rounded-lg border border-slate-200">
                              {Object.entries(docVal.extractedFields).map(([k, v]) => (
                                <div key={k} className="p-1.5 bg-slate-50 rounded border border-slate-100">
                                  <span className="text-[10px] text-slate-500 block font-medium">{k}</span>
                                  <span className="font-bold text-slate-800 truncate block">{String(v)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Expected vs Found Sections */}
                        {docVal.expectedSections && docVal.expectedSections.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              Expected Structural Sections:
                            </span>
                            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                              {docVal.expectedSections.map((secName: string, i: number) => {
                                const found = docVal.foundSections?.includes(secName);
                                return (
                                  <div
                                    key={i}
                                    className={`px-2 py-1 rounded border flex items-center justify-between ${
                                      found
                                        ? "bg-emerald-50/60 border-emerald-200 text-emerald-900"
                                        : "bg-amber-50/60 border-amber-200 text-amber-900"
                                    }`}
                                  >
                                    <span className="truncate">{secName}</span>
                                    {found ? (
                                      <Check className="w-3 h-3 text-emerald-600 shrink-0 ml-1" />
                                    ) : (
                                      <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0 ml-1" />
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Missing Fields Notice */}
                        {docVal.missingFields && docVal.missingFields.length > 0 && (
                          <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900">
                            <span className="font-bold">Missing Standard Parameters: </span>
                            {docVal.missingFields.join(", ")}
                          </div>
                        )}

                        {/* Statutory Disclaimer Notice */}
                        <div className="p-2.5 bg-blue-50/80 rounded-lg border border-blue-200 text-[10px] text-blue-900 leading-relaxed">
                          <span className="font-bold">Important Notice for Registrar: </span>
                          Format recognition and structural validation are preliminary automated screening aids. A matching layout is NOT statutory proof of authenticity. Sub-Registrar retains exclusive statutory authority to approve or reject based on official verification.
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500 italic p-2 bg-white rounded border border-slate-200">
                        Document uploaded before structural validation engine was enabled. Please perform direct manual inspection of the PDF.
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Review Form */}
              <form onSubmit={handleReviewSubmit} className="space-y-4 pt-2 border-t border-slate-200">
                <div className="space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                    Physical & Legal Verification Checklist
                  </span>
                  <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={verifiedSurvey}
                        onChange={(e) => setVerifiedSurvey(e.target.checked)}
                        className="rounded text-indigo-600 w-4 h-4"
                      />
                      <span>Confirmed survey number #{selectedApp.surveyNumber} against official Bhoomi cadastral survey boundaries</span>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={verifiedDeed}
                        onChange={(e) => setVerifiedDeed(e.target.checked)}
                        className="rounded text-indigo-600 w-4 h-4"
                      />
                      <span>Inspected uploaded Karnataka Form 16 Title Deed and verified cryptographic SHA-256 hash on IPFS</span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Registrar Decision *</label>
                    <select
                      value={decision}
                      onChange={(e) => setDecision(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-800"
                    >
                      <option value="APPROVED">APPROVE (Commit to Blockchain & Bhoomi)</option>
                      <option value="REJECTED">REJECT (Decline registration)</option>
                      <option value="FLAGGED_FOR_INVESTIGATION">FLAG FOR FURTHER INVESTIGATION</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Official Decision Justification / Registrar Attestation Remarks *
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g. Cadastral survey boundaries verified against Bhoomi revenue map. Title Deed authenticated on IPFS with zero encumbrance."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Approval immediately commits the parcel to the smart contract</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedApp(null)}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 disabled:opacity-50 flex items-center gap-1.5"
                    >
                      {submitting ? "Signing On Blockchain..." : "Authorize & Commit to Ledger"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
