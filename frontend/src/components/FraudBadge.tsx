import React from "react";
import { ShieldCheck, ShieldAlert, AlertOctagon, AlertTriangle } from "lucide-react";

interface FraudBadgeProps {
  level: string;
  score?: number;
}

export const FraudBadge: React.FC<FraudBadgeProps> = ({ level, score }) => {
  const l = level ? level.toUpperCase() : "LOW_RISK";

  if (l === "LOW_RISK") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
        LOW RISK {score !== undefined && `(${score}%)`}
      </span>
    );
  }

  if (l === "MEDIUM_RISK") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-300">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
        MEDIUM RISK {score !== undefined && `(${score}%)`}
      </span>
    );
  }

  if (l === "HIGH_RISK") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-800 border border-orange-300">
        <ShieldAlert className="w-3.5 h-3.5 text-orange-600" />
        HIGH RISK {score !== undefined && `(${score}%)`}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-300 animate-pulse">
      <AlertOctagon className="w-3.5 h-3.5 text-rose-600" />
      CRITICAL CONFLICT {score !== undefined && `(${score}%)`}
    </span>
  );
};
