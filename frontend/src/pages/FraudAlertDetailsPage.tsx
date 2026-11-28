import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { fraudApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../types";
import { StatusBadge } from "../components/StatusBadge";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle,
  Building2,
  User,
  Clock,
  ArrowLeft,
  FileCheck2,
} from "lucide-react";

export const FraudAlertDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [alert, setAlert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [resolutionStatus, setResolutionStatus] = useState("RESOLVED");
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [updating, setUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fraudApi
      .getAlertById(id)
      .then((res) => {
        setAlert(res.data.alert);
        if (res.data.alert?.resolutionNotes) {
          setResolutionNotes(res.data.alert.resolutionNotes);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;

    setUpdating(true);
    setUpdateMsg(null);

    try {
      const res = await fraudApi.updateAlertStatus(id, {
        status: resolutionStatus,
        resolutionNotes,
      });
      setAlert(res.data.alert);
      setUpdateMsg(`Alert status updated to ${resolutionStatus}. Recorded in immutable audit log.`);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update alert.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="civic-card p-12 text-center text-xs text-slate-400">Loading alert details...</div>;
  }

  if (!alert) {
    return (
      <div className="civic-card p-12 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <div className="text-sm font-bold text-slate-800">Fraud Alert Not Found</div>
        <Link to="/fraud-dashboard" className="text-xs text-sky-600 font-semibold hover:underline">
          Back to Fraud Dashboard
        </Link>
      </div>
    );
  }

  const isRegistrarOrAdmin = user?.role === UserRole.REGISTRAR || user?.role === UserRole.ADMIN;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <Link
          to="/fraud-dashboard"
          className="text-xs text-sky-600 font-semibold hover:underline flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Fraud Dashboard
        </Link>
        <span className="text-xs text-slate-400 font-mono">Alert Ref: {alert.alertId}</span>
      </div>

      {/* Main Alert Card */}
      <div className="civic-card p-6 space-y-5 border-rose-200">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">{alert.alertType.replace(/_/g, " ")}</h1>
              <div className="text-xs text-slate-500">
                Detected at: {new Date(alert.detectedAt).toLocaleString()}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                alert.severity === "CRITICAL"
                  ? "bg-rose-100 text-rose-800 border border-rose-300"
                  : "bg-amber-100 text-amber-800 border border-amber-300"
              }`}
            >
              {alert.severity} SEVERITY
            </span>
            <StatusBadge status={alert.status} />
          </div>
        </div>

        {/* Reason Box */}
        <div className="p-4 bg-rose-50/70 border border-rose-200 rounded-xl text-xs space-y-1">
          <span className="font-bold text-rose-950 uppercase tracking-wide text-[10px] block">
            Automated Detection Explanation:
          </span>
          <p className="text-rose-900 font-medium leading-relaxed">{alert.detectionReason}</p>
        </div>

        {/* Affected Entities */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {alert.property && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-sky-600" />
                Target Property Record
              </span>
              <div>
                <div className="font-semibold text-slate-900">{alert.property.propertyTitle}</div>
                <div className="font-mono text-[10px] text-slate-500">{alert.property.id}</div>
                <div className="text-slate-600 mt-1">Status: {alert.property.status}</div>
              </div>
              <Link
                to={`/properties/${alert.property.id}`}
                className="text-sky-600 hover:underline font-semibold block pt-1"
              >
                Inspect Property Details →
              </Link>
            </div>
          )}

          {alert.application && (
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-indigo-600" />
                Flagged Application
              </span>
              <div>
                <div className="font-semibold text-slate-900">{alert.application.propertyTitle}</div>
                <div className="font-mono text-[10px] text-slate-500">{alert.application.applicationId}</div>
                <div className="text-slate-600 mt-1">Applicant: {alert.application.applicant?.fullName}</div>
              </div>
            </div>
          )}
        </div>

        {/* Resolution Notes Display (if resolved) */}
        {alert.resolutionNotes && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1">
            <span className="font-bold text-emerald-950 uppercase text-[10px] block">
              Official Registrar Resolution:
            </span>
            <p className="text-emerald-900">{alert.resolutionNotes}</p>
            {alert.resolvedAt && (
              <div className="text-[10px] text-emerald-700 mt-1">
                Resolved on {new Date(alert.resolvedAt).toLocaleString()}
              </div>
            )}
          </div>
        )}

        {/* Registrar Resolution Action Form */}
        {isRegistrarOrAdmin && (
          <form onSubmit={handleResolve} className="p-5 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700">
              Registrar Investigation & Resolution Action
            </h3>

            {updateMsg && (
              <div className="p-3 bg-emerald-100 text-emerald-800 text-xs rounded-lg font-medium">
                {updateMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Update Investigation Status</label>
                <select
                  value={resolutionStatus}
                  onChange={(e) => setResolutionStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="RESOLVED">RESOLVED (Conflict inspected and resolved)</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW (Investigation in progress)</option>
                  <option value="DISMISSED">DISMISSED (False positive / legitimate subdivision)</option>
                  <option value="OPEN">OPEN (Unassigned)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Official Justification / Resolution Notes *
                </label>
                <textarea
                  required
                  rows={3}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="State evidence examined (e.g. physical survey map verified, deed confirmed authentic)..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={updating}
              className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shadow-sm disabled:opacity-50"
            >
              {updating ? "Saving Resolution..." : "Save Investigation Decision"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
