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
  Download,
  Image as ImageIcon,
  ArrowRight,
} from "lucide-react";

export const RegistrarReviewPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const [searchParams] = useSearchParams();
  const targetAppId = id || searchParams.get("appId");
  const targetAction = searchParams.get("action"); // 'details' | 'inspect' | 'verify' | 'approve' | 'reject'

  const [applications, setApplications] = useState<RegistrationApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<RegistrationApplication | null>(null);
  const [selectedDocIdx, setSelectedDocIdx] = useState<number>(0);
  const [activeModalTab, setActiveModalTab] = useState<"details" | "inspect" | "verify" | "action">("details");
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

  const authToken = localStorage.getItem("token") || "";

  const parseDocValidation = (doc: any) => {
    try {
      if (doc?.verificationNotes) {
        return JSON.parse(doc.verificationNotes);
      }
    } catch (e) {
      // not json
    }
    return null;
  };

  const parseBhoomiDetails = (app: any) => {
    try {
      if (app?.bhoomiVerificationDetails) {
        return JSON.parse(app.bhoomiVerificationDetails);
      }
    } catch (e) {
      // not json
    }
    return null;
  };

  const openModalWithAction = (
    app: RegistrationApplication,
    actionTab: "details" | "inspect" | "verify" | "approve" | "reject" = "details"
  ) => {
    setSelectedApp(app);
    setSelectedDocIdx(0);
    setActionError(null);
    setActionSuccess(null);
    if (actionTab === "approve") {
      setActiveModalTab("action");
      setDecision("APPROVED");
    } else if (actionTab === "reject") {
      setActiveModalTab("action");
      setDecision("REJECTED");
    } else {
      setActiveModalTab(actionTab);
    }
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
            if (targetAction === "approve") {
              setActiveModalTab("action");
              setDecision("APPROVED");
            } else if (targetAction === "reject") {
              setActiveModalTab("action");
              setDecision("REJECTED");
            } else if (targetAction === "inspect" || targetAction === "verify" || targetAction === "details") {
              setActiveModalTab(targetAction);
            } else {
              setActiveModalTab("details");
            }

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
  }, [targetAppId, targetAction]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    if (decision === "REJECTED" && (!reason || !reason.trim())) {
      setActionError("A specific rejection reason is mandatory when declining an application.");
      return;
    }

    setSubmitting(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const res = await propertyApi.reviewApplication(selectedApp.id, {
        decision,
        reason: reason.trim(),
        verifiedSurveyRecord: verifiedSurvey,
        verifiedDeedMatch: verifiedDeed,
      });

      setActionSuccess(
        decision === "APPROVED"
          ? `Application approved successfully! Property committed to blockchain. Tx: ${res.data.blockchainTxHash}`
          : `Application status updated to ${decision}. Landowner has been notified.`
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
    (a) =>
      a.status === "PENDING_VERIFICATION" ||
      a.status === "PENDING_REVIEW" ||
      a.status === "UNDER_INVESTIGATION"
  ).length;
  const approvedCount = applications.filter((a) => a.status === "APPROVED").length;
  const rejectedCount = applications.filter((a) => a.status === "REJECTED").length;

  // Filtered applications
  const filteredApps = applications.filter((app) => {
    // Tab filter
    if (filterTab === "PENDING") {
      if (
        app.status !== "PENDING_VERIFICATION" &&
        app.status !== "PENDING_REVIEW" &&
        app.status !== "UNDER_INVESTIGATION"
      )
        return false;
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
                  <th className="px-6 py-3 font-semibold">Supporting Documents</th>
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
                          <div className="flex flex-wrap gap-1 max-w-[210px]">
                            {app.documents.map((doc, idx) => {
                              const typeLabel =
                                doc.documentType === "RTC_PAHANI"
                                  ? "RTC"
                                  : doc.documentType === "SALE_DEED"
                                  ? "Sale Deed"
                                  : doc.documentType === "ENCUMBRANCE_CERT"
                                  ? "EC"
                                  : doc.documentType === "VAMSHAVRUKSHA"
                                  ? "Tree"
                                  : "Doc";
                              return (
                                <a
                                  key={doc.id || idx}
                                  href={`/api/v1/documents/ipfs/${doc.ipfsCID}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                                    doc.isVerified
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                      : "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100"
                                  }`}
                                  title={`${doc.fileName} (${doc.documentType})`}
                                >
                                  <span>{typeLabel}</span>
                                  {doc.isVerified ? (
                                    <Check className="w-2.5 h-2.5 text-emerald-600" />
                                  ) : (
                                    <span className="text-amber-500 font-bold text-[9px]">?</span>
                                  )}
                                </a>
                              );
                            })}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                            <span>{app.documents.length} attached</span>
                            {app.governmentVerificationStatus === "VERIFIED_OFFICIAL_RECORD" && (
                              <span className="text-emerald-700 font-bold bg-emerald-50 px-1 rounded border border-emerald-200">
                                ✓ Bhoomi Sig
                              </span>
                            )}
                          </div>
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
                      {app.status === "PENDING_VERIFICATION" ||
                      app.status === "PENDING_REVIEW" ||
                      app.status === "UNDER_INVESTIGATION" ? (
                        <div className="flex flex-wrap items-center justify-end gap-1 min-w-[340px]">
                          <button
                            type="button"
                            onClick={() => openModalWithAction(app, "details")}
                            className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] inline-flex items-center gap-1 border border-slate-200 transition-colors"
                            title="View complete application details"
                          >
                            <Eye className="w-3 h-3 text-slate-600" />
                            <span>View Details</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openModalWithAction(app, "inspect")}
                            className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-[11px] inline-flex items-center gap-1 border border-indigo-200 transition-colors"
                            title="Inspect uploaded RTC, Sale Deed, EC and Family Tree"
                          >
                            <FileText className="w-3 h-3 text-indigo-600" />
                            <span>Inspect Documents</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openModalWithAction(app, "verify")}
                            className="px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-[11px] inline-flex items-center gap-1 border border-amber-200 transition-colors"
                            title="Verify document recognition and OCR results"
                          >
                            <ShieldCheck className="w-3 h-3 text-amber-600" />
                            <span>Verify</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openModalWithAction(app, "approve")}
                            className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] inline-flex items-center gap-1 shadow-sm transition-colors"
                            title="Authorize and commit to blockchain ledger"
                          >
                            <CheckCircle className="w-3 h-3" />
                            <span>Approve</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => openModalWithAction(app, "reject")}
                            className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] inline-flex items-center gap-1 shadow-sm transition-colors"
                            title="Decline application with justification"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openModalWithAction(app, "details")}
                            className="px-2.5 py-1 rounded bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium text-xs border border-slate-200 inline-flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View Details</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openModalWithAction(app, "inspect")}
                            className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium text-xs border border-indigo-200 inline-flex items-center gap-1"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Inspect Documents</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review & Inspection Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 my-8">
            {/* Modal Header */}
            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-sky-400" />
                <div>
                  <h3 className="font-bold text-sm leading-tight">
                    Sub-Registrar Land Title Verification: {selectedApp.applicationId}
                  </h3>
                  <div className="text-[11px] text-slate-300">
                    Applicant: {selectedApp.applicant?.fullName || "Citizen"} • Survey #{selectedApp.surveyNumber}/{selectedApp.subdivisionNumber || "00"} ({selectedApp.village})
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="text-slate-400 hover:text-white text-lg font-bold p-1"
                title="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Modal Navigation Tabs (Details, Inspect Documents, Verify Application, Action) */}
            <div className="flex items-center gap-1 bg-slate-100 p-1.5 border-b border-slate-200 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveModalTab("details")}
                className={`flex-1 py-2 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1.5 ${
                  activeModalTab === "details"
                    ? "bg-white text-indigo-700 shadow-sm font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>1. View Details</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModalTab("inspect")}
                className={`flex-1 py-2 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1.5 ${
                  activeModalTab === "inspect"
                    ? "bg-white text-indigo-700 shadow-sm font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>2. Inspect Documents ({selectedApp.documents?.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModalTab("verify")}
                className={`flex-1 py-2 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1.5 ${
                  activeModalTab === "verify"
                    ? "bg-white text-indigo-700 shadow-sm font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>3. Verify Application</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModalTab("action")}
                className={`flex-1 py-2 px-3 rounded-lg text-center transition-all flex items-center justify-center gap-1.5 ${
                  activeModalTab === "action"
                    ? "bg-indigo-600 text-white shadow-sm font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>4. Accept / Reject</span>
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* TAB 1: VIEW DETAILS */}
              {activeModalTab === "details" && (() => {
                const bhoomiData = parseBhoomiDetails(selectedApp);
                const hobliName =
                  bhoomiData?.hobli ||
                  (selectedApp.village && selectedApp.village.includes("(Hobli: ")
                    ? selectedApp.village.split("(Hobli: ")[1]?.replace(")", "")
                    : "Not specified");
                const cleanVillage =
                  selectedApp.village && selectedApp.village.includes(" (Hobli:")
                    ? selectedApp.village.split(" (Hobli:")[0]
                    : selectedApp.village;

                return (
                  <div className="space-y-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1 flex items-center justify-between">
                      <span>Application & Cadastral Specifications</span>
                      <span className="font-mono text-indigo-700 font-bold">ID: {selectedApp.applicationId}</span>
                    </div>

                    {/* Summary Grid with Landowner, Survey, Hobli, Village, Taluk, District, Area */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div>
                        <span className="text-slate-400 font-medium block">Application ID</span>
                        <span className="font-mono font-bold text-slate-800 text-sm">{selectedApp.applicationId}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Land Owner / Title Holder</span>
                        <span className="font-bold text-slate-800 text-sm">{selectedApp.applicant?.fullName}</span>
                        <span className="font-mono text-[10px] text-slate-500 block truncate">
                          {selectedApp.applicant?.email}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Survey Specification</span>
                        <span className="font-bold text-slate-800 text-sm">
                          Survey #{selectedApp.surveyNumber}/{selectedApp.subdivisionNumber || "00"}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Village</span>
                        <span className="font-semibold text-slate-800">{cleanVillage}</span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Hobli (Revenue Circle)</span>
                        <span className="font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 inline-block">
                          {hobliName}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Taluk & District</span>
                        <span className="font-semibold text-slate-800">
                          {selectedApp.taluk}, {selectedApp.district}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Total Land Area</span>
                        <span className="font-bold text-slate-800 text-sm">
                          {selectedApp.area} {selectedApp.areaUnit}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Property Classification</span>
                        <span className="font-medium text-slate-800">
                          {selectedApp.propertyType || "Agricultural Land"} • {selectedApp.propertyTitle}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Valuation & Asking Price</span>
                        <span className="font-bold text-emerald-700">
                          {selectedApp.askingPrice
                            ? `₹${selectedApp.askingPrice.toLocaleString()} (Listed for Sale)`
                            : selectedApp.marketValue
                            ? `₹${selectedApp.marketValue.toLocaleString()} (Govt. Guidance)`
                            : "Not specified"}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Submission Date</span>
                        <span className="font-medium text-slate-800">
                          {new Date(selectedApp.submittedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          at{" "}
                          {new Date(selectedApp.submittedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Bhoomi Jurisdiction Key</span>
                        <span className="font-mono font-bold text-slate-800 truncate block">
                          {selectedApp.jurisdictionKey}
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-400 font-medium block">Current Review Status</span>
                        <div className="mt-0.5">
                          <StatusBadge status={selectedApp.status} />
                        </div>
                      </div>
                    </div>

                    {/* Boundary Schedule */}
                    <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs">
                      <div className="font-bold text-slate-700 uppercase text-[10px] tracking-wider mb-2">
                        Cadastral Schedule Boundaries (Form 16)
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

                    {/* Tab Navigation Footer with 4 Application Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-200">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveModalTab("action");
                            setDecision("APPROVED");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 shadow-sm flex items-center gap-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Accept / Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveModalTab("action");
                            setDecision("REJECTED");
                          }}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shadow-sm flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Reject</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveModalTab("verify")}
                          className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 font-bold text-xs border border-amber-200 flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                          <span>Verify Application</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveModalTab("inspect")}
                          className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 shadow-md flex items-center gap-1.5"
                        >
                          <span>Inspect Documents</span>
                          <span>→</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* TAB 2: INSPECT DOCUMENTS */}
              {activeModalTab === "inspect" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-indigo-600" />
                        Uploaded Land Documents (RTC, Sale Deed, EC, Family Tree)
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Inspect citizen uploaded documents and verify their cryptographic SHA-256 integrity on IPFS.
                      </p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      {selectedApp.documents?.length || 0} Documents Attached
                    </span>
                  </div>

                  {(() => {
                    const docs = selectedApp.documents || [];
                    if (docs.length === 0) {
                      return (
                        <div className="p-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                          No supporting documents were uploaded with this registration application.
                        </div>
                      );
                    }

                    const activeDoc = docs[selectedDocIdx] || docs[0];
                    const isImage = /\.(png|jpe?g|webp)$/i.test(activeDoc.fileName);
                    const isPdf = /\.pdf$/i.test(activeDoc.fileName);

                    return (
                      <div className="space-y-5">
                        {/* Document Cards Grid - Showing 4 required actions for EVERY document */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {docs.map((d, idx) => {
                            const isCur = idx === selectedDocIdx;
                            const docIsImage = /\.(png|jpe?g|webp)$/i.test(d.fileName);
                            const docIsPdf = /\.pdf$/i.test(d.fileName);
                            const docTypeLabel =
                              d.documentType === "RTC_PAHANI"
                                ? "1. RTC / Pahani"
                                : d.documentType === "SALE_DEED"
                                ? "2. Sale Deed"
                                : d.documentType === "ENCUMBRANCE_CERT"
                                ? "3. Encumbrance Certificate (EC Form 15/16)"
                                : d.documentType === "VAMSHAVRUKSHA"
                                ? "4. Vamshavruksha (Family Tree)"
                                : `${idx + 1}. ${d.documentType}`;

                            return (
                              <div
                                key={d.id || idx}
                                className={`p-3.5 rounded-xl border transition-all ${
                                  isCur
                                    ? "bg-indigo-50/70 border-indigo-400 ring-2 ring-indigo-500/20 shadow-sm"
                                    : "bg-white border-slate-200 hover:border-slate-300"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-xs text-slate-900">{docTypeLabel}</span>
                                  </div>
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                      d.isVerified
                                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                        : "bg-amber-100 text-amber-800 border border-amber-200"
                                    }`}
                                  >
                                    {d.isVerified ? "✓ Validated" : "⚠️ Pending"}
                                  </span>
                                </div>

                                <div className="text-[11px] text-slate-600 font-medium truncate mb-1">
                                  {d.fileName}
                                </div>

                                <div className="text-[10px] text-slate-400 space-y-0.5 mb-3 font-mono">
                                  <div className="truncate">CID: {d.ipfsCID}</div>
                                  <div className="truncate">Hash: {d.sha256Hash}</div>
                                  <div>Size: {(d.fileSize / 1024).toFixed(1)} KB</div>
                                </div>

                                {/* The 4 Required Actions for EVERY Document */}
                                <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 text-[11px]">
                                  {/* Action 1: View Document */}
                                  <button
                                    type="button"
                                    onClick={() => setSelectedDocIdx(idx)}
                                    className={`px-2.5 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1 transition-colors ${
                                      isCur
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                                    }`}
                                    title="Load into the in-page document previewer below"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>View Document</span>
                                  </button>

                                  {/* Action 2: Open Image */}
                                  <a
                                    href={`/api/v1/documents/ipfs/${d.ipfsCID}?token=${encodeURIComponent(authToken)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 border transition-colors ${
                                      docIsImage
                                        ? "bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100 font-bold"
                                        : "bg-slate-50 text-slate-500 border-slate-200 hover:text-slate-700"
                                    }`}
                                    title={docIsImage ? "Open image in new tab" : "Open document in new tab"}
                                  >
                                    <ImageIcon className="w-3.5 h-3.5" />
                                    <span>Open Image</span>
                                  </a>

                                  {/* Action 3: View PDF */}
                                  <a
                                    href={`/api/v1/documents/ipfs/${d.ipfsCID}?token=${encodeURIComponent(authToken)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`px-2.5 py-1.5 rounded-lg font-semibold flex items-center justify-center gap-1 border transition-colors ${
                                      docIsPdf
                                        ? "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100 font-bold"
                                        : "bg-slate-50 text-slate-500 border-slate-200 hover:text-slate-700"
                                    }`}
                                    title={docIsPdf ? "Open PDF document in dedicated reader tab" : "View file in browser"}
                                  >
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>View PDF</span>
                                  </a>

                                  {/* Action 4: Download Document */}
                                  <a
                                    href={`/api/v1/documents/ipfs/${d.ipfsCID}?download=true&token=${encodeURIComponent(authToken)}`}
                                    download={d.fileName}
                                    className="px-2.5 py-1.5 rounded-lg font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 flex items-center justify-center gap-1 transition-colors"
                                    title="Download file directly with original filename"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>Download</span>
                                  </a>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* In-Page Live Document Previewer */}
                        <div className="p-4 bg-slate-900 rounded-xl text-white shadow-lg space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                                  Live Document Preview
                                </span>
                                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                                  {activeDoc.documentType}
                                </span>
                              </div>
                              <div className="text-sm font-bold text-white mt-0.5 truncate">{activeDoc.fileName}</div>
                            </div>

                            {/* Quick actions for current previewed document */}
                            <div className="flex items-center gap-2">
                              <a
                                href={`/api/v1/documents/ipfs/${activeDoc.ipfsCID}?token=${encodeURIComponent(authToken)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span>Full Screen Tab</span>
                              </a>
                              <a
                                href={`/api/v1/documents/ipfs/${activeDoc.ipfsCID}?download=true&token=${encodeURIComponent(authToken)}`}
                                download={activeDoc.fileName}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Download</span>
                              </a>
                            </div>
                          </div>

                          {/* Render actual image or embedded PDF */}
                          <div className="bg-slate-950 rounded-lg p-2 flex items-center justify-center min-h-[350px] max-h-[500px] overflow-auto">
                            {isImage ? (
                              <img
                                src={`/api/v1/documents/ipfs/${activeDoc.ipfsCID}?token=${encodeURIComponent(authToken)}`}
                                alt={activeDoc.fileName}
                                className="max-h-[460px] max-w-full object-contain rounded shadow"
                              />
                            ) : isPdf ? (
                              <iframe
                                src={`/api/v1/documents/ipfs/${activeDoc.ipfsCID}?token=${encodeURIComponent(authToken)}`}
                                title={activeDoc.fileName}
                                className="w-full h-[460px] rounded border border-slate-800 bg-white"
                              />
                            ) : (
                              <div className="py-12 text-center space-y-3">
                                <FileText className="w-12 h-12 text-slate-500 mx-auto" />
                                <div className="text-xs font-medium text-slate-400">{activeDoc.fileName}</div>
                                <a
                                  href={`/api/v1/documents/ipfs/${activeDoc.ipfsCID}?download=true&token=${encodeURIComponent(authToken)}`}
                                  download={activeDoc.fileName}
                                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-bold hover:bg-sky-700"
                                >
                                  <Download className="w-4 h-4" />
                                  <span>Download to View</span>
                                </a>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Modal Tab Navigation & Application Actions Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
                          <button
                            type="button"
                            onClick={() => setActiveModalTab("details")}
                            className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800 font-semibold"
                          >
                            ← Back to Details
                          </button>

                          {/* The 4 Application Actions */}
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setActiveModalTab("inspect")}
                              className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs border border-indigo-200"
                            >
                              Inspect Documents
                            </button>
                            <button
                              type="button"
                              onClick={() => setActiveModalTab("verify")}
                              className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 font-bold text-xs hover:bg-amber-100 border border-amber-200 flex items-center gap-1"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                              <span>Verify Application →</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveModalTab("action");
                                setDecision("APPROVED");
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 shadow-sm flex items-center gap-1"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>Accept / Approve</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setActiveModalTab("action");
                                setDecision("REJECTED");
                              }}
                              className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shadow-sm flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* TAB 3: VERIFY & OCR RESULTS */}
              {activeModalTab === "verify" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        OCR & Karnataka Land Document Verification Audit
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Inspect extracted cadastral parameters, Bhoomi signatures, and cross-document concordance.
                      </p>
                    </div>
                  </div>

                  {/* Bhoomi Digital Signature Status */}
                  <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Building className="w-4 h-4 text-indigo-600 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">
                          Official Government Authentication
                        </span>
                        <span className="font-bold text-slate-800">
                          {selectedApp.governmentVerificationStatus === "VERIFIED_OFFICIAL_RECORD"
                            ? "Bhoomi Portal Digital Signature Verified"
                            : "Format Screened — Statutory Registrar Verification Required"}
                        </span>
                      </div>
                    </div>
                    <div>
                      {selectedApp.governmentVerificationStatus === "VERIFIED_OFFICIAL_RECORD" ? (
                        <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Govt Verified
                        </span>
                      ) : (
                        <span className="px-2 py-1 rounded bg-amber-50 text-amber-800 text-[10px] font-bold border border-amber-200 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Manual Verification Required
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Cross-Document Consistency Audit */}
                  {(() => {
                    const bhoomiDetails = parseBhoomiDetails(selectedApp);
                    const cross = bhoomiDetails?.crossDocumentConsistency;
                    if (!cross) return null;

                    const isConsistent = cross.overallStatus === "FORMAT_VALIDATED";

                    return (
                      <div
                        className={`p-4 rounded-xl border space-y-3 ${
                          isConsistent ? "bg-emerald-50/70 border-emerald-200" : "bg-amber-50/70 border-amber-200"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <ShieldCheck className={`w-4 h-4 ${isConsistent ? "text-emerald-700" : "text-amber-700"}`} />
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                              Cross-Document Consistency Audit ({cross.documentCount || selectedApp.documents?.length || 0} Documents)
                            </h4>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isConsistent ? "bg-emerald-200 text-emerald-900" : "bg-amber-200 text-amber-900"
                            }`}
                          >
                            {isConsistent ? "✓ Consistent Bundle" : "⚠️ Review Conflicts"}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">
                              Survey Number Concordance
                            </div>
                            <div className="font-semibold text-slate-800 text-[11px] mt-0.5">
                              {cross.surveyNumberMatch ? (
                                <span className="text-emerald-700 font-bold flex items-center gap-1">
                                  <CheckCircle className="w-3.5 h-3.5" /> All documents reference Survey #{selectedApp.surveyNumber}
                                </span>
                              ) : (
                                <span className="text-rose-700 font-bold flex items-center gap-1">
                                  <AlertTriangle className="w-3.5 h-3.5" /> Survey number mismatch detected across bundle
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                            <div className="text-[10px] text-slate-400 font-semibold uppercase">
                              Owner / Lineage Concordance
                            </div>
                            <div className="font-semibold text-slate-800 text-[11px] mt-0.5">
                              {cross.ownerAlignment ? (
                                <span className="text-emerald-700 font-bold flex items-center gap-1">
                                  <CheckCircle className="w-3.5 h-3.5" /> Owner identity aligns with applicant
                                </span>
                              ) : (
                                <span className="text-amber-700 font-bold flex items-center gap-1">
                                  <AlertTriangle className="w-3.5 h-3.5" /> Verify lineage/transfers in Family Tree
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {cross.notes && cross.notes.length > 0 && (
                          <div className="text-[11px] text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 space-y-1">
                            <div className="text-[10px] font-bold text-slate-500 uppercase">
                              Cross-Check Observations:
                            </div>
                            <ul className="list-disc pl-4 space-y-0.5">
                              {cross.notes.map((note: string, i: number) => (
                                <li key={i}>{note}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Active Document OCR Validation */}
                  {(() => {
                    const docs = selectedApp.documents || [];
                    if (docs.length === 0) return null;
                    const activeDoc = docs[selectedDocIdx] || docs[0];
                    const docVal = parseDocValidation(activeDoc);

                    if (!docVal) {
                      return (
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-500 italic">
                          No structural OCR validation cache available for this document. Manual inspection recommended.
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="text-xs font-bold text-slate-800 border-b border-slate-200 pb-1">
                          Document Format Match & Legal Parameters: {activeDoc.fileName}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-white p-3 rounded-lg border border-slate-200 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">Detected Format:</span>
                            <span className="font-bold text-slate-800 block truncate">{docVal.detectedTypeLabel}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">Format Match Score:</span>
                            <span className="font-bold text-indigo-600 block">
                              {docVal.matchScore}% ({docVal.confidence} Confidence)
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">Validation Status:</span>
                            <span
                              className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                                docVal.status === "FORMAT_VALIDATED"
                                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                  : "bg-amber-100 text-amber-800 border border-amber-200"
                              }`}
                            >
                              {docVal.status === "FORMAT_VALIDATED" ? "Format Validated" : docVal.status.replace(/_/g, " ")}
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

                        {/* Structural Sections */}
                        {docVal.expectedSections && docVal.expectedSections.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                              Expected Karnataka Legal Sections:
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
                      </div>
                    );
                  })()}

                  {/* Navigation Footer */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setActiveModalTab("inspect")}
                      className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800 font-semibold"
                    >
                      ← Back to Documents
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveModalTab("inspect")}
                        className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 font-bold text-xs border border-indigo-200"
                      >
                        Inspect Documents
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModalTab("action");
                          setDecision("APPROVED");
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 shadow-sm flex items-center gap-1"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Accept / Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveModalTab("action");
                          setDecision("REJECTED");
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 shadow-sm flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveModalTab("action")}
                        className="px-4 py-2 rounded-lg bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 shadow-md flex items-center gap-1.5"
                      >
                        <span>Proceed to Decision</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: APPROVE / REJECT (ACTION) */}
              {activeModalTab === "action" && (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-1 flex items-center justify-between">
                    <span>Sub-Registrar Decision & Blockchain Authorization</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      Current Status: {selectedApp.status}
                    </span>
                  </div>

                  {/* Physical & Cadastral Verification Checklist */}
                  <div className="space-y-2 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <div className="font-semibold text-slate-800 mb-1">Mandatory Registrar Attestation:</div>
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
                      <span>Inspected uploaded Karnataka Land Document Bundle (RTC, Sale Deed, EC, Family Tree) and verified cryptographic SHA-256 hashes on IPFS</span>
                    </label>
                  </div>

                  {/* Decision Selection Buttons */}
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-700">Registrar Decision *</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setDecision("APPROVED")}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          decision === "APPROVED"
                            ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-500"
                            : "bg-white border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-emerald-800 text-xs">
                          <CheckCircle className="w-4 h-4 text-emerald-600" />
                          <span>APPROVE</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Commits parcel to blockchain smart contract and marks title verified.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDecision("REJECTED")}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          decision === "REJECTED"
                            ? "bg-rose-50 border-rose-400 ring-2 ring-rose-500"
                            : "bg-white border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-rose-800 text-xs">
                          <XCircle className="w-4 h-4 text-rose-600" />
                          <span>REJECT</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Declines registration. Requires a rejection reason. Not available for sale.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDecision("FLAGGED_FOR_INVESTIGATION")}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          decision === "FLAGGED_FOR_INVESTIGATION"
                            ? "bg-amber-50 border-amber-400 ring-2 ring-amber-500"
                            : "bg-white border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold text-amber-800 text-xs">
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                          <span>FLAG FOR SURVEY</span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Routes for physical ground inspection by Revenue Surveyor.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Justification / Remarks textarea */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {decision === "REJECTED" ? (
                        <span className="text-rose-700 font-bold">
                          Formal Rejection Reason * (Required — Citizen will receive this in their notification)
                        </span>
                      ) : (
                        <span>Official Attestation Remarks / Justification *</span>
                      )}
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={
                        decision === "REJECTED"
                          ? "State specific rejection reason (e.g. Survey number 154*11 does not match the attached Form 15 EC boundary schedule. Please upload the rectified RTC)."
                          : "e.g. Cadastral survey boundaries verified against Bhoomi revenue map. Title Deed authenticated on IPFS with zero encumbrance."
                      }
                      className={`w-full px-3 py-2 text-xs rounded-lg border focus:outline-none focus:ring-2 ${
                        decision === "REJECTED" && !reason.trim()
                          ? "border-rose-400 focus:ring-rose-500 bg-rose-50/20"
                          : "border-slate-300 focus:ring-indigo-500"
                      }`}
                    />
                  </div>

                  {/* Notice banner */}
                  <div
                    className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                      decision === "APPROVED"
                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        : decision === "REJECTED"
                        ? "bg-rose-50 text-rose-800 border border-rose-200"
                        : "bg-amber-50 text-amber-800 border border-amber-200"
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>
                      {decision === "APPROVED"
                        ? "Approval creates an on-chain blockchain transaction and enables marketplace visibility for registered buyers."
                        : decision === "REJECTED"
                        ? "Rejection permanently halts this application. A property record will NOT be created and cannot be listed for sale."
                        : "Flagging routes the application for field survey before any final determination."}
                    </span>
                  </div>

                  {/* Form Submission Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setActiveModalTab("verify")}
                      className="px-3 py-1.5 text-xs text-slate-600 hover:text-slate-800 font-semibold"
                    >
                      ← Back to Verification
                    </button>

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
                        className={`px-5 py-2 rounded-lg font-bold text-xs text-white shadow-md transition-all disabled:opacity-50 flex items-center gap-1.5 ${
                          decision === "APPROVED"
                            ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
                            : decision === "REJECTED"
                            ? "bg-rose-600 hover:bg-rose-700 shadow-rose-600/30"
                            : "bg-amber-600 hover:bg-amber-700 shadow-amber-600/30"
                        }`}
                      >
                        {submitting
                          ? "Processing Transaction..."
                          : decision === "APPROVED"
                          ? "Authorize & Commit to Ledger"
                          : decision === "REJECTED"
                          ? "Confirm Rejection & Notify Citizen"
                          : "Submit Flag for Investigation"}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
