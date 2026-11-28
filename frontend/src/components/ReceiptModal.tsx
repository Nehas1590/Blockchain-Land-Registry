import React from "react";
import { X, Download, Printer, ShieldCheck, QrCode } from "lucide-react";

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  receiptId: string;
  propertyId: string;
  jurisdictionKey: string;
  ownerName: string;
  previousOwnerName?: string;
  surveyNumber: string;
  subdivisionNumber?: string | null;
  area: number;
  areaUnit: string;
  location: string;
  status: string;
  documentHash?: string;
  ipfsCID?: string;
  txHash?: string;
  blockNumber?: number;
  timestamp: string;
  downloadUrl?: string;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  title,
  receiptId,
  propertyId,
  jurisdictionKey,
  ownerName,
  previousOwnerName,
  surveyNumber,
  subdivisionNumber,
  area,
  areaUnit,
  location,
  status,
  documentHash,
  ipfsCID,
  txHash,
  blockNumber,
  timestamp,
  downloadUrl,
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Modal Header */}
        <div className="bg-slate-900 px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-base">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Body */}
        <div className="p-6 space-y-6 print:p-0">
          <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 space-y-4">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Receipt Reference</span>
                <div className="font-mono font-bold text-sky-800 text-sm">{receiptId}</div>
                <div className="text-xs text-slate-500 mt-0.5">{timestamp}</div>
              </div>
              <div className="text-right">
                <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  {status}
                </span>
              </div>
            </div>

            {/* Grid specifications */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500">Property ID:</span>
                <div className="font-semibold text-slate-800 font-mono">{propertyId}</div>
              </div>
              <div>
                <span className="text-slate-500">Jurisdiction Key:</span>
                <div className="font-semibold text-slate-800 font-mono truncate">{jurisdictionKey}</div>
              </div>
              <div>
                <span className="text-slate-500">Registered Owner:</span>
                <div className="font-semibold text-slate-800">{ownerName}</div>
              </div>
              {previousOwnerName && (
                <div>
                  <span className="text-slate-500">Previous Owner:</span>
                  <div className="font-semibold text-slate-800">{previousOwnerName}</div>
                </div>
              )}
              <div>
                <span className="text-slate-500">Survey / Subdivision:</span>
                <div className="font-semibold text-slate-800">Survey No. {surveyNumber}/{subdivisionNumber || "00"}</div>
              </div>
              <div>
                <span className="text-slate-500">Registered Area:</span>
                <div className="font-semibold text-slate-800">{area} {areaUnit}</div>
              </div>
            </div>

            <div className="text-xs border-t border-slate-200 pt-3">
              <span className="text-slate-500">Location Description:</span>
              <div className="font-semibold text-slate-800 mt-0.5">{location}</div>
            </div>
          </div>

          {/* Cryptographic & Blockchain Hashes */}
          <div className="border border-emerald-200 bg-emerald-50/60 rounded-xl p-4 text-xs space-y-2">
            <div className="font-bold text-emerald-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              Cryptographic Audit Proofs
            </div>
            <div>
              <span className="text-slate-600 font-medium">Deed SHA-256 Hash:</span>
              <div className="font-mono text-[11px] text-slate-800 break-all bg-white/80 p-1.5 rounded border border-emerald-200 mt-0.5">
                {documentHash || "Recorded in smart contract"}
              </div>
            </div>
            <div>
              <span className="text-slate-600 font-medium">IPFS Content Identifier (CID):</span>
              <div className="font-mono text-[11px] text-slate-800 break-all bg-white/80 p-1.5 rounded border border-emerald-200 mt-0.5">
                {ipfsCID || "IPFS Decentralized Storage"}
              </div>
            </div>
            <div>
              <span className="text-slate-600 font-medium">Blockchain Settlement Transaction:</span>
              <div className="font-mono text-[11px] text-indigo-700 break-all bg-white/80 p-1.5 rounded border border-emerald-200 mt-0.5">
                {txHash ? `${txHash} (Block #${blockNumber || "Local"})` : "Smart Contract State"}
              </div>
            </div>
          </div>

          {/* Disclaimer Banner */}
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-3 text-[11px] text-amber-800 leading-relaxed">
            <span className="font-bold">Academic Demonstration Notice: </span>
            This verification certificate is generated by the Blockchain Land Registry demonstration prototype.
            It provides tamper-evident audit logs and hash validation for system records. It does not substitute
            statutory title deed registration under state revenue laws.
          </div>
        </div>

        {/* Modal Actions */}
        <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={handlePrint}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            Print Receipt
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
            >
              Close
            </button>
            {downloadUrl && (
              <a
                href={downloadUrl}
                download
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-700 text-white flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
