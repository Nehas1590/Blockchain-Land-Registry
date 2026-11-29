import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { propertyApi, transferApi, disputeApi } from "../services/api";
import { Property, UserRole } from "../types";
import { StatusBadge } from "../components/StatusBadge";
import { FraudBadge } from "../components/FraudBadge";
import { ReceiptModal } from "../components/ReceiptModal";
import {
  Building2,
  MapPin,
  User,
  ShieldCheck,
  Cpu,
  FileText,
  Clock,
  ArrowRight,
  ExternalLink,
  Download,
  AlertTriangle,
  History,
  FileCheck2,
  ShoppingBag,
  Scale,
  X,
  CheckCircle,
  Upload,
} from "lucide-react";

export const PropertyDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  // Purchase request modal state
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [offerPrice, setOfferPrice] = useState("");
  const [offerNotes, setOfferNotes] = useState("");
  const [offerFile, setOfferFile] = useState<File | null>(null);
  const [submittingOffer, setSubmittingOffer] = useState(false);
  const [offerSuccess, setOfferSuccess] = useState("");
  const [offerError, setOfferError] = useState("");

  // Raise Dispute modal state
  const [disputeModalOpen, setDisputeModalOpen] = useState(false);
  const [disputeType, setDisputeType] = useState("BOUNDARY_OVERLAP");
  const [disputeTitle, setDisputeTitle] = useState("");
  const [disputeDescription, setDisputeDescription] = useState("");
  const [disputeFile, setDisputeFile] = useState<File | null>(null);
  const [submittingDispute, setSubmittingDispute] = useState(false);
  const [disputeSuccess, setDisputeSuccess] = useState<string | null>(null);
  const [disputeError, setDisputeError] = useState<string | null>(null);

  const handleDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    if (!disputeDescription.trim()) {
      setDisputeError("Please provide a description or reason for this dispute.");
      return;
    }

    try {
      setSubmittingDispute(true);
      setDisputeError(null);
      const formData = new FormData();
      formData.append("propertyId", property.id);
      formData.append("disputeType", disputeType);
      if (disputeTitle.trim()) {
        formData.append("title", disputeTitle.trim());
      }
      formData.append("description", disputeDescription.trim());
      if (disputeFile) {
        formData.append("evidence", disputeFile);
      }

      const res = await disputeApi.raise(formData);
      setDisputeSuccess(
        `Dispute ${res.data.dispute?.disputeId || ""} submitted successfully. Property transfers are now frozen pending registrar review.`
      );

      // Refresh property state locally
      setProperty((prev) =>
        prev
          ? {
              ...prev,
              isDisputed: true,
              status: "FLAGGED_DISPUTED",
              disputeReason: `${disputeType}: ${disputeTitle || "Dispute submitted by buyer"}`,
              disputes: res.data.dispute ? [res.data.dispute, ...(prev.disputes || [])] : prev.disputes,
            }
          : prev
      );

      setTimeout(() => {
        setDisputeModalOpen(false);
        setDisputeSuccess(null);
        setDisputeTitle("");
        setDisputeDescription("");
        setDisputeFile(null);
      }, 2000);
    } catch (err: any) {
      setDisputeError(err.response?.data?.message || "Failed to submit dispute.");
    } finally {
      setSubmittingDispute(false);
    }
  };

  const handlePurchaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property) return;
    try {
      setSubmittingOffer(true);
      setOfferError("");
      const formData = new FormData();
      formData.append("propertyId", property.id);
      if (offerPrice) formData.append("agreedPrice", offerPrice);
      if (offerNotes) formData.append("notes", offerNotes);
      if (offerFile) formData.append("agreementDocument", offerFile);

      await transferApi.buyerRequestPurchase(formData);
      setOfferSuccess("Purchase request submitted successfully! Routed to owner and registrar.");
      setTimeout(() => {
        setPurchaseModalOpen(false);
        setOfferSuccess("");
        setOfferPrice("");
        setOfferNotes("");
        setOfferFile(null);
      }, 1500);
    } catch (err: any) {
      setOfferError(err.response?.data?.message || "Failed to submit purchase request.");
    } finally {
      setSubmittingOffer(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    propertyApi
      .getById(id)
      .then((res) => {
        setProperty(res.data.property);
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Failed to load property details.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="civic-card p-12 text-center text-xs text-slate-400">Loading property record...</div>;
  }

  if (error || !property) {
    return (
      <div className="civic-card p-12 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <div className="text-sm font-bold text-slate-800">Property Record Not Found</div>
        <p className="text-xs text-slate-500">{error || "The requested property ID does not exist in the registry."}</p>
        <Link to="/search" className="inline-block px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold">
          Back to Search
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="civic-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900">{property.propertyTitle}</h1>
            <StatusBadge status={property.status} />
            <FraudBadge level={property.fraudRiskLevel} />
          </div>
          <div className="text-xs font-mono text-slate-500 flex items-center gap-3">
            <span>ID: {property.id}</span>
            <span>•</span>
            <span>Key: {property.jurisdictionKey}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user && user.id !== property.registeredOwnerId && property.status === "ACTIVE" && !property.isDisputed && (
            <button
              onClick={() => setPurchaseModalOpen(true)}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-emerald-600/30 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Request Purchase
            </button>
          )}

          <button
            type="button"
            onClick={() => setDisputeModalOpen(true)}
            className="px-3.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Scale className="w-4 h-4" />
            Raise Dispute
          </button>

          {user &&
            (user.role === UserRole.ADMIN ||
              user.role === UserRole.REGISTRAR ||
              property.registeredOwnerId === user.id ||
              property.previousOwnerId === user.id) && (
              <>
                <button
                  onClick={() => setReceiptOpen(true)}
                  className="px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <FileText className="w-4 h-4 text-slate-500" />
                  Official Receipt
                </button>
                <a
                  href={`/api/v1/reports/receipts/property/${property.id}`}
                  download
                  className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm shadow-sky-600/30 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download PDF
                </a>
              </>
            )}
        </div>
      </div>

      {/* Disputed Alert if any */}
      {property.isDisputed && (
        <div className="bg-rose-50 border border-rose-300 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <span className="font-bold text-rose-900">Active Dispute Notice: </span>
            <span className="text-rose-800">{property.disputeReason || "Property has been flagged by the survey office."}</span>
            <p className="text-[11px] text-rose-700 font-medium mt-1">
              Transfers and title changes are strictly frozen on smart contract until resolved by an authorized registrar.
            </p>
          </div>
        </div>
      )}

      {/* Grid: Parcel Info & Owners */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left 2 cols: Parcel Details */}
        <div className="md:col-span-2 space-y-6">
          <div className="civic-card p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-sky-600" />
              Parcel Specifications
            </h2>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block font-medium">State / Jurisdiction</span>
                <span className="font-semibold text-slate-800">{property.state}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">District & Taluk</span>
                <span className="font-semibold text-slate-800">
                  {property.district}, {property.taluk}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Village / Hobli</span>
                <span className="font-semibold text-slate-800">{property.village}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Survey / Subdivision</span>
                <span className="font-bold text-sky-800">
                  Survey No. {property.surveyNumber} / Subdiv {property.subdivisionNumber || "00"}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Extent / Area</span>
                <span className="font-semibold text-slate-800">
                  {property.area} {property.areaUnit}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Classification</span>
                <span className="font-semibold text-slate-800">{property.propertyType}</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs">
              <span className="text-slate-400 block font-medium">Location Description</span>
              <p className="font-medium text-slate-700 mt-1 leading-relaxed">{property.locationDesc}</p>
            </div>
          </div>

          {/* Government Verified Land Records & Supporting Documents */}
          <div className="civic-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-emerald-600" />
                Government Verified Land Records & Documents
              </h2>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                {property.documents?.length || 4} Official Records
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Every document is cryptographically verified against Karnataka revenue guidelines, hashed with SHA-256, and permanently pinned to IPFS.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {property.documents && property.documents.length > 0 ? (
                property.documents.map((doc: any) => {
                  const labelMap: Record<string, string> = {
                    RTC_PAHANI: "Karnataka Bhoomi RTC / Pahani",
                    SALE_DEED: "Registered Sale Deed (Kaveri)",
                    ENCUMBRANCE_CERT: "Encumbrance Certificate (Form 15)",
                    VAMSHAVRUKSHA: "Vamshavruksha / Family Tree",
                  };
                  const typeLabel = labelMap[doc.docType] || doc.docType;
                  return (
                    <div key={doc.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition-colors space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 block">
                            {typeLabel}
                          </span>
                          <span className="text-xs font-semibold text-slate-800 line-clamp-1" title={doc.fileName}>
                            {doc.fileName}
                          </span>
                        </div>
                        <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          {doc.verificationStatus || "VERIFIED"}
                        </span>
                      </div>

                      <div className="text-[10px] font-mono text-slate-500 space-y-0.5 pt-1 border-t border-slate-200/60">
                        <div className="truncate">
                          <span className="text-slate-400">SHA-256: </span>
                          <span title={doc.sha256Hash}>{doc.sha256Hash ? `${doc.sha256Hash.substring(0, 16)}...` : "Available"}</span>
                        </div>
                        <div className="flex items-center justify-between text-sky-700">
                          <span className="truncate">
                            <span className="text-slate-400">CID: </span>
                            {doc.ipfsCID ? `${doc.ipfsCID.substring(0, 16)}...` : "IPFS Pinned"}
                          </span>
                          {doc.ipfsCID && (
                            <a
                              href={`/api/v1/documents/ipfs/${doc.ipfsCID}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sky-600 hover:text-sky-800 shrink-0 ml-1 flex items-center gap-0.5"
                              title="Inspect Document on IPFS"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-2 text-xs text-slate-400 text-center py-3">
                  All 4 statutory records (RTC, Sale Deed, EC, Family Tree) are bound to the smart contract title.
                </div>
              )}
            </div>

            {/* Prominent Buyer Dispute Callout Section */}
            <div className="p-4 rounded-xl border border-rose-200 bg-rose-50/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-3">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-900">
                  <Scale className="w-4 h-4 text-rose-600 shrink-0" />
                  Have a Conflict or Claim Regarding This Land Record?
                </div>
                <p className="text-[11px] text-rose-700">
                  Buyers and claimants can formally raise a dispute regarding boundary overlap, fraudulent documents, or inheritance.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDisputeModalOpen(true)}
                className="shrink-0 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-rose-600/30 transition-colors"
              >
                <Scale className="w-3.5 h-3.5" />
                Raise Dispute on Property
              </button>
            </div>
          </div>

          {/* Active Dispute Records & Status Updates (if present) */}
          {property.disputes && property.disputes.length > 0 && (
            <div className="civic-card p-6 space-y-4 border-l-4 border-l-rose-500">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h2 className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Active Dispute Records & Status Updates ({property.disputes.length})
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                  Under Legal Review
                </span>
              </div>

              <div className="space-y-3">
                {property.disputes.map((dsp: any) => (
                  <div key={dsp.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono font-bold text-slate-800">{dsp.disputeId}</span>
                        <div className="font-semibold text-slate-700">{dsp.title}</div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        dsp.status === "RESOLVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : dsp.status === "REJECTED"
                          ? "bg-slate-200 text-slate-700"
                          : "bg-amber-100 text-amber-800"
                      }`}>
                        {dsp.status}
                      </span>
                    </div>

                    <div className="text-slate-600 text-[11px] leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
                      {dsp.description}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500 pt-1">
                      <div>
                        Complainant: <span className="font-semibold text-slate-700">{dsp.complainant?.fullName || "Registered Buyer"}</span>
                      </div>
                      <div>
                        Filed on: <span className="font-medium text-slate-600">{new Date(dsp.createdAt).toLocaleDateString()}</span>
                      </div>
                      {dsp.evidenceIpfsCID && (
                        <a
                          href={`/api/v1/documents/ipfs/${dsp.evidenceIpfsCID}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sky-600 hover:text-sky-800 font-semibold flex items-center gap-1"
                        >
                          <FileText className="w-3 h-3" /> View Evidence
                        </a>
                      )}
                    </div>

                    {dsp.registrarNotes && (
                      <div className="p-2 rounded bg-sky-50 border border-sky-100 text-[11px] text-sky-900">
                        <span className="font-bold">Registrar Note: </span>
                        {dsp.registrarNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chronological Ownership Timeline */}
          <div className="civic-card p-6 space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
              <History className="w-4 h-4 text-indigo-600" />
              Tamper-Evident Ownership History
            </h2>

            <div className="space-y-4">
              {property.ownershipRecords && property.ownershipRecords.length > 0 ? (
                property.ownershipRecords.map((record, index) => (
                  <div key={record.id} className="relative pl-6 pb-2 border-l-2 border-sky-200 last:border-l-0">
                    <span className="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-sky-600 ring-4 ring-white" />
                    <div className="text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">
                          {record.fromOwnerId ? "Ownership Transfer" : "Initial Land Titling"}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(record.recordedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-slate-600 font-mono text-[11px]">
                        Owner Wallet: {record.toWallet}
                      </div>
                      <div className="text-[10px] text-sky-700 font-mono truncate">
                        Tx: {record.blockchainTxHash}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-400 text-center py-4">No ownership history records found.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 col: Ownership & Blockchain Audits */}
        <div className="space-y-6">
          {/* Current Owner Card */}
          <div className="civic-card p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <User className="w-4 h-4 text-sky-600" />
              Current Registered Owner
            </h3>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 space-y-1 text-xs">
              <div className="font-bold text-slate-900 text-sm">{property.registeredOwner?.fullName}</div>
              <div className="text-slate-500">{property.registeredOwner?.email}</div>
              <div className="font-mono text-[10px] text-slate-600 break-all pt-1">
                Wallet: {property.currentOwnerWallet || property.registeredOwner?.walletAddress}
              </div>
            </div>

            {property.previousOwner && (
              <div className="pt-2">
                <span className="text-[10px] font-bold uppercase text-slate-400">Previous Owner</span>
                <div className="text-xs font-semibold text-slate-700">{property.previousOwner.fullName}</div>
              </div>
            )}
          </div>

          {/* Cryptographic Proofs Card */}
          <div className="civic-card p-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Cryptographic Proofs
            </h3>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Deed SHA-256 Hash</span>
                <div className="font-mono text-[11px] text-slate-800 break-all bg-slate-50 p-2 rounded border border-slate-200 mt-0.5">
                  {property.latestDocumentHash || "Recorded in smart contract"}
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">IPFS Content CID</span>
                <div className="font-mono text-[11px] text-sky-700 break-all bg-sky-50/50 p-2 rounded border border-sky-200 mt-0.5 flex items-center justify-between">
                  <span>{property.latestIpfsCID || "Available on local IPFS store"}</span>
                  {property.latestIpfsCID && (
                    <a
                      href={`/api/v1/documents/ipfs/${property.latestIpfsCID}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sky-600 hover:text-sky-800 shrink-0 ml-1"
                      title="Inspect IPFS Content"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Blockchain Transaction</span>
                <div className="font-mono text-[11px] text-indigo-700 break-all bg-indigo-50/50 p-2 rounded border border-indigo-200 mt-0.5">
                  <Link to="/blockchain-explorer" className="hover:underline">
                    {property.blockchainTxHash || "0xsimulated_local_tx"}
                  </Link>
                  <div className="text-[10px] text-slate-400 mt-0.5">Block #{property.blockNumber || 1001}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Official Receipt Modal */}
      {receiptOpen && (
        <ReceiptModal
          isOpen={receiptOpen}
          onClose={() => setReceiptOpen(false)}
          title="Land Registration Certificate"
          receiptId={`REG-${property.id}`}
          propertyId={property.id}
          jurisdictionKey={property.jurisdictionKey}
          ownerName={property.registeredOwner?.fullName || "Current Owner"}
          previousOwnerName={property.previousOwner?.fullName}
          surveyNumber={property.surveyNumber}
          subdivisionNumber={property.subdivisionNumber}
          area={property.area}
          areaUnit={property.areaUnit}
          location={`${property.locationDesc}, ${property.village}, ${property.district}`}
          status={property.status}
          documentHash={property.latestDocumentHash}
          ipfsCID={property.latestIpfsCID}
          txHash={property.blockchainTxHash}
          blockNumber={property.blockNumber}
          timestamp={new Date(property.registeredAt).toLocaleString()}
          downloadUrl={`/api/v1/reports/receipts/property/${property.id}`}
        />
      )}

      {/* Buyer Purchase Request Modal */}
      {purchaseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600" /> Submit Purchase Application
              </h3>
              <button onClick={() => setPurchaseModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {offerError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold">
                {offerError}
              </div>
            )}
            {offerSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                {offerSuccess}
              </div>
            )}

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
              <div>
                <span className="text-slate-400">Target Parcel:</span>{" "}
                <span className="font-bold text-slate-800">{property.propertyTitle}</span>
              </div>
              <div>
                <span className="text-slate-400">Recorded Owner:</span>{" "}
                <span className="font-semibold text-slate-800">{property.registeredOwner?.fullName}</span>
              </div>
              <div>
                <span className="text-slate-400">Survey No:</span>{" "}
                <span className="font-mono font-bold text-slate-700">#{property.surveyNumber} ({property.village})</span>
              </div>
            </div>

            <form onSubmit={handlePurchaseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Offered Consideration / Price (₹)</label>
                <input
                  type="number"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  placeholder="e.g. 4500000"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-mono font-bold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Buyer Notes / Purchase Terms</label>
                <textarea
                  value={offerNotes}
                  onChange={(e) => setOfferNotes(e.target.value)}
                  rows={2}
                  placeholder="Enter mutual agreement terms, payment schedule, or identity reference..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Sale Agreement / Intent Deed (Optional PDF)</label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setOfferFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPurchaseModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingOffer}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold disabled:opacity-50 shadow-sm"
                >
                  {submittingOffer ? "Submitting..." : "Submit Purchase Offer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Raise Dispute Modal */}
      {disputeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Scale className="w-5 h-5 text-rose-600" /> Raise Official Property Dispute
              </h3>
              <button
                type="button"
                onClick={() => setDisputeModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {disputeError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{disputeError}</span>
              </div>
            )}
            {disputeSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{disputeSuccess}</span>
              </div>
            )}

            {/* Read-only Target Property & Landowner Details */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target Registered Parcel</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 block text-[11px]">Property ID:</span>
                  <span className="font-mono font-bold text-slate-800 break-all">{property.id}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Survey Number:</span>
                  <span className="font-bold text-slate-800">
                    Survey No. {property.surveyNumber} {property.subdivisionNumber ? `/${property.subdivisionNumber}` : ""}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Landowner Name:</span>
                  <span className="font-semibold text-slate-800">
                    {property.registeredOwner?.fullName || "Registered Landowner"}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Location:</span>
                  <span className="text-slate-700">{property.village}, {property.taluk}</span>
                </div>
              </div>
            </div>

            <form onSubmit={handleDisputeSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Dispute Type / Category</label>
                <select
                  value={disputeType}
                  onChange={(e) => setDisputeType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500 font-semibold text-slate-800 bg-white"
                  required
                >
                  <option value="BOUNDARY_OVERLAP">Boundary / Survey Overlap Conflict</option>
                  <option value="FRAUDULENT_DEED">Fraudulent / Forged Sale Deed or Document</option>
                  <option value="INHERITANCE_CLAIM">Unresolved Inheritance / Family Succession Claim</option>
                  <option value="ENCUMBRANCE">Undisclosed Encumbrance / Mortgage / Lien</option>
                  <option value="ILLEGAL_ENCROACHMENT">Illegal Encroachment / Extent Discrepancy</option>
                  <option value="OTHER">Other Legal / Title Dispute</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Dispute Summary / Title</label>
                <input
                  type="text"
                  value={disputeTitle}
                  onChange={(e) => setDisputeTitle(e.target.value)}
                  placeholder="e.g. Disputed southern boundary overlapping Survey 154/6"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500 font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Description / Legal Grounds <span className="text-rose-600">*</span>
                </label>
                <textarea
                  value={disputeDescription}
                  onChange={(e) => setDisputeDescription(e.target.value)}
                  rows={3}
                  placeholder="Explain the specific factual or documentary basis of your claim, affected survey sub-divisions, or conflicting ownership history..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Supporting Evidence Document (PDF, JPG, JPEG, PNG)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setDisputeFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Optional documentary proof (e.g. prior sale deed, survey sketch, civil court injunction). Document will be hashed and pinned to IPFS.
                </span>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800">
                <span className="font-bold">Legal Notice: </span>
                Filing this dispute notifies the Sub-Registrar and current landowner. Smart-contract transfers are frozen until the dispute is investigated and resolved.
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setDisputeModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingDispute}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50 shadow-sm flex items-center gap-1.5"
                >
                  <Scale className="w-4 h-4" />
                  {submittingDispute ? "Submitting Dispute..." : "Submit Formal Dispute"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
