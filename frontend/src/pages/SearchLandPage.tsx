import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { propertyApi } from "../services/api";
import { Property, UserRole } from "../types";
import { StatusBadge } from "../components/StatusBadge";
import { FraudBadge } from "../components/FraudBadge";
import {
  Search,
  Filter,
  Building2,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Tag,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

export const SearchLandPage: React.FC = () => {
  const { user } = useAuth();
  const isBuyer = user?.role === UserRole.BUYER;
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("");
  const [status, setStatus] = useState("");
  const [forSaleOnly, setForSaleOnly] = useState(isBuyer);

  const fetchProperties = () => {
    setLoading(true);
    const params: any = {};
    if (query) params.query = query;
    if (district) params.district = district;
    if (status) params.status = status;
    if (forSaleOnly) params.forSale = "true";

    propertyApi
      .getAll(params)
      .then((res) => {
        setProperties(res.data.properties || []);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProperties();
  }, [district, status, forSaleOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProperties();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="civic-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Search className="w-5 h-5 text-sky-600" />
            {isBuyer ? "Browse Available Lands For Sale" : "Search Public Land Registry Records"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {isBuyer
              ? "Verified land parcels officially listed for sale. Inspect specifications, survey credentials, and submit purchase offers."
              : "Search registered land parcels across Karnataka by survey number, village, taluk, or jurisdiction key."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-xs font-bold border border-sky-200">
            {properties.length} {isBuyer ? "Listed Lands" : "Registered Land Parcels"}
          </span>
          <Link
            to="/verify"
            className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            Cryptographic Verifier
          </Link>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="civic-card p-5 space-y-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by survey number, property title, village, or parcel ID..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs shrink-0 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter by:
          </span>

          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-sky-500"
          >
            <option value="">All Districts</option>
            <option value="Bengaluru Urban">Bengaluru Urban</option>
            <option value="Mysuru">Mysuru</option>
            <option value="Dakshina Kannada">Dakshina Kannada</option>
            <option value="Hassan">Hassan</option>
            <option value="Mandya">Mandya</option>
            <option value="Shivamogga">Shivamogga</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-medium focus:outline-none focus:ring-1 focus:ring-sky-500"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="FLAGGED_DISPUTED">Flagged / Disputed</option>
          </select>

          <label className="flex items-center gap-1.5 cursor-pointer ml-1 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
            <input
              type="checkbox"
              checked={forSaleOnly}
              onChange={(e) => setForSaleOnly(e.target.checked)}
              className="w-3.5 h-3.5 rounded text-amber-600 focus:ring-amber-500"
            />
            <span className="text-amber-900 font-semibold text-xs">For Sale Only</span>
          </label>

          {(district || status || query || forSaleOnly) && (
            <button
              onClick={() => {
                setDistrict("");
                setStatus("");
                setQuery("");
                setForSaleOnly(false);
              }}
              className="text-xs text-sky-600 font-semibold hover:underline ml-auto"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Search Results */}
      {loading ? (
        <div className="civic-card p-12 text-center text-xs text-slate-400">Loading land records...</div>
      ) : properties.length === 0 ? (
        <div className="civic-card p-12 text-center space-y-3">
          <Building2 className="w-8 h-8 text-slate-300 mx-auto" />
          <div className="text-sm font-bold text-slate-700">No Land Records Found</div>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No active registrations match the search criteria. Try modifying your survey number or district filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {properties.map((property) => (
            <div key={property.id} className="civic-card p-5 space-y-3 flex flex-col justify-between hover:border-slate-300 transition-all">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-mono font-bold text-slate-400">{property.id}</span>
                  <div className="flex items-center gap-1.5">
                    {property.isListedForSale && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold border border-emerald-300 flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5 text-emerald-600" />
                        For Sale
                      </span>
                    )}
                    <StatusBadge status={property.status} size="sm" />
                  </div>
                </div>

                <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{property.propertyTitle}</h3>

                <div className="text-xs text-slate-600 space-y-1.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Survey No:</span>
                    <span className="font-semibold text-slate-800">
                      {property.surveyNumber}/{property.subdivisionNumber || "00"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Location:</span>
                    <span className="font-medium text-slate-700">{property.village}, {property.district}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Area:</span>
                    <span className="font-semibold text-slate-800">
                      {property.area} {property.areaUnit} ({property.propertyType})
                    </span>
                  </div>
                </div>

                {property.askingPrice ? (
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                    <span className="text-[10px] uppercase font-semibold text-emerald-800 flex items-center gap-1">
                      <Tag className="w-3 h-3 text-emerald-600" />
                      Asking Price:
                    </span>
                    <span className="font-mono text-sm font-extrabold">₹{property.askingPrice.toLocaleString()}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                    <span className="text-[10px] uppercase font-medium text-slate-400">Valuation:</span>
                    <span className="font-semibold text-slate-700">Govt Guidance Rate</span>
                  </div>
                )}

                <div className="text-[11px] text-slate-500 flex items-center justify-between pt-1">
                  <span>Recorded Owner:</span>
                  <span className="font-semibold text-slate-800">{property.registeredOwner?.fullName || "Government Record"}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <FraudBadge level={property.fraudRiskLevel} />
                <Link
                  to={`/properties/${property.id}`}
                  className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1 transition-colors shadow-sm shadow-sky-600/20"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  View & Buy <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
