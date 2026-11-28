import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { UserRole, OwnershipTransferRequest, Property } from "../types";
import { transferApi, propertyApi } from "../services/api";
import { StatusBadge } from "../components/StatusBadge";
import { FraudBadge } from "../components/FraudBadge";
import { ReceiptModal } from "../components/ReceiptModal";
import {
  ArrowRightLeft,
  Building2,
  CheckCircle,
  XCircle,
  FileText,
  AlertTriangle,
  User,
  ShieldCheck,
  Plus,
  ArrowRight,
  ShieldAlert,
  TrendingUp,
  TrendingDown,
  Equal,
  Clock,
  Check,
  X,
  FileCheck2,
  Coins,
  Lock,
} from "lucide-react";

export const OwnershipTransferPage: React.FC = () => {
  const { user } = useAuth();

  const [transfers, setTransfers] = useState<OwnershipTransferRequest[]>([]);
  const [myProperties, setMyProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInitiateModal, setShowInitiateModal] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<OwnershipTransferRequest | null>(null);

  // Form State
  const [selectedPropertyId, setSelectedPropertyId] = useState("");
  const [buyerInput, setBuyerInput] = useState("");
  const [agreedPrice, setAgreedPrice] = useState("");
  const [agreementFile, setAgreementFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [payingTransferId, setPayingTransferId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchTransfers = () => {
    setLoading(true);
    transferApi
      .getAll()
      .then((res) => {
        setTransfers(res.data.transfers || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTransfers();
    if (user?.role === UserRole.LANDOWNER || user?.role === UserRole.ADMIN) {
      propertyApi
        .getMyProperties()
        .then((res) => {
          setMyProperties(res.data.properties?.filter((p: Property) => p.status === "ACTIVE") || []);
        })
        .catch((err) => console.error(err));
    }
  }, [user]);

  const handleInitiate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("propertyId", selectedPropertyId);
      formData.append("buyerEmailOrWallet", buyerInput);
      if (agreedPrice) formData.append("agreedPrice", agreedPrice);
      if (agreementFile) formData.append("agreementDocument", agreementFile);

      await transferApi.initiate(formData);
      setShowInitiateModal(false);
      setSelectedPropertyId("");
      setBuyerInput("");
      setAgreedPrice("");
      setAgreementFile(null);
      setActionSuccess("Transfer request initiated successfully! Queued for buyer acceptance.");
      fetchTransfers();
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Failed to initiate transfer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBuyerAction = async (id: string, action: "ACCEPT" | "REJECT") => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await transferApi.buyerRespond(id, action);
      setActionSuccess(`Transfer request ${action === "ACCEPT" ? "accepted" : "rejected"}.`);
      fetchTransfers();
    } catch (err: any) {
      setActionError(err.response?.data?.message || err.message || "Action failed.");
    }
  };

  const handleConfirmPayment = async (id: string) => {
    setActionError(null);
    setActionSuccess(null);
    setPayingTransferId(id);
    try {
      const res = await transferApi.confirmPayment(id);
      setActionSuccess(
        `🔒 Payment successfully locked into Escrow smart contract! TxHash: ${res.data.paymentTxHash.slice(0, 18)}... The transfer is now forwarded to the Registrar for deed approval.`
      );
      fetchTransfers();
    } catch (err: any) {
      setActionError(err.response?.data?.message || err.message || "Failed to lock escrow payment.");
    } finally {
      setPayingTransferId(null);
    }
  };

  const handleSellerAction = async (id: string, action: "ACCEPT" | "REJECT") => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await transferApi.sellerRespond(id, action);
      setActionSuccess(
        action === "ACCEPT"
          ? "Purchase offer accepted! The transfer has been forwarded to the Registrar to execute on the blockchain, and other competing offers were automatically declined."
          : "Purchase offer declined. The prospective buyer has been notified."
      );
      fetchTransfers();
    } catch (err: any) {
      setActionError(err.response?.data?.message || err.message || "Action failed.");
    }
  };

  const handleRegistrarExecute = async (id: string, decision: "APPROVED" | "REJECTED") => {
    const targetReq = transfers.find((t) => t.id === id);
    if (decision === "APPROVED" && targetReq?.paymentStatus === "AWAITING_PAYMENT") {
      setActionError(
        "Cannot approve transfer: Buyer has not yet deposited payment into Escrow. The agreed purchase consideration must be locked in Escrow before Registrar approval."
      );
      return;
    }

    const promptMessage =
      decision === "APPROVED"
        ? `Enter Registrar verification notes / justification (Approving will mutate title on blockchain and release escrow funds to seller):`
        : `Enter Registrar rejection reason (Rejecting will refund any escrowed payment to buyer):`;

    const reason = prompt(promptMessage);
    if (!reason) return;

    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await transferApi.registrarExecute(id, decision, reason);
      setActionSuccess(
        decision === "APPROVED"
          ? `🎉 Transfer approved and committed to Ethereum smart contract! ${
              res.data.escrowReleaseTxHash ? "Escrow funds released to seller." : ""
            }`
          : `Transfer rejected. ${res.data.escrowRefundTxHash ? "Escrow funds refunded to buyer." : ""}`
      );
      fetchTransfers();
    } catch (err: any) {
      setActionError(err.response?.data?.message || err.message || "Execution failed.");
    }
  };

  // Filter incoming buyer offers
  const pendingBuyerOffers = transfers.filter((t) => t.status === "PENDING_SELLER_SELECTION");
  const activeTransfersQueue = transfers.filter((t) => t.status !== "PENDING_SELLER_SELECTION");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="civic-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-emerald-600" />
            Land Ownership Transfer & Offer Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Buyer purchase offers → Landowner single buyer selection → Anti-fraud screening → Registrar on-chain blockchain settlement.
          </p>
        </div>

        {(user?.role === UserRole.LANDOWNER || user?.role === UserRole.ADMIN) && (
          <button
            onClick={() => setShowInitiateModal(true)}
            className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-sky-600/30 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Direct Transfer Initiation
          </button>
        )}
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
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)} className="font-bold hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* ============================================================ */}
      {/* 1. INCOMING BUYER OFFERS & PRICE COMPARISON TABLE */}
      {/* ============================================================ */}
      {(user?.role === UserRole.LANDOWNER || user?.role === UserRole.BUYER || user?.role === UserRole.ADMIN) && (
        <div className="civic-card overflow-hidden">
          <div className="civic-card-header bg-slate-50/70">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-sky-600" />
                {user?.role === UserRole.BUYER
                  ? "My Submitted Purchase Offers"
                  : "Buyer Purchase Offers & Price Evaluation"}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {user?.role === UserRole.BUYER
                  ? "Track your submitted purchase offers and landowner selection outcomes."
                  : "Review all buyer purchase proposals with asking vs offered price comparisons. Select exactly ONE buyer to proceed to Registrar review."}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 border border-sky-200">
              {pendingBuyerOffers.length} Active Offers
            </span>
          </div>

          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400">Loading purchase offers...</div>
          ) : pendingBuyerOffers.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No active pending purchase offers at this moment.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Offer ID & Date</th>
                    <th className="px-5 py-3 font-semibold">Property Parcel</th>
                    <th className="px-5 py-3 font-semibold">Buyer Name & Identity</th>
                    <th className="px-5 py-3 font-semibold text-right">Asking Price</th>
                    <th className="px-5 py-3 font-semibold text-right">Offered Price</th>
                    <th className="px-5 py-3 font-semibold text-right">Price Variance</th>
                    <th className="px-5 py-3 font-semibold text-center">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Landowner Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingBuyerOffers.map((offer) => {
                    const asking = offer.property?.askingPrice || 0;
                    const offered = offer.agreedPrice || 0;
                    const diff = asking > 0 && offered > 0 ? offered - asking : null;
                    const pctDiff = asking > 0 && offered > 0 ? ((diff! / asking) * 100).toFixed(1) : null;

                    const isOwnerOrAdmin = user?.id === offer.sellerId || user?.role === UserRole.ADMIN;

                    return (
                      <tr key={offer.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="font-mono font-bold text-slate-800">{offer.requestId}</div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {new Date(offer.createdAt).toLocaleDateString()} {new Date(offer.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-900">{offer.property?.propertyTitle}</div>
                          <div className="text-[10px] text-slate-500">
                            Survey #{offer.property?.surveyNumber}/{offer.property?.subdivisionNumber || "00"} ({offer.property?.village})
                          </div>
                        </td>

                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-slate-800">{offer.buyer?.fullName}</div>
                          <div className="text-[10px] text-slate-400 font-mono">{offer.buyer?.email}</div>
                        </td>

                        <td className="px-5 py-3.5 text-right font-medium text-slate-700">
                          {asking > 0 ? `₹${asking.toLocaleString()}` : <span className="text-slate-400">Not specified</span>}
                        </td>

                        <td className="px-5 py-3.5 text-right font-bold text-slate-900 text-sm">
                          {offered > 0 ? `₹${offered.toLocaleString()}` : "—"}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          {diff !== null ? (
                            diff > 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <TrendingUp className="w-3 h-3" />
                                +₹{diff.toLocaleString()} ({pctDiff}%)
                              </span>
                            ) : diff < 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                <TrendingDown className="w-3 h-3" />
                                -₹{Math.abs(diff).toLocaleString()} ({pctDiff}%)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                                <Equal className="w-3 h-3" />
                                Exact Asking Price
                              </span>
                            )
                          ) : (
                            <span className="text-slate-400 text-[10px]">—</span>
                          )}
                        </td>

                        <td className="px-5 py-3.5 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                            Offer Awaiting Selection
                          </span>
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          {isOwnerOrAdmin ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => handleSellerAction(offer.id, "ACCEPT")}
                                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-sm shadow-emerald-600/20 flex items-center gap-1 transition-all"
                                title="Accept this offer: Selects this buyer and automatically declines all other offers."
                              >
                                <Check className="w-3 h-3" />
                                Accept Offer
                              </button>
                              <button
                                onClick={() => handleSellerAction(offer.id, "REJECT")}
                                className="px-2.5 py-1 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-[11px] flex items-center gap-1 transition-all"
                                title="Decline this specific buyer proposal."
                              >
                                <X className="w-3 h-3" />
                                Decline
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px] italic">Awaiting Landowner Selection</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. TRANSFER EXECUTION & BLOCKCHAIN SETTLEMENT QUEUE */}
      {/* ============================================================ */}
      <div className="civic-card overflow-hidden">
        <div className="civic-card-header">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-emerald-600" />
              Ownership Transfer Lifecycle & Smart Contract Settlement
            </h2>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Approved buyer transfers queued for Registrar on-chain settlement, historical transfers, and completed deeds.
            </p>
          </div>
          <span className="text-xs text-slate-400 font-medium">{activeTransfersQueue.length} records</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading transfers...</div>
        ) : activeTransfersQueue.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <ArrowRightLeft className="w-8 h-8 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700">No Active Lifecycle Transfers</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Once a landowner accepts a buyer's offer, the transfer request will appear here for Registrar review and smart contract execution.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Request ID</th>
                  <th className="px-6 py-3 font-semibold">Property</th>
                  <th className="px-6 py-3 font-semibold">Seller</th>
                  <th className="px-6 py-3 font-semibold">Buyer</th>
                  <th className="px-6 py-3 font-semibold">Agreed Consideration</th>
                  <th className="px-6 py-3 font-semibold">Escrow Payment</th>
                  <th className="px-6 py-3 font-semibold">Fraud Risk</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeTransfersQueue.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-medium text-slate-800">{req.requestId}</td>
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-slate-900">{req.property?.propertyTitle}</div>
                      <div className="text-[10px] font-mono text-slate-400">{req.propertyId}</div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{req.seller?.fullName}</td>
                    <td className="px-6 py-3.5 text-slate-700">{req.buyer?.fullName}</td>
                    <td className="px-6 py-3.5 font-bold text-emerald-700 font-mono">
                      {req.agreedPrice ? `₹${req.agreedPrice.toLocaleString()}` : "—"}
                    </td>
                    <td className="px-6 py-3.5">
                      {req.paymentStatus === "AWAITING_PAYMENT" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                          <Clock className="w-3 h-3 text-amber-600" /> Awaiting Deposit
                        </span>
                      ) : req.paymentStatus === "PAYMENT_LOCKED" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                          <Lock className="w-3 h-3 text-indigo-600" /> Payment Locked
                        </span>
                      ) : req.paymentStatus === "COMPLETED" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                          <Check className="w-3 h-3 text-emerald-600" /> Escrow Settled
                        </span>
                      ) : req.paymentStatus === "REFUNDED" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-800 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full">
                          <ArrowRightLeft className="w-3 h-3 text-purple-600" /> Refunded
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5">
                      <FraudBadge level={req.fraudRiskLevel} score={req.fraudRiskScore} />
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-3.5 text-right space-x-2">
                      {/* Buyer Actions */}
                      {user?.id === req.buyerId && req.status === "PENDING_BUYER_ACCEPTANCE" && (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => handleBuyerAction(req.id, "ACCEPT")}
                            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px]"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleBuyerAction(req.id, "REJECT")}
                            className="px-2.5 py-1 rounded border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-[11px]"
                          >
                            Decline
                          </button>
                        </div>
                      )}

                      {/* Buyer Escrow Payment Button */}
                      {user?.id === req.buyerId && req.paymentStatus === "AWAITING_PAYMENT" && (
                        <button
                          onClick={() => handleConfirmPayment(req.id)}
                          disabled={payingTransferId === req.id}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-sm inline-flex items-center gap-1"
                        >
                          <Lock className="w-3.5 h-3.5" />
                          <span>{payingTransferId === req.id ? "Locking..." : "Lock Payment in Escrow"}</span>
                        </button>
                      )}

                      {/* Registrar Actions */}
                      {(user?.role === UserRole.REGISTRAR || user?.role === UserRole.ADMIN) &&
                        (req.status === "PENDING_REGISTRAR_REVIEW" || req.status === "UNDER_INVESTIGATION") && (
                          <div className="inline-flex items-center gap-1.5">
                            {req.paymentStatus === "AWAITING_PAYMENT" ? (
                              <button
                                disabled
                                className="px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-400 font-semibold text-[11px] cursor-not-allowed flex items-center gap-1"
                                title="Buyer must lock payment into Escrow before Registrar can approve deed"
                              >
                                <Lock className="w-3.5 h-3.5 text-slate-400" />
                                Awaiting Buyer Payment
                              </button>
                            ) : (
                              <button
                                onClick={() => handleRegistrarExecute(req.id, "APPROVED")}
                                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shadow-sm flex items-center gap-1"
                                title="Verify legal deeds, mutate owner on blockchain, and release escrow funds to seller"
                              >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Sign & Settle On-Chain
                              </button>
                            )}
                            <button
                              onClick={() => handleRegistrarExecute(req.id, "REJECTED")}
                              className="px-2.5 py-1.5 rounded-lg border border-rose-300 text-rose-700 hover:bg-rose-50 font-semibold text-[11px]"
                              title="Reject transfer and refund any locked escrow funds to buyer"
                            >
                              Reject & Refund
                            </button>
                          </div>
                        )}

                      {/* Completed Receipt Action */}
                      {req.status === "APPROVED_EXECUTED" && (
                        <button
                          onClick={() => setSelectedReceipt(req)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium text-[11px] inline-flex items-center gap-1 shadow-sm"
                        >
                          <FileText className="w-3.5 h-3.5 text-sky-600" /> View Settlement Receipt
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

      {/* Initiate Transfer Modal */}
      {showInitiateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in">
            <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
              <div className="flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-sky-400" />
                <h3 className="font-bold text-sm">Initiate Land Ownership Transfer</h3>
              </div>
              <button
                onClick={() => setShowInitiateModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleInitiate} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select Registered Property to Transfer *
                </label>
                <select
                  required
                  value={selectedPropertyId}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="">-- Choose active parcel --</option>
                  {myProperties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.propertyTitle} (Survey {p.surveyNumber}/{p.subdivisionNumber || "00"}, {p.area} {p.areaUnit})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Buyer Account Reference / Email / Wallet Address *
                </label>
                <input
                  type="text"
                  required
                  value={buyerInput}
                  onChange={(e) => setBuyerInput(e.target.value)}
                  placeholder="e.g. arjun.v@example.com or 0x14dC..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Buyer must have a registered account in the system to verify ownership.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Agreed Sale Consideration (INR)
                </label>
                <input
                  type="number"
                  value={agreedPrice}
                  onChange={(e) => setAgreedPrice(e.target.value)}
                  placeholder="e.g. 5000000"
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Signed Sale Agreement Deed (Optional PDF)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png"
                  onChange={(e) => e.target.files && setAgreementFile(e.target.files[0])}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowInitiateModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs disabled:opacity-50"
                >
                  {submitting ? "Screening & Submitting..." : "Initiate Transfer Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {selectedReceipt && (
        <ReceiptModal
          isOpen={Boolean(selectedReceipt)}
          onClose={() => setSelectedReceipt(null)}
          title="Ownership Transfer & Blockchain Settlement Receipt"
          receiptId={selectedReceipt.requestId}
          propertyId={selectedReceipt.propertyId}
          jurisdictionKey={selectedReceipt.property?.jurisdictionKey || "KA-BLR-001"}
          ownerName={selectedReceipt.buyer?.fullName || "New Owner"}
          previousOwnerName={selectedReceipt.seller?.fullName || "Previous Owner"}
          surveyNumber={selectedReceipt.property?.surveyNumber || "00"}
          subdivisionNumber={selectedReceipt.property?.subdivisionNumber}
          area={selectedReceipt.property?.area || 0}
          areaUnit={selectedReceipt.property?.areaUnit || "Acres"}
          location={selectedReceipt.property?.locationDesc || "Karnataka"}
          status={selectedReceipt.status}
          documentHash={selectedReceipt.agreementDocHash || selectedReceipt.property?.latestDocumentHash}
          ipfsCID={selectedReceipt.agreementCID || selectedReceipt.property?.latestIpfsCID}
          txHash={selectedReceipt.blockchainTxHash}
          blockNumber={selectedReceipt.blockNumber}
          timestamp={new Date(selectedReceipt.updatedAt).toLocaleString()}
          downloadUrl={`/api/v1/reports/receipts/transfer/${selectedReceipt.id}`}
        />
      )}
    </div>
  );
};
