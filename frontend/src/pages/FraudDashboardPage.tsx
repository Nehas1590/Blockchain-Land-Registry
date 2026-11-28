import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fraudApi } from "../services/api";
import { FraudAlert } from "../types";
import { FraudBadge } from "../components/FraudBadge";
import { StatusBadge } from "../components/StatusBadge";
import {
  ShieldAlert,
  AlertTriangle,
  AlertOctagon,
  CheckCircle,
  Clock,
  ExternalLink,
  Filter,
  Eye,
  FileCheck2,
} from "lucide-react";

export const FraudDashboardPage: React.FC = () => {
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const fetchFraudData = () => {
    setLoading(true);
    const params: any = {};
    if (severityFilter) params.severity = severityFilter;
    if (statusFilter) params.status = statusFilter;

    Promise.all([fraudApi.getAlerts(params), fraudApi.getStats()])
      .then(([alertRes, statRes]) => {
        setAlerts(alertRes.data.alerts || []);
        setStats(statRes.data.stats || null);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchFraudData();
  }, [severityFilter, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="civic-card p-6 bg-gradient-to-r from-rose-950 via-slate-900 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            Anti-Fraud Monitoring & Conflict Engine
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Real-time screening of land registrations and ownership transfers. Detects duplicate surveys, multiple sales,
            unauthorized sellers, and tampered documents using deterministic rules.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="civic-card p-5">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase">Total Detected</span>
            <ShieldAlert className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats?.totalAlerts ?? alerts.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">Logged in system audit history</div>
        </div>

        <div className="civic-card p-5">
          <div className="flex items-center justify-between text-rose-600 mb-2">
            <span className="text-xs font-semibold uppercase">Critical Conflicts</span>
            <AlertOctagon className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold text-rose-600">{stats?.criticalAlerts ?? 2}</div>
          <div className="text-[11px] text-slate-500 mt-1">Requires immediate registrar review</div>
        </div>

        <div className="civic-card p-5">
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-xs font-semibold uppercase">Open Alerts</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-600">{stats?.openAlerts ?? 3}</div>
          <div className="text-[11px] text-slate-500 mt-1">Pending investigation</div>
        </div>

        <div className="civic-card p-5">
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-xs font-semibold uppercase">Resolved Alerts</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-600">{stats?.resolvedAlerts ?? 1}</div>
          <div className="text-[11px] text-slate-500 mt-1">Resolved with justification</div>
        </div>
      </div>

      {/* 6 Fraud Scenarios Reference Card */}
      <div className="civic-card p-6 space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-2">
          Engineered Anti-Fraud Rules Breakdown
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800">1. Multiple Sale Prevention</span>
            <p className="text-slate-500 leading-relaxed">
              Blocks simultaneous competing transfer requests for the same parcel before registrar approval.
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800">2. Unauthorized Seller Check</span>
            <p className="text-slate-500 leading-relaxed">
              Verifies the seller against authoritative smart contract owner wallet. Unauthorized requests rejected.
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800">3. Former Owner Re-sale Check</span>
            <p className="text-slate-500 leading-relaxed">
              Prevents previous landowners who already transferred title from attempting to sell the property again.
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800">4. Concurrency Locking</span>
            <p className="text-slate-500 leading-relaxed">
              Prisma transactions and smart-contract status validation prevent race conditions between transfers.
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800">5. Reused Deed Hashes</span>
            <p className="text-slate-500 leading-relaxed">
              Flags identical SHA-256 deed hashes uploaded under conflicting owners or different survey numbers.
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
            <span className="font-bold text-slate-800">6. Forged Deed Tamper Check</span>
            <p className="text-slate-500 leading-relaxed">
              Compares downloaded document hash against the registered on-chain hash. Flags modifications instantly.
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Alerts Table */}
      <div className="civic-card overflow-hidden">
        <div className="civic-card-header flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <h2 className="text-sm font-bold text-slate-900">Fraud Alerts & Investigation Feed</h2>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white"
            >
              <option value="">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="RESOLVED">Resolved</option>
              <option value="DISMISSED">Dismissed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400">Loading fraud alerts...</div>
        ) : alerts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
            <div className="text-sm font-bold text-slate-700">No Fraud Alerts Detected</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No conflicting records or fraud alerts match the filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 font-semibold">Alert ID</th>
                  <th className="px-6 py-3 font-semibold">Alert Type</th>
                  <th className="px-6 py-3 font-semibold">Severity</th>
                  <th className="px-6 py-3 font-semibold">Detection Reason</th>
                  <th className="px-6 py-3 font-semibold">Target Record</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {alerts.map((alert) => (
                  <tr key={alert.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-bold text-slate-900">{alert.alertId}</td>
                    <td className="px-6 py-3.5 font-medium text-slate-800">
                      {alert.alertType.replace(/_/g, " ")}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          alert.severity === "CRITICAL"
                            ? "bg-rose-100 text-rose-800 border border-rose-300"
                            : alert.severity === "HIGH"
                            ? "bg-orange-100 text-orange-800 border border-orange-300"
                            : "bg-amber-100 text-amber-800 border border-amber-300"
                        }`}
                      >
                        {alert.severity}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-600 max-w-xs truncate" title={alert.detectionReason}>
                      {alert.detectionReason}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-[11px] text-slate-700">
                      {alert.propertyId || alert.applicationId || alert.transferRequestId || "—"}
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusBadge status={alert.status} size="sm" />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/fraud-alerts/${alert.id}`}
                        className="px-2.5 py-1 rounded bg-sky-50 text-sky-700 hover:bg-sky-100 font-semibold text-[11px] inline-flex items-center gap-1"
                      >
                        Inspect <Eye className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
