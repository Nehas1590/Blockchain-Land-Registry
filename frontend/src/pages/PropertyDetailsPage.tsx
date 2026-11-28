import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { propertyApi, transferApi } from "../services/api";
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

          <Link
            to="/disputes"
            className="px-3.5 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Scale className="w-4 h-4" />
            Raise Dispute
          </Link>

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
    </div>
  );
};
