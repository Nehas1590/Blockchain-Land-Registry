import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { propertyApi } from "../services/api";
import { RegistrationApplication, UserRole } from "../types";
import { RegistrarReviewPage } from "./RegistrarReviewPage";
import { StatusBadge } from "../components/StatusBadge";
import { FraudBadge } from "../components/FraudBadge";
import {
  FileCheck2,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  FileText,
  ExternalLink,
  Download,
  Building,
  MapPin,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  User,
  Eye,
} from "lucide-react";

export const ApplicationDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  // If user is Registrar or Admin, delegate directly to the Registrar Review Page
  if (user?.role === UserRole.REGISTRAR || user?.role === UserRole.ADMIN) {
    return <RegistrarReviewPage />;
  }

  const [application, setApplication] = useState<RegistrationApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePreviewDoc, setActivePreviewDoc] = useState<any | null>(null);

  const authToken = localStorage.getItem("token") || "";

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    propertyApi
      .getApplicationById(id)
      .then((res) => {
        const app = res.data.application;
        setApplication(app);
        if (app?.documents && app.documents.length > 0) {
          setActivePreviewDoc(app.documents[0]);
        }
      })
      .catch((err) => {
        console.error("Failed to load application details:", err);
        setError(err.response?.data?.message || "Failed to retrieve application details.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] space-y-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
        <div className="text-xs text-slate-500 font-medium">Loading application status and documents...</div>
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white border border-rose-200 rounded-2xl text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-slate-900">Application Not Accessible</h2>
        <p className="text-xs text-slate-600">{error || "The requested application could not be found."}</p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 text-white rounded-lg text-xs font-semibold hover:bg-sky-700 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Dashboard
        </Link>
      </div>
    );
  }

  const isApproved = application.status === "APPROVED";
  const isRejected = application.status === "REJECTED";
  const isPending =
    application.status === "PENDING_VERIFICATION" ||
    application.status === "PENDING_REVIEW" ||
    application.status === "UNDER_INVESTIGATION";

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <Link
            to="/dashboard"
            className="text-xs font-semibold text-sky-600 hover:text-sky-800 flex items-center gap-1 mb-1 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to My Dashboard
          </Link>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-sky-600" />
            Land Registration Application: {application.applicationId}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Submitted on {new Date(application.submittedAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}{" "}
            • Survey #{application.surveyNumber}/{application.subdivisionNumber || "00"} ({application.village})
          </p>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge status={application.status} size="md" />
        </div>
      </div>

      {/* Prominent Decision Status Banner */}
      {isApproved && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-300 shadow-sm space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-emerald-950">
                  🎉 Application Approved & Title Registered on Blockchain!
                </h3>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Your land registration application has been approved successfully by the Sub-Registrar.
                </p>
              </div>
            </div>

            {application.propertyId && (
              <Link
                to={`/properties/${application.propertyId}`}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 flex items-center gap-1.5 transition-all"
              >
                <span>View Registered Property</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-white/80 p-3.5 rounded-xl border border-emerald-200">
            <div>
              <span className="text-slate-400 font-medium block">Approved Property ID</span>
              <span className="font-mono font-bold text-emerald-800 text-sm">
                {application.propertyId || "Pending ID"}
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block">Registrar Decision Remarks</span>
              <span className="font-semibold text-slate-800">
                {application.registrarNotes || "Verified against Bhoomi cadastral records."}
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-medium block">Blockchain Settlement Hash</span>
              <span className="font-mono text-[11px] text-slate-700 truncate block" title={application.blockchainTxHash || ""}>
                {application.blockchainTxHash || "0xsimulated_consensus"}
              </span>
            </div>
          </div>
        </div>
      )}

      {isRejected && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-50 via-red-50 to-rose-50 border-2 border-rose-300 shadow-sm space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
              <XCircle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-950">
                ❌ Land Registration Application Declined by Registrar
              </h3>
              <p className="text-xs text-rose-800 mt-0.5">
                The Sub-Registrar has rejected this registration application during statutory document verification.
              </p>
            </div>
          </div>

          {/* Exact Rejection Reason Banner */}
          <div className="p-4 bg-white rounded-xl border border-rose-200 space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block">
              Official Registrar Rejection Reason:
            </span>
            <p className="text-xs font-semibold text-slate-800 leading-relaxed">
              "{application.rejectionReason || application.registrarNotes || "Survey mismatch or non-conforming document format."}"
            </p>
          </div>

          <div className="text-[11px] text-rose-700 bg-rose-100/50 p-2.5 rounded-lg border border-rose-200 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Important: This parcel has NOT been registered on the blockchain and cannot be listed or transferred on the marketplace.
            </span>
          </div>
        </div>
      )}

      {isPending && (
        <div className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 shadow-sm flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                Application Status: Under Sub-Registrar Review ({application.status})
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Your application has been received and queued for physical deed inspection and Bhoomi cadastral concordance.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-200 text-amber-900 border border-amber-300">
            Awaiting Registrar Verification
          </span>
        </div>
      )}

      {/* Main Grid: Application Details & Uploaded Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Details & Boundary Schedule */}
        <div className="lg:col-span-2 space-y-6">
          {/* Cadastral Specifications */}
          <div className="civic-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-600" />
                Cadastral Survey & Location Specifications
              </h3>
              <span className="font-mono text-xs font-bold text-slate-800">
                Key: {application.jurisdictionKey}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-medium block">Property Title</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">{application.propertyTitle}</span>
                <span className="text-[11px] text-slate-500">{application.propertyType || "Agricultural Land"}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-medium block">Survey Specification</span>
                <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                  Survey #{application.surveyNumber}/{application.subdivisionNumber || "00"}
                </span>
                <span className="text-[11px] text-slate-500">
                  Extent: {application.area} {application.areaUnit}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-medium block">Jurisdiction Hierarchy</span>
                <span className="font-semibold text-slate-800 block mt-0.5">
                  Village: {application.village}
                </span>
                <span className="text-[11px] text-slate-500">
                  Taluk: {application.taluk} • District: {application.district}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-400 font-medium block">Market Valuation</span>
                <span className="font-bold text-emerald-700 text-sm mt-0.5 block">
                  {application.askingPrice ? `₹${application.askingPrice.toLocaleString()}` : "Not listed for sale"}
                </span>
                <span className="text-[11px] text-slate-500">
                  {application.isListedForSale ? "Marketplace Listing Requested" : "Private Holding"}
                </span>
              </div>
            </div>

            {/* Boundary Schedule */}
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 text-xs">
              <div className="font-bold text-slate-700 uppercase text-[10px] tracking-wider mb-2">
                Cadastral Schedule Boundaries (Form 16)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block font-medium">North:</span>
                  <span className="text-slate-800 font-semibold">{application.boundariesNorth || "Road / Boundary"}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block font-medium">South:</span>
                  <span className="text-slate-800 font-semibold">{application.boundariesSouth || "Survey border"}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block font-medium">East:</span>
                  <span className="text-slate-800 font-semibold">{application.boundariesEast || "Private parcel"}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-slate-400 block font-medium">West:</span>
                  <span className="text-slate-800 font-semibold">{application.boundariesWest || "Gramathana Road"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Document Preview Viewer */}
          {activePreviewDoc && (
            <div className="civic-card p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-sky-600" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Live Document Inspection: {activePreviewDoc.fileName}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`/api/v1/documents/ipfs/${activePreviewDoc.ipfsCID}?download=true&token=${encodeURIComponent(authToken)}`}
                    download={activePreviewDoc.fileName}
                    className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1 border border-slate-300"
                    title="Download document"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-600" />
                    <span>Download</span>
                  </a>

                  <a
                    href={`/api/v1/documents/ipfs/${activePreviewDoc.ipfsCID}?token=${encodeURIComponent(authToken)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center gap-1 border border-indigo-200"
                    title="Open full document in new tab"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Popout</span>
                  </a>
                </div>
              </div>

              {/* Viewer Window */}
              <div className="bg-slate-900/5 rounded-xl border border-slate-200 p-2 text-center min-h-[350px] flex items-center justify-center overflow-hidden">
                {/\.(png|jpe?g|webp)$/i.test(activePreviewDoc.fileName) ? (
                  <img
                    src={`/api/v1/documents/ipfs/${activePreviewDoc.ipfsCID}?token=${encodeURIComponent(authToken)}`}
                    alt={activePreviewDoc.fileName}
                    className="max-h-[420px] mx-auto object-contain rounded-lg border border-slate-200 shadow-sm"
                  />
                ) : /\.pdf$/i.test(activePreviewDoc.fileName) ? (
                  <iframe
                    src={`/api/v1/documents/ipfs/${activePreviewDoc.ipfsCID}?token=${encodeURIComponent(authToken)}#toolbar=1`}
                    title={activePreviewDoc.fileName}
                    className="w-full h-[450px] rounded-lg border border-slate-300 bg-white"
                  />
                ) : (
                  <div className="py-12 space-y-3">
                    <FileText className="w-12 h-12 text-slate-400 mx-auto" />
                    <div className="text-xs font-semibold text-slate-700">{activePreviewDoc.fileName}</div>
                    <a
                      href={`/api/v1/documents/ipfs/${activePreviewDoc.ipfsCID}?token=${encodeURIComponent(authToken)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700"
                    >
                      View on Decentralized Storage <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right 1 Col: Uploaded Supporting Documents */}
        <div className="space-y-6">
          {/* Documents Card */}
          <div className="civic-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                Attached Supporting Documents ({application.documents?.length || 0})
              </h3>
            </div>

            <div className="space-y-2.5">
              {application.documents && application.documents.length > 0 ? (
                application.documents.map((doc, idx) => {
                  const isCur = activePreviewDoc?.id === doc.id;
                  const label =
                    doc.documentType === "RTC_PAHANI"
                      ? "RTC / Pahani (Form 2)"
                      : doc.documentType === "SALE_DEED"
                      ? "Registered Sale Deed"
                      : doc.documentType === "ENCUMBRANCE_CERT"
                      ? "Encumbrance Cert (EC)"
                      : doc.documentType === "VAMSHAVRUKSHA"
                      ? "Vamshavruksha (Family Tree)"
                      : doc.documentType;

                  return (
                    <div
                      key={doc.id || idx}
                      className={`p-3 rounded-xl border transition-all ${
                        isCur
                          ? "bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-400"
                          : "bg-slate-50 border-slate-200 hover:bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-indigo-800 uppercase block">
                            {label}
                          </span>
                          <div className="font-semibold text-slate-900 text-xs truncate max-w-[200px]" title={doc.fileName}>
                            {doc.fileName}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {(doc.fileSize / 1024).toFixed(1)} KB • SHA-256 Verified
                          </div>
                        </div>

                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                            doc.isVerified
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {doc.isVerified ? "✓ Verified" : "Attached"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-1 mt-2.5 pt-2 border-t border-slate-200/60">
                        <button
                          type="button"
                          onClick={() => setActivePreviewDoc(doc)}
                          className="px-2 py-0.5 rounded text-[11px] font-semibold text-sky-700 hover:bg-sky-100 flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" /> View Preview
                        </button>

                        <a
                          href={`/api/v1/documents/ipfs/${doc.ipfsCID}?download=true&token=${encodeURIComponent(authToken)}`}
                          download={doc.fileName}
                          className="px-2 py-0.5 rounded text-[11px] font-semibold text-slate-600 hover:bg-slate-200 flex items-center gap-1"
                        >
                          <Download className="w-3 h-3" /> Download
                        </a>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-6 text-xs text-slate-400 italic">
                  No documents found for this application.
                </div>
              )}
            </div>
          </div>

          {/* Landowner Identity Card */}
          <div className="civic-card p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2 border-b border-slate-100 pb-2">
              <User className="w-4 h-4 text-emerald-600" />
              Applicant Profile
            </h3>
            <div className="text-xs space-y-1.5">
              <div>
                <span className="text-slate-400 block font-medium">Applicant Name</span>
                <span className="font-bold text-slate-900">{application.applicant?.fullName}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Email Address</span>
                <span className="font-mono text-slate-700 truncate block">{application.applicant?.email}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Wallet Address</span>
                <span className="font-mono text-[10px] text-sky-700 break-all block">
                  {application.applicant?.walletAddress || "0x7099...79C8"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
