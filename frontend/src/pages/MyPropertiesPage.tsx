import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { propertyApi } from "../services/api";
import { Property } from "../types";
import { StatusBadge } from "../components/StatusBadge";
import { FraudBadge } from "../components/FraudBadge";
import { ReceiptModal } from "../components/ReceiptModal";
import {
  Building2,
  FilePlus,
  ArrowRightLeft,
  FileText,
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

export const MyPropertiesPage: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<Property | null>(null);

  useEffect(() => {
    propertyApi
      .getMyProperties()
      .then((res) => {
        setProperties(res.data.properties || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const filteredProperties = properties.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.propertyTitle.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.surveyNumber.includes(q) ||
      p.village.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="civic-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-sky-600" />
            My Registered Land Parcels
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Authoritative property titling records held under your cryptographic wallet signature.
          </p>
        </div>
        <Link
          to="/register-land"
          className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-sky-600/30 shrink-0"
        >
          <FilePlus className="w-4 h-4" />
          Register New Land
        </Link>
      </div>

      {/* Filter and Search */}
      <div className="civic-card p-4 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, property ID, survey number, or village..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-slate-800">{filteredProperties.length}</span> parcels
        </div>
      </div>

      {/* Properties Cards / Table */}
      {loading ? (
        <div className="civic-card p-12 text-center text-slate-400 text-xs">
          Loading registered properties...
        </div>
      ) : filteredProperties.length === 0 ? (
        <div className="civic-card p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="text-slate-700 font-semibold text-sm">No properties found</div>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You don't have any registered properties matching the query. Submit an application to register your land deed.
          </p>
          <Link
            to="/register-land"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold"
          >
            <FilePlus className="w-4 h-4" /> Register Land
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredProperties.map((property) => (
            <div key={property.id} className="civic-card p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm leading-tight">{property.propertyTitle}</h3>
                    <div className="text-[11px] font-mono text-slate-400 mt-0.5">{property.id}</div>
                  </div>
                  <StatusBadge status={property.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Survey Details</span>
                    <span className="font-semibold text-slate-800">
                      Survey {property.surveyNumber}/{property.subdivisionNumber || "00"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Extent / Area</span>
                    <span className="font-semibold text-slate-800">
                      {property.area} {property.areaUnit} ({property.propertyType})
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Jurisdiction Key</span>
                    <span className="font-mono text-[11px] text-slate-700 font-medium truncate block">
                      {property.jurisdictionKey}
                    </span>
                  </div>
                </div>

                {property.latestIpfsCID && (
                  <div className="text-[11px] flex items-center justify-between text-slate-500 border-t border-slate-100 pt-2">
                    <span>IPFS Document:</span>
                    <span className="font-mono text-sky-700 font-semibold truncate max-w-[200px]">
                      {property.latestIpfsCID}
                    </span>
                  </div>
                )}

                {property.transferRequests &&
                  property.transferRequests.filter((t) => t.status === "PENDING_SELLER_SELECTION").length > 0 && (
                    <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        {property.transferRequests.filter((t) => t.status === "PENDING_SELLER_SELECTION").length} Purchase Offer(s) Awaiting Decision
                      </span>
                      <Link
                        to="/transfers"
                        className="text-xs font-bold text-amber-800 underline hover:text-amber-950"
                      >
                        Accept / Decline →
                      </Link>
                    </div>
                  )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedReceipt(property)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium flex items-center gap-1 transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  Receipt / PDF
                </button>

                <div className="flex items-center gap-2">
                  <Link
                    to="/transfers"
                    className="px-3 py-1.5 rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-600" />
                    Transfer
                  </Link>

                  <Link
                    to={`/properties/${property.id}`}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                  >
                    Details <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Receipt Modal Preview */}
      {selectedReceipt && (
        <ReceiptModal
          isOpen={Boolean(selectedReceipt)}
          onClose={() => setSelectedReceipt(null)}
          title="Land Registration Certificate"
          receiptId={`REG-${selectedReceipt.id}`}
          propertyId={selectedReceipt.id}
          jurisdictionKey={selectedReceipt.jurisdictionKey}
          ownerName={selectedReceipt.registeredOwner?.fullName || "Current Registered Owner"}
          surveyNumber={selectedReceipt.surveyNumber}
          subdivisionNumber={selectedReceipt.subdivisionNumber}
          area={selectedReceipt.area}
          areaUnit={selectedReceipt.areaUnit}
          location={`${selectedReceipt.locationDesc}, ${selectedReceipt.village}, ${selectedReceipt.district}`}
          status={selectedReceipt.status}
          documentHash={selectedReceipt.latestDocumentHash}
          ipfsCID={selectedReceipt.latestIpfsCID}
          txHash={selectedReceipt.blockchainTxHash}
          blockNumber={selectedReceipt.blockNumber}
          timestamp={new Date(selectedReceipt.registeredAt).toLocaleString()}
          downloadUrl={`/api/v1/reports/receipts/property/${selectedReceipt.id}`}
        />
      )}
    </div>
  );
};
