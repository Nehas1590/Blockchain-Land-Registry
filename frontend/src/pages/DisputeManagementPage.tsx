import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { disputeApi, propertyApi } from "../services/api";
import { PropertyDispute, Property, UserRole } from "../types";
import {
  Scale,
  PlusCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  ShieldAlert,
  FileText,
  Upload,
  Search,
  Filter,
  Check,
  X,
  Eye,
  Lock,
  MessageSquare,
  Gavel,
  ExternalLink,
} from "lucide-react";

export const DisputeManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [disputes, setDisputes] = useState<PropertyDispute[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"ALL" | "PENDING" | "RESOLVED" | "ESCALATED">("ALL");

  // Raise dispute form modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState("");
  const [disputeType, setDisputeType] = useState("BOUNDARY_OVERLAP");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Review & Details modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedDispute, setSelectedDispute] = useState<PropertyDispute | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Owner Response Modal State
  const [responseModalOpen, setResponseModalOpen] = useState(false);
  const [responseExplanation, setResponseExplanation] = useState("");
  const [responseFile, setResponseFile] = useState<File | null>(null);
  const [responseLoading, setResponseLoading] = useState(false);
  const [responseError, setResponseError] = useState("");

  const isRegistrar = user?.role === UserRole.REGISTRAR || user?.role === UserRole.ADMIN;

  const loadData = async () => {
    try {
      setLoading(true);
      const [dispRes, propRes] = await Promise.all([
        disputeApi.getAll(),
        propertyApi.getAll(),
      ]);
      setDisputes(dispRes.data.disputes || []);
      setProperties(propRes.data.properties || []);
    } catch (err) {
      console.error("Failed to load disputes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRaiseDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPropertyId || !title || !description) {
      setFormError("Please fill out all required fields.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");
      const formData = new FormData();
      formData.append("propertyId", selectedPropertyId);
      formData.append("disputeType", disputeType);
      formData.append("title", title);
      formData.append("description", description);
      if (evidenceFile) {
        formData.append("evidence", evidenceFile);
      }

      await disputeApi.raise(formData);
      setFormSuccess("Dispute submitted successfully! Property transfer has been frozen.");
      setTimeout(() => {
        setModalOpen(false);
        setFormSuccess("");
        setSelectedPropertyId("");
        setTitle("");
        setDescription("");
        setEvidenceFile(null);
        loadData();
      }, 1500);
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Failed to submit dispute.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewAction = async (newStatus: "UNDER_REVIEW" | "RESOLVED" | "REJECTED" | "ESCALATED_LEGAL") => {
    if (!selectedDispute) return;
    try {
      setActionLoading(true);
      await disputeApi.updateStatus(selectedDispute.id, {
        status: newStatus,
        registrarNotes: reviewNotes,
      });
      setReviewModalOpen(false);
      setSelectedDispute(null);
      setReviewNotes("");
      loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update dispute status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleOwnerResponseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispute || !responseExplanation.trim()) {
      setResponseError("Please provide your response explanation.");
      return;
    }

    try {
      setResponseLoading(true);
      setResponseError("");
      const formData = new FormData();
      formData.append("explanation", responseExplanation.trim());
      if (responseFile) {
        formData.append("evidence", responseFile);
      }

      await disputeApi.respond(selectedDispute.id, formData);
      setResponseModalOpen(false);
      setResponseExplanation("");
      setResponseFile(null);
      setReviewModalOpen(false);
      loadData();
    } catch (err: any) {
      setResponseError(err.response?.data?.message || "Failed to submit response.");
    } finally {
      setResponseLoading(false);
    }
  };

  const filteredDisputes = disputes.filter((d) => {
    if (activeTab === "PENDING") return d.status === "PENDING" || d.status === "UNDER_REVIEW";
    if (activeTab === "RESOLVED") return d.status === "RESOLVED" || d.status === "REJECTED";
    if (activeTab === "ESCALATED") return d.status === "ESCALATED_LEGAL";
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "RESOLVED":
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Resolved</span>;
      case "REJECTED":
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-700">Dismissed</span>;
      case "UNDER_REVIEW":
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Under Review</span>;
      case "ESCALATED_LEGAL":
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-300">Escalated to Court</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 animate-pulse">Pending Review</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="civic-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
            <Scale className="w-6 h-6 text-sky-600" />
            Land Dispute & Legal Claim Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Civil title claims, boundary conflicts, owner response submissions, and judicial escalation tracking.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 flex items-center gap-2 shadow-sm transition-all shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          Raise Dispute / Claim Ownership
        </button>
      </div>

      {/* Security Notice */}
      <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 leading-relaxed flex items-start gap-3">
        <Lock className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Automated Title Freeze Protocol: </span>
          When a dispute is raised against any land parcel, its status transitions to <code>FLAGGED_DISPUTED</code> on the Ethereum blockchain.
          All pending or future ownership transfers are automatically locked until formally resolved or adjudicated by the Sub-Registrar.
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab("ALL")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === "ALL" ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          All Disputes ({disputes.length})
        </button>
        <button
          onClick={() => setActiveTab("PENDING")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === "PENDING" ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Active / Locked ({disputes.filter((d) => d.status === "PENDING" || d.status === "UNDER_REVIEW").length})
        </button>
        <button
          onClick={() => setActiveTab("ESCALATED")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === "ESCALATED" ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Escalated to Court ({disputes.filter((d) => d.status === "ESCALATED_LEGAL").length})
        </button>
        <button
          onClick={() => setActiveTab("RESOLVED")}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            activeTab === "RESOLVED" ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          Resolved / Closed ({disputes.filter((d) => d.status === "RESOLVED" || d.status === "REJECTED").length})
        </button>
      </div>

      {/* Disputes Table */}
      <div className="civic-card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-sm">Loading dispute claims...</div>
        ) : filteredDisputes.length === 0 ? (
          <div className="p-12 text-center">
            <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No Disputes in this Category</h3>
            <p className="text-xs text-slate-500 mt-1">There are currently no dispute records matching the selected filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase font-bold text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="p-4">Dispute ID</th>
                  <th className="p-4">Property & Survey No</th>
                  <th className="p-4">Claim Category</th>
                  <th className="p-4">Complainant</th>
                  <th className="p-4">Landowner Response</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDisputes.map((d) => {
                  const isLandownerForProperty =
                    user?.id === d.property?.registeredOwnerId || user?.id === d.property?.previousOwnerId;

                  return (
                    <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-mono font-bold text-slate-900">{d.disputeId}</td>
                      <td className="p-4">
                        <div className="font-bold text-slate-800">{d.property?.propertyTitle || "Unknown"}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Survey: {d.property?.surveyNumber} • {d.property?.district}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium text-[11px]">
                          {d.disputeType.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-800">{d.complainant?.fullName || "Citizen"}</div>
                        <div className="text-[10px] text-slate-400">{d.complainant?.email}</div>
                      </td>
                      <td className="p-4">
                        {d.ownerResponse ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1 w-fit">
                            <Check className="w-3 h-3 text-emerald-600" /> Response Filed
                          </span>
                        ) : (
                          <span className="text-[10px] text-amber-700 font-medium bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            Awaiting Statement
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          {getStatusBadge(d.status)}
                          {d.status !== "RESOLVED" && d.status !== "REJECTED" && (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-rose-600">
                              <Lock className="w-3 h-3" /> Locked
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right space-x-1.5">
                        <button
                          onClick={() => {
                            setSelectedDispute(d);
                            setReviewNotes(d.registrarNotes || "");
                            setReviewModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition-colors"
                        >
                          View Details
                        </button>
                        {isLandownerForProperty && !d.ownerResponse && (
                          <button
                            onClick={() => {
                              setSelectedDispute(d);
                              setResponseModalOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold transition-colors"
                          >
                            Submit Response
                          </button>
                        )}
                        {isRegistrar && (
                          <button
                            onClick={() => {
                              setSelectedDispute(d);
                              setReviewNotes(d.registrarNotes || "");
                              setReviewModalOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 font-bold border border-sky-200 transition-colors"
                          >
                            Adjudicate
                          </button>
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

      {/* Modal: Raise New Dispute */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Scale className="w-5 h-5 text-rose-600" /> File Formal Property Dispute / Claim
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
                {formError}
              </div>
            )}
            {formSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-700 font-medium flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                {formSuccess}
              </div>
            )}

            <form onSubmit={handleRaiseDispute} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Property Parcel *</label>
                <select
                  value={selectedPropertyId}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500 bg-white"
                  required
                >
                  <option value="">-- Choose parcel from registry --</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.propertyTitle} (Survey #{p.surveyNumber}, {p.village}) — Owner: {p.registeredOwner?.fullName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Dispute Classification *</label>
                <select
                  value={disputeType}
                  onChange={(e) => setDisputeType(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500 bg-white"
                >
                  <option value="BOUNDARY_OVERLAP">Boundary / Survey Overlap</option>
                  <option value="FRAUDULENT_DEED">Fraudulent / Reused Title Deed Claim</option>
                  <option value="INHERITANCE_CLAIM">Legal Heir / Inheritance Challenge</option>
                  <option value="ILLEGAL_ENCROACHMENT">Physical Encroachment on Recorded Parcel</option>
                  <option value="ENCUMBRANCE">Undisclosed Bank Lien / Prior Encumbrance</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Claim Title / Notice Summary *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Disputed ownership claim regarding survey subdivision 01"
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Factual Description & Legal Grounds *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Provide comprehensive details of your legal claim, inheritance document reference, or survey discrepancy..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Supporting Evidence Deed / Court Order (Optional PDF/Image)</label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setEvidenceFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-rose-50 file:text-rose-700 hover:file:bg-rose-100"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold disabled:opacity-50"
                >
                  {submitting ? "Submitting & Freezing..." : "Submit Dispute Claim"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: View Details & Registrar Adjudication */}
      {reviewModalOpen && selectedDispute && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Scale className="w-5 h-5 text-sky-600" /> Dispute Record: {selectedDispute.disputeId}
              </h3>
              <button onClick={() => setReviewModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-400 font-medium">Property:</span>{" "}
                  <div className="font-bold text-slate-800">{selectedDispute.property?.propertyTitle}</div>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Category:</span>{" "}
                  <div className="font-semibold text-slate-700">{selectedDispute.disputeType}</div>
                </div>
              </div>

              <div>
                <span className="text-slate-400 font-medium">Complainant:</span>{" "}
                <span className="font-semibold text-slate-800">{selectedDispute.complainant?.fullName} ({selectedDispute.complainant?.email})</span>
              </div>

              <div>
                <span className="text-slate-400 font-medium">Dispute Statement:</span>
                <p className="mt-1 text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed font-medium">
                  {selectedDispute.description}
                </p>
              </div>

              {selectedDispute.evidenceHash && (
                <div>
                  <span className="text-slate-400 font-medium">Complainant Evidence IPFS Hash:</span>
                  <div className="font-mono text-[10px] text-slate-600 bg-white p-1.5 rounded border border-slate-200 break-all mt-0.5">
                    {selectedDispute.evidenceHash}
                  </div>
                </div>
              )}

              {/* Landowner Response Section */}
              <div className="pt-2 border-t border-slate-200">
                <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px] block mb-1">
                  Landowner Formal Response Statement:
                </span>
                {selectedDispute.ownerResponse ? (
                  <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-2.5 space-y-1.5">
                    <p className="text-slate-800 leading-relaxed text-xs">
                      {selectedDispute.ownerResponse}
                    </p>
                    {selectedDispute.ownerResponseAt && (
                      <div className="text-[10px] text-emerald-800 font-semibold">
                        Submitted on: {new Date(selectedDispute.ownerResponseAt).toLocaleString()}
                      </div>
                    )}
                    {selectedDispute.ownerResponseDocCID && (
                      <div className="text-[10px] font-mono text-slate-500">
                        Supporting Deed CID: {selectedDispute.ownerResponseDocCID}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
                    <span>No formal response submitted by the registered owner yet.</span>
                    {(user?.id === selectedDispute.property?.registeredOwnerId ||
                      user?.id === selectedDispute.property?.previousOwnerId) && (
                      <button
                        onClick={() => {
                          setReviewModalOpen(false);
                          setResponseModalOpen(true);
                        }}
                        className="px-2.5 py-1 rounded bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px]"
                      >
                        File Response Now
                      </button>
                    )}
                  </div>
                )}
              </div>

              {selectedDispute.isEscalated && (
                <div className="p-2.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-950 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5 text-purple-900">
                    <Gavel className="w-3.5 h-3.5 text-purple-700" />
                    Escalated to Judicial Court / Revenue Tribunal
                  </div>
                  <p className="text-[11px] text-purple-900">{selectedDispute.escalationDetails}</p>
                </div>
              )}
            </div>

            {isRegistrar ? (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Sub-Registrar Adjudication Notes</label>
                  <textarea
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    rows={2}
                    placeholder="Enter findings, survey verification outcome, or court referral notes..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                  <button
                    onClick={() => handleReviewAction("UNDER_REVIEW")}
                    disabled={actionLoading}
                    className="p-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-bold hover:bg-amber-100 transition-colors text-center"
                  >
                    Keep Under Review
                  </button>
                  <button
                    onClick={() => handleReviewAction("ESCALATED_LEGAL")}
                    disabled={actionLoading}
                    className="p-2 rounded-xl bg-purple-50 border border-purple-300 text-purple-900 font-bold hover:bg-purple-100 transition-colors text-center"
                  >
                    Escalate to Court
                  </button>
                  <button
                    onClick={() => handleReviewAction("REJECTED")}
                    disabled={actionLoading}
                    className="p-2 rounded-xl bg-slate-100 border border-slate-300 text-slate-800 font-bold hover:bg-slate-200 transition-colors text-center"
                  >
                    Dismiss Claim
                  </button>
                  <button
                    onClick={() => handleReviewAction("RESOLVED")}
                    disabled={actionLoading}
                    className="p-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors shadow-sm text-center"
                  >
                    Resolve & Unlock
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center pt-2">
                <button
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold"
                >
                  Close Record
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Landowner Response Submission */}
      {responseModalOpen && selectedDispute && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-sky-600" />
                Submit Formal Explanation for {selectedDispute.disputeId}
              </h3>
              <button onClick={() => setResponseModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {responseError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
                {responseError}
              </div>
            )}

            <form onSubmit={handleOwnerResponseSubmit} className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <div>
                  <span className="text-slate-400">Property:</span>{" "}
                  <span className="font-bold text-slate-800">{selectedDispute.property?.propertyTitle}</span>
                </div>
                <div>
                  <span className="text-slate-400">Claimant Assertion:</span>{" "}
                  <span className="text-slate-700">{selectedDispute.description}</span>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Your Legal Explanation / Defense Statement *</label>
                <textarea
                  value={responseExplanation}
                  onChange={(e) => setResponseExplanation(e.target.value)}
                  rows={4}
                  placeholder="State the facts regarding your ownership rights, registered sale deed dates, boundary demarcation, or prior mutation approvals..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Supporting Deed / Encumbrance Certificate (Optional PDF/Image)</label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setResponseFile(e.target.files ? e.target.files[0] : null)}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResponseModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={responseLoading}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold disabled:opacity-50"
                >
                  {responseLoading ? "Submitting Statement..." : "Submit Response to Registrar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
