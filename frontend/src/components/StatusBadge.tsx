import React from "react";
import { CheckCircle2, Clock, AlertTriangle, XCircle, ShieldAlert } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  size?: "sm" | "md";
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = "md" }) => {
  const s = status ? status.toUpperCase() : "PENDING";
  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs font-semibold";

  if (s === "ACTIVE" || s === "APPROVED" || s === "APPROVED_EXECUTED" || s === "CONFIRMED") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 ${sizeClasses}`}>
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        {s.replace("_", " ")}
      </span>
    );
  }

  if (s.includes("PENDING") || s === "UNDER_REVIEW") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 ${sizeClasses}`}>
        <Clock className="w-3.5 h-3.5 text-amber-600" />
        {s.replace("_", " ")}
      </span>
    );
  }

  if (s.includes("DISPUTE") || s.includes("FLAGGED") || s === "UNDER_INVESTIGATION") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 ${sizeClasses}`}>
        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
        {s.replace("_", " ")}
      </span>
    );
  }

  if (s === "REJECTED" || s === "CANCELLED" || s === "DEACTIVATED") {
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300 ${sizeClasses}`}>
        <XCircle className="w-3.5 h-3.5 text-slate-500" />
        {s.replace("_", " ")}
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 ${sizeClasses}`}>
      <ShieldAlert className="w-3.5 h-3.5" />
      {s}
    </span>
  );
};
