import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../types";
import { propertyApi, transferApi, fraudApi, adminApi, walletApi } from "../services/api";
import { StatusBadge } from "../components/StatusBadge";
import { FraudBadge } from "../components/FraudBadge";
import {
  Building2,
  FilePlus,
  ArrowRightLeft,
  ShieldAlert,
  Search,
  CheckCircle,
  FileCheck2,
  FileText,
  Users,
  Activity,
  Cpu,
  ArrowRight,
  TrendingUp,
  Coins,
  Scale,
  Landmark,
  Clock,
  Check,
  Lock,
  Eye,
  ShieldCheck,
  XCircle,
  RefreshCw,
  X,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [landownerData, setLandownerData] = useState<{ properties: any[]; transfers: any[]; applications: any[] }>({
    properties: [],
    transfers: [],
    applications: [],
  });
  const [registrarData, setRegistrarData] = useState<{ applications: any[]; transfers: any[]; alerts: any[] }>({
    applications: [],
    transfers: [],
    alerts: [],
  });
  const [buyerData, setBuyerData] = useState<{ transfers: any[]; availableProperties: any[] }>({
    transfers: [],
    availableProperties: [],
  });
  const [adminStats, setAdminStats] = useState<any>(null);
  const [refreshingRegistrar, setRefreshingRegistrar] = useState(false);
  const [inspectModalApp, setInspectModalApp] = useState<any | null>(null);

  const refreshRegistrarData = () => {
    setRefreshingRegistrar(true);
    Promise.all([
      propertyApi.getApplications(),
      transferApi.getAll(),
      fraudApi.getAlerts({ status: "OPEN" }),
    ])
      .then(([appRes, transRes, alertRes]) => {
        setRegistrarData({
          applications: appRes.data.applications || [],
          transfers: transRes.data.transfers || [],
          alerts: alertRes.data.alerts || [],
        });
      })
      .catch((err) => {
        console.error("Error refreshing registrar data:", err);
      })
      .finally(() => setRefreshingRegistrar(false));
  };

  useEffect(() => {
    if (!user) return;
    setLoading(true);

    if (user.role === UserRole.LANDOWNER) {
      Promise.all([
        propertyApi.getMyProperties(),
        transferApi.getAll(),
        propertyApi.getApplications({ applicantId: user.id }),
        walletApi.getDetails().catch(() => null),
      ])
        .then(([propRes, transRes, appRes, walletRes]) => {
          setLandownerData({
            properties: propRes.data.properties || [],
            transfers: transRes.data.transfers || [],
            applications: appRes.data.applications || [],
          });
          if (walletRes?.data?.wallet) {
            setWalletBalance(walletRes.data.wallet.balance);
          }
        })
        .finally(() => setLoading(false));
    } else if (user.role === UserRole.REGISTRAR) {
      Promise.all([
        propertyApi.getApplications(),
        transferApi.getAll(),
        fraudApi.getAlerts({ status: "OPEN" }),
      ])
        .then(([appRes, transRes, alertRes]) => {
          setRegistrarData({
            applications: appRes.data.applications || [],
            transfers: transRes.data.transfers || [],
            alerts: alertRes.data.alerts || [],
          });
        })
        .finally(() => setLoading(false));
    } else if (user.role === UserRole.BUYER) {
      Promise.all([
        transferApi.getAll(),
        propertyApi.getAll({ forSale: true }),
        walletApi.getDetails().catch(() => null),
      ])
        .then(([transRes, propRes, walletRes]) => {
          setBuyerData({
            transfers: transRes.data.transfers || [],
            availableProperties: propRes.data.properties || [],
          });
          if (walletRes?.data?.wallet) {
            setWalletBalance(walletRes.data.wallet.balance);
          }
        })
        .finally(() => setLoading(false));
    } else if (user.role === UserRole.ADMIN) {
      adminApi
        .getDashboardStats()
        .then((res) => {
          setAdminStats(res.data.stats);
        })
        .finally(() => setLoading(false));
    }
  }, [user]);

  if (!user) {
    return (
      <div className="p-8 text-center text-slate-500">
        Please log in to access your role-based dashboard.
      </div>
    );
  }

  const CHART_COLORS = ["#0284c7", "#059669", "#7c3aed", "#d97706", "#dc2626"];

  const isFullScreenRole = user?.role === UserRole.LANDOWNER || user?.role === UserRole.REGISTRAR;

  return (
    <div className={isFullScreenRole ? "h-full flex flex-col gap-2.5 min-h-0 overflow-hidden" : "space-y-6"}>
      {/* Header Banner */}
      <div
        className={`civic-card bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 ${
          isFullScreenRole ? "px-4 py-2.5 rounded-xl shadow-xs" : "p-6"
        }`}
      >
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-sky-400 tracking-wider">
              {user.role} Workspace
            </span>
            <span className="text-slate-500 text-xs">•</span>
            <h1 className={`${isFullScreenRole ? "text-base sm:text-lg" : "text-2xl"} font-bold text-white`}>
              Welcome, {user.fullName}
            </h1>
          </div>
          <p className="text-[11px] text-slate-300 max-w-xl truncate">
            {user.role === UserRole.LANDOWNER && "Manage your registered land parcels, track pending deed applications, and review buyer offers."}
            {user.role === UserRole.BUYER && "Explore verified lands listed for sale, submit purchase proposals, and track your escrow payments."}
            {user.role === UserRole.REGISTRAR && "Inspect land registration applications, verify duplicate surveys, and settle authorized transfers on blockchain."}
            {user.role === UserRole.ADMIN && "System-wide administration, user management, audit trails, and decentralized ledger monitoring."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {user.role === UserRole.LANDOWNER && (
            <>
              <Link
                to="/register-land"
                className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm shadow-sky-600/30"
              >
                <FilePlus className="w-3.5 h-3.5" />
                Register New Land
              </Link>
              <Link
                to="/wallet"
                className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Coins className="w-3.5 h-3.5" />
                My Wallet
              </Link>
            </>
          )}

          {user.role === UserRole.BUYER && (
            <>
              <Link
                to="/search"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Search className="w-4 h-4" />
                Browse Available Lands
              </Link>
              <Link
                to="/wallet"
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Coins className="w-4 h-4" />
                My Wallet
              </Link>
            </>
          )}

          {user.role === UserRole.REGISTRAR && (
            <>
              <Link
                to="/registrar-review"
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                Review Applications
              </Link>
              <Link
                to="/transfers"
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" />
                Review Transfers
              </Link>
            </>
          )}

          {user.role === UserRole.ADMIN && (
            <>
              <Link
                to="/admin/users"
                className="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md"
              >
                <Users className="w-4 h-4" />
                User Management
              </Link>
              <Link
                to="/registrar-review"
                className="px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md"
              >
                <FileCheck2 className="w-4 h-4" />
                Review Queue
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ============================================================ */}
      {/* 1. LANDOWNER DASHBOARD VIEW (FULL-SCREEN RESPONSIVE WORKBENCH) */}
      {/* ============================================================ */}
      {user.role === UserRole.LANDOWNER && (
        <div className="h-full flex flex-col gap-2.5 min-h-0 overflow-hidden">
          {/* Quick Stats Grid - Compact */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
            <div className="civic-card p-3">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-semibold uppercase">My Properties</span>
                <Building2 className="w-3.5 h-3.5 text-sky-600" />
              </div>
              <div className="text-xl font-bold text-slate-900">{landownerData.properties.length}</div>
              <div className="text-[10px] text-slate-500">Parcels registered in your name</div>
            </div>

            <div className="civic-card p-3">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-semibold uppercase">Pending Registrations</span>
                <Activity className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <div className="text-xl font-bold text-amber-600">
                {landownerData.applications.filter((a) => a.status === "PENDING_REVIEW" || a.status === "PENDING_VERIFICATION").length}
              </div>
              <div className="text-[10px] text-slate-500">Awaiting registrar deed review</div>
            </div>

            <div className="civic-card p-3">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-semibold uppercase">Buyer Offers Received</span>
                <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-600" />
              </div>
              <div className="text-xl font-bold text-indigo-600">
                {landownerData.transfers.filter((t) => t.status === "PENDING_SELLER_SELECTION").length}
              </div>
              <div className="text-[10px] text-slate-500">Waiting for your selection</div>
            </div>

            <div className="civic-card p-3">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-semibold uppercase">My Wallet Balance</span>
                <Coins className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div className="text-xl font-bold text-emerald-600">
                ₹{walletBalance !== null ? walletBalance.toLocaleString() : "..."} <span className="text-[10px] font-mono">LDC</span>
              </div>
              <div className="text-[10px] text-slate-500">1 LDC = ₹1.00 Demo Valuation</div>
            </div>
          </div>

          {/* 2-Column Responsive Viewport Workbench */}
          <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5 overflow-hidden">
            {/* Left Column (7 cols): My Registered Land Parcels with internal scroll */}
            <div className="lg:col-span-7 h-full flex flex-col min-h-0 civic-card overflow-hidden">
              <div className="py-2.5 px-4 shrink-0 bg-white border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-sky-600" />
                  My Registered Land Parcels ({landownerData.properties.length})
                </h2>
                <Link to="/my-properties" className="text-[11px] text-sky-600 font-semibold hover:underline flex items-center gap-1">
                  View All <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-xs">
                    <tr>
                      <th className="px-4 py-2 font-semibold">Property Title</th>
                      <th className="px-3 py-2 font-semibold">Survey / Subdiv</th>
                      <th className="px-3 py-2 font-semibold">Location</th>
                      <th className="px-3 py-2 font-semibold">Area</th>
                      <th className="px-3 py-2 font-semibold">Listing Status</th>
                      <th className="px-4 py-2 font-semibold text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {landownerData.properties.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                          No registered land parcels found yet. Click "Register New Land" to submit your deed.
                        </td>
                      </tr>
                    ) : (
                      landownerData.properties.map((property) => (
                        <tr key={property.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-2.5">
                            <div className="font-semibold text-slate-900">{property.propertyTitle}</div>
                            <div className="text-[10px] font-mono text-slate-400">{property.id}</div>
                          </td>
                          <td className="px-3 py-2.5 font-medium text-slate-700">
                            Survey {property.surveyNumber}/{property.subdivisionNumber || "00"}
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">
                            {property.village}, {property.district}
                          </td>
                          <td className="px-3 py-2.5 font-medium text-slate-800">
                            {property.area} {property.areaUnit}
                          </td>
                          <td className="px-3 py-2.5">
                            {property.isListedForSale ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                Listed: ₹{property.askingPrice?.toLocaleString()}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                                Private
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <Link
                              to={`/properties/${property.id}`}
                              className="px-2.5 py-1 rounded bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 text-[11px] font-semibold"
                            >
                              Details
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Right Column (5 cols): Applications & Incoming Offers */}
            <div className="lg:col-span-5 h-full flex flex-col gap-2.5 min-h-0 overflow-hidden">
              {/* Buyer Offers if any */}
              {landownerData.transfers.filter((t) => t.status === "PENDING_SELLER_SELECTION").length > 0 && (
                <div className="civic-card border border-indigo-200 shrink-0 max-h-40 flex flex-col overflow-hidden">
                  <div className="py-2 px-3.5 bg-indigo-50/80 border-b border-indigo-100 flex items-center justify-between shrink-0">
                    <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <ArrowRightLeft className="w-3.5 h-3.5 text-indigo-600" />
                      Incoming Offers ({landownerData.transfers.filter((t) => t.status === "PENDING_SELLER_SELECTION").length})
                    </h3>
                    <Link to="/transfers" className="text-[10px] text-indigo-700 font-bold hover:underline">
                      Manage →
                    </Link>
                  </div>
                  <div className="flex-1 min-h-0 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <tbody className="divide-y divide-slate-100">
                        {landownerData.transfers
                          .filter((t) => t.status === "PENDING_SELLER_SELECTION")
                          .map((t) => (
                            <tr key={t.id} className="hover:bg-slate-50/80">
                              <td className="px-3 py-2">
                                <div className="font-semibold text-slate-900">{t.property?.propertyTitle}</div>
                                <div className="text-[10px] text-slate-500">Buyer: {t.buyer?.fullName}</div>
                              </td>
                              <td className="px-3 py-2 text-right">
                                <div className="font-bold text-emerald-700 font-mono">₹{t.agreedPrice?.toLocaleString()}</div>
                                <Link to="/transfers" className="text-[10px] text-indigo-600 font-semibold hover:underline">
                                  Review
                                </Link>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* My Applications */}
              <div className="civic-card flex-1 min-h-0 flex flex-col overflow-hidden">
                <div className="py-2.5 px-4 shrink-0 bg-white border-b border-slate-100 flex items-center justify-between">
                  <h2 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-amber-600" />
                    My Applications ({landownerData.applications.length})
                  </h2>
                  <Link to="/register-land" className="text-[11px] text-sky-600 font-semibold hover:underline flex items-center gap-0.5">
                    + Submit Deed
                  </Link>
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 sticky top-0 z-10 shadow-xs">
                      <tr>
                        <th className="px-3 py-2 font-semibold">App ID</th>
                        <th className="px-3 py-2 font-semibold">Property</th>
                        <th className="px-3 py-2 font-semibold">Status</th>
                        <th className="px-3 py-2 font-semibold text-right">Outcome</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {landownerData.applications.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-slate-400">
                            No registration applications submitted yet. Click "+ Submit Deed" to apply.
                          </td>
                        </tr>
                      ) : (
                        landownerData.applications.map((app) => (
                          <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-3 py-2 font-mono font-bold text-slate-900">
                              {app.applicationId}
                            </td>
                            <td className="px-3 py-2">
                              <div className="font-semibold text-slate-800 truncate max-w-[140px]">{app.propertyTitle}</div>
                              <div className="text-[10px] text-slate-500">
                                Survey {app.surveyNumber}/{app.subdivisionNumber || "00"}
                              </div>
                            </td>
                            <td className="px-3 py-2">
                              <StatusBadge status={app.status} size="sm" />
                            </td>
                            <td className="px-3 py-2 text-right">
                              {app.status === "APPROVED" && (
                                <span className="text-emerald-700 font-semibold text-[10px] inline-flex items-center gap-0.5">
                                  <CheckCircle className="w-3 h-3" /> Approved
                                </span>
                              )}
                              {app.status === "REJECTED" && (
                                <span className="text-rose-700 font-medium text-[10px]">
                                  Declined
                                </span>
                              )}
                              {(app.status === "PENDING_REVIEW" || app.status === "PENDING_VERIFICATION") && (
                                <span className="text-amber-700 font-medium text-[10px]">
                                  Under Review
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. BUYER DASHBOARD VIEW */}
      {/* ============================================================ */}
      {user.role === UserRole.BUYER && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="civic-card p-5">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase">Lands Listed For Sale</span>
                <Building2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-slate-900">{buyerData.availableProperties.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">Verified parcels open for offers</div>
            </div>

            <div className="civic-card p-5">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase">My Purchase Requests</span>
                <ArrowRightLeft className="w-4 h-4 text-sky-600" />
              </div>
              <div className="text-2xl font-bold text-sky-600">{buyerData.transfers.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">Offers and transfers initiated by you</div>
            </div>

            <div className="civic-card p-5">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase">My Wallet Balance</span>
                <Coins className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-bold text-amber-600">
                ₹{walletBalance !== null ? walletBalance.toLocaleString() : "..."} <span className="text-xs font-mono">LDC</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1">1 LDC = ₹1.00 Demo Valuation</div>
            </div>
          </div>

          {/* My Submitted Purchase Requests & Offers */}
          <div className="civic-card">
            <div className="civic-card-header">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-sky-600" />
                My Submitted Purchase Requests & Offers
              </h2>
              <Link to="/transfers" className="text-xs text-sky-600 font-semibold hover:underline">
                View All Offers →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Request Ref</th>
                    <th className="px-6 py-3 font-semibold">Property Parcel</th>
                    <th className="px-6 py-3 font-semibold">Landowner</th>
                    <th className="px-6 py-3 font-semibold">Offered Consideration</th>
                    <th className="px-6 py-3 font-semibold">Escrow Payment</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                    <th className="px-6 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {buyerData.transfers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-8 text-center text-slate-400">
                        You have not submitted any purchase offers yet. Browse available lands below to make an offer.
                      </td>
                    </tr>
                  ) : (
                    buyerData.transfers.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50/80">
                        <td className="px-6 py-3.5 font-mono font-medium text-slate-800">{req.requestId}</td>
                        <td className="px-6 py-3.5 font-semibold text-slate-900">{req.property?.propertyTitle}</td>
                        <td className="px-6 py-3.5 text-slate-600">{req.seller?.fullName}</td>
                        <td className="px-6 py-3.5 font-bold text-emerald-700 font-mono">
                          {req.agreedPrice ? `₹${req.agreedPrice.toLocaleString()}` : "—"}
                        </td>
                        <td className="px-6 py-3.5">
                          {req.paymentStatus === "AWAITING_PAYMENT" ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                              <Clock className="w-3 h-3 text-amber-600" /> Awaiting Deposit
                            </span>
                          ) : req.paymentStatus === "PAYMENT_LOCKED" ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full">
                              <Lock className="w-3 h-3 text-indigo-600" /> Payment Locked
                            </span>
                          ) : req.paymentStatus === "COMPLETED" ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                              <Check className="w-3 h-3 text-emerald-600" /> Settled
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="px-6 py-3.5">
                          <StatusBadge status={req.status} />
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            to="/transfers"
                            className="font-semibold text-sky-600 hover:text-sky-800"
                          >
                            View Status
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Browse Lands Listed for Sale */}
          <div className="civic-card">
            <div className="civic-card-header">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-600" />
                Verified Lands Officially Listed for Sale
              </h2>
              <Link to="/search" className="text-xs text-emerald-600 font-bold hover:underline">
                Browse Full Catalog →
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Property Title</th>
                    <th className="px-6 py-3 font-semibold">Location</th>
                    <th className="px-6 py-3 font-semibold">Survey No.</th>
                    <th className="px-6 py-3 font-semibold">Area</th>
                    <th className="px-6 py-3 font-semibold text-right">Asking Price</th>
                    <th className="px-6 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {buyerData.availableProperties.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                        No properties currently listed for sale.
                      </td>
                    </tr>
                  ) : (
                    buyerData.availableProperties.slice(0, 5).map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80">
                        <td className="px-6 py-3.5 font-semibold text-slate-900">{p.propertyTitle}</td>
                        <td className="px-6 py-3.5 text-slate-600">
                          {p.village}, {p.district}
                        </td>
                        <td className="px-6 py-3.5 font-mono text-slate-700">
                          Survey {p.surveyNumber}/{p.subdivisionNumber || "00"}
                        </td>
                        <td className="px-6 py-3.5 font-medium text-slate-800">
                          {p.area} {p.areaUnit}
                        </td>
                        <td className="px-6 py-3.5 text-right font-bold text-emerald-700 font-mono">
                          ₹{p.askingPrice ? p.askingPrice.toLocaleString() : "Contact Owner"}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <Link
                            to={`/properties/${p.id}`}
                            className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px]"
                          >
                            Inspect & Buy
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. REGISTRAR DASHBOARD VIEW (FULL-SCREEN RESPONSIVE WORKBENCH) */}
      {/* ============================================================ */}
      {user.role === UserRole.REGISTRAR && (
        <div className="h-full flex flex-col gap-2.5 min-h-0 overflow-hidden">
          {/* Quick Stats Grid - Compact */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 shrink-0">
            <div className="civic-card p-3">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-semibold uppercase">Pending Registrations</span>
                <FileCheck2 className="w-3.5 h-3.5 text-sky-600" />
              </div>
              <div className="text-xl font-bold text-sky-700">
                {
                  registrarData.applications.filter(
                    (a) =>
                      a.status === "PENDING_VERIFICATION" ||
                      a.status === "PENDING_REVIEW" ||
                      a.status === "UNDER_INVESTIGATION"
                  ).length
                }
              </div>
              <div className="text-[10px] text-slate-500">Awaiting registrar verification</div>
            </div>

            <div className="civic-card p-3">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-semibold uppercase">Transfers in Queue</span>
                <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div className="text-xl font-bold text-emerald-600">
                {registrarData.transfers.filter((t) => t.status === "PENDING_REGISTRAR_REVIEW").length}
              </div>
              <div className="text-[10px] text-slate-500">Ready for on-chain deed settlement</div>
            </div>

            <div className="civic-card p-3">
              <div className="flex items-center justify-between text-slate-500 mb-1">
                <span className="text-[10px] font-semibold uppercase">Duplicate & Fraud Alerts</span>
                <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
              </div>
              <div className="text-xl font-bold text-rose-600">{registrarData.alerts.length}</div>
              <div className="text-[10px] text-slate-500">Flagged for survey inspection</div>
            </div>
          </div>

          {/* Pending Land Registrations Workbench */}
          <div className="civic-card flex-1 min-h-0 flex flex-col overflow-hidden">
            <div className="py-2.5 px-4 shrink-0 bg-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <FileCheck2 className="w-4 h-4 text-sky-600" />
                  Pending Land Registrations
                </h2>
                {registrarData.applications.filter(
                  (a) =>
                    a.status === "PENDING_VERIFICATION" ||
                    a.status === "PENDING_REVIEW" ||
                    a.status === "UNDER_INVESTIGATION"
                ).length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                    {
                      registrarData.applications.filter(
                        (a) =>
                          a.status === "PENDING_VERIFICATION" ||
                          a.status === "PENDING_REVIEW" ||
                          a.status === "UNDER_INVESTIGATION"
                      ).length
                    }{" "}
                    Action Required
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={refreshRegistrarData}
                  disabled={refreshingRegistrar}
                  className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold flex items-center gap-1 shadow-xs transition-all disabled:opacity-50"
                  title="Refresh pending applications list"
                >
                  <RefreshCw
                    className={`w-3 h-3 text-sky-600 ${refreshingRegistrar ? "animate-spin" : ""}`}
                  />
                  <span>{refreshingRegistrar ? "Refreshing..." : "Refresh Queue"}</span>
                </button>
                <Link
                  to="/registrar-review"
                  className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-xs transition-all"
                >
                  Open Full Review Panel →
                </Link>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 border-b border-slate-200 sticky top-0 z-10 shadow-xs">
                  <tr>
                    <th className="px-3.5 py-2 font-semibold">Application & Property</th>
                    <th className="px-3.5 py-2 font-semibold">Landowner</th>
                    <th className="px-3.5 py-2 font-semibold">Cadastral Location</th>
                    <th className="px-3 py-2 font-semibold">Submitted On</th>
                    <th className="px-3.5 py-2 font-semibold">Uploaded Documents</th>
                    <th className="px-3 py-2 font-semibold">Status & Risk</th>
                    <th className="px-3.5 py-2 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrarData.applications.filter(
                    (a) =>
                      a.status === "PENDING_VERIFICATION" ||
                      a.status === "PENDING_REVIEW" ||
                      a.status === "UNDER_INVESTIGATION"
                  ).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-10 text-center text-slate-400 space-y-2">
                        <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto" />
                        <div className="font-semibold text-slate-600">Pending review queue is clear!</div>
                        <p className="text-xs text-slate-400">
                          All submitted land registrations have been processed. Click Refresh Queue to check for new citizen submissions.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    registrarData.applications
                      .filter(
                        (a) =>
                          a.status === "PENDING_VERIFICATION" ||
                          a.status === "PENDING_REVIEW" ||
                          a.status === "UNDER_INVESTIGATION"
                      )
                      .map((app) => (
                        <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-3.5 py-2.5">
                            <div className="font-mono font-bold text-slate-900">{app.applicationId}</div>
                            <div className="font-semibold text-slate-800 text-[11px] truncate max-w-[180px]">{app.propertyTitle}</div>
                            <div className="text-[10px] text-slate-500">
                              {app.area} {app.areaUnit} • {app.propertyType || "Agricultural"}
                            </div>
                          </td>

                          <td className="px-3.5 py-2.5">
                            <div className="font-bold text-slate-900">{app.applicant?.fullName || "Citizen Landowner"}</div>
                            <div className="text-[10px] font-mono text-slate-500 truncate max-w-[130px]">
                              {app.applicant?.email}
                            </div>
                          </td>

                          <td className="px-3.5 py-2.5 text-slate-700">
                            <div className="font-semibold text-slate-900">
                              Survey #{app.surveyNumber}/{app.subdivisionNumber || "00"}
                            </div>
                            <div className="text-[10px] text-slate-600">{app.village}, {app.district}</div>
                          </td>

                          <td className="px-3.5 py-2.5 text-slate-600 whitespace-nowrap">
                            <div className="font-medium text-slate-800">
                              {new Date(app.submittedAt).toLocaleDateString("en-IN", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {new Date(app.submittedAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </div>
                          </td>

                          <td className="px-3.5 py-2.5">
                            {app.documents && app.documents.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-[180px]">
                                {app.documents.map((doc: any, idx: number) => {
                                  const label =
                                    doc.documentType === "RTC_PAHANI"
                                      ? "RTC"
                                      : doc.documentType === "SALE_DEED"
                                      ? "Sale Deed"
                                      : doc.documentType === "ENCUMBRANCE_CERT"
                                      ? "EC"
                                      : doc.documentType === "VAMSHAVRUKSHA"
                                      ? "Family Tree"
                                      : "Doc";
                                  return (
                                    <button
                                      key={doc.id || idx}
                                      type="button"
                                      onClick={() => setInspectModalApp(app)}
                                      className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold border ${
                                        doc.isVerified
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                                          : "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100"
                                      }`}
                                      title={`Click to inspect ${label}: ${doc.fileName} in viewer`}
                                    >
                                      <span>{label}</span>
                                      {doc.isVerified ? (
                                        <Check className="w-2.5 h-2.5 text-emerald-600" />
                                      ) : null}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <span className="text-[10px] text-slate-400 italic">No files attached</span>
                            )}
                          </td>

                          <td className="px-3.5 py-2.5 space-y-0.5">
                            <div>
                              <StatusBadge status={app.status} size="sm" />
                            </div>
                            <div>
                              <FraudBadge level={app.fraudRiskLevel} score={app.fraudRiskScore} />
                            </div>
                          </td>

                          <td className="px-3.5 py-2.5 text-right">
                            <div className="flex flex-wrap items-center justify-end gap-1 min-w-[280px]">
                              <Link
                                to={`/registrar-review?appId=${app.id}&action=details`}
                                className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] inline-flex items-center gap-1 border border-slate-200 transition-colors"
                                title="View full application specifications"
                              >
                                <Eye className="w-3 h-3 text-slate-600" />
                                <span>Details</span>
                              </Link>

                              <button
                                type="button"
                                onClick={() => setInspectModalApp(app)}
                                className="px-2 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-[11px] inline-flex items-center gap-1 border border-indigo-200 transition-colors"
                                title="Inspect uploaded documents in modal viewer"
                              >
                                <FileText className="w-3 h-3 text-indigo-600" />
                                <span>Inspect</span>
                              </button>

                              <Link
                                to={`/registrar-review?appId=${app.id}&action=verify`}
                                className="px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-[11px] inline-flex items-center gap-1 border border-amber-200 transition-colors"
                                title="Verify OCR parameter concordance & Bhoomi signatures"
                              >
                                <ShieldCheck className="w-3 h-3 text-amber-600" />
                                <span>Verify</span>
                              </Link>

                              <Link
                                to={`/registrar-review?appId=${app.id}&action=approve`}
                                className="px-2 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] inline-flex items-center gap-1 shadow-xs transition-colors"
                                title="Authorize and commit title to blockchain ledger"
                              >
                                <CheckCircle className="w-3 h-3" />
                                <span>Approve</span>
                              </Link>

                              <Link
                                to={`/registrar-review?appId=${app.id}&action=reject`}
                                className="px-2 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] inline-flex items-center gap-1 shadow-xs transition-colors"
                                title="Decline land registration with formal justification"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>Reject</span>
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 4. ADMIN DASHBOARD VIEW */}
      {/* ============================================================ */}
      {user.role === UserRole.ADMIN && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="civic-card p-5">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase">Total Registered</span>
                <Building2 className="w-4 h-4 text-sky-600" />
              </div>
              <div className="text-2xl font-bold text-sky-700">{adminStats?.properties?.total ?? 15}</div>
              <div className="text-[11px] text-slate-500 mt-1">Active: {adminStats?.properties?.active ?? 14}</div>
            </div>

            <div className="civic-card p-5">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase">Total System Users</span>
                <Users className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-2xl font-bold text-indigo-600">{adminStats?.users?.total ?? 11}</div>
              <div className="text-[11px] text-slate-500 mt-1">Landowners, Buyers, Registrars</div>
            </div>

            <div className="civic-card p-5">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase">Settled Transfers</span>
                <ArrowRightLeft className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-emerald-600">{adminStats?.transfers?.completed ?? 3}</div>
              <div className="text-[11px] text-slate-500 mt-1">Pending: {adminStats?.transfers?.pending ?? 2}</div>
            </div>

            <div className="civic-card p-5">
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-xs font-semibold uppercase">Fraud Alerts Detected</span>
                <ShieldAlert className="w-4 h-4 text-rose-600" />
              </div>
              <div className="text-2xl font-bold text-rose-600">{adminStats?.fraud?.totalAlerts ?? 4}</div>
              <div className="text-[11px] text-slate-500 mt-1">Open: {adminStats?.fraud?.openAlerts ?? 3}</div>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="civic-card p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Land Parcels by Property Type
                </h3>
                <TrendingUp className="w-4 h-4 text-sky-600" />
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={adminStats?.charts?.propertyTypes || [
                        { name: "Agricultural", count: 8 },
                        { name: "Residential", count: 4 },
                        { name: "Commercial", count: 2 },
                        { name: "Industrial", count: 1 },
                      ]}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={75}
                      label
                    >
                      {(adminStats?.charts?.propertyTypes || [1, 2, 3, 4]).map((_: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="civic-card p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Parcel Distribution by District
                </h3>
                <Building2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={adminStats?.charts?.districts || [
                      { name: "Bengaluru Urban", count: 9 },
                      { name: "Mysuru", count: 2 },
                      { name: "Dakshina Kannada", count: 1 },
                      { name: "Hassan", count: 1 },
                      { name: "Mandya", count: 1 },
                    ]}
                  >
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Document Inspection Modal - Opens in viewer instead of expanding page */}
      {inspectModalApp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-5 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-600" /> Document Inspection Viewer
                </h3>
                <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                  Application: {inspectModalApp.applicationId} • Survey No. {inspectModalApp.surveyNumber} ({inspectModalApp.village})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectModalApp(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-600 leading-relaxed">
              Applicant: <span className="font-semibold text-slate-900">{inspectModalApp.applicant?.fullName}</span> ({inspectModalApp.applicant?.email})
            </div>

            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {inspectModalApp.documents && inspectModalApp.documents.length > 0 ? (
                inspectModalApp.documents.map((doc: any) => {
                  const labelMap: Record<string, string> = {
                    RTC_PAHANI: "Karnataka Bhoomi RTC / Pahani",
                    SALE_DEED: "Registered Sale Deed (Kaveri)",
                    ENCUMBRANCE_CERT: "Encumbrance Certificate (Form 15)",
                    VAMSHAVRUKSHA: "Vamshavruksha / Family Tree",
                  };
                  return (
                    <div key={doc.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-900">
                          {labelMap[doc.documentType] || doc.documentType}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          doc.isVerified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}>
                          {doc.isVerified ? "FORMAT VERIFIED" : "PENDING INSPECTION"}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-700 truncate" title={doc.fileName}>
                        File: {doc.fileName}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-200">
                        <div className="truncate" title={doc.documentHash}>
                          <span className="text-slate-400">SHA-256: </span>{doc.documentHash ? `${doc.documentHash.substring(0, 20)}...` : "Available"}
                        </div>
                        <div className="flex items-center justify-between text-sky-700">
                          <span className="truncate" title={doc.ipfsCID}>
                            <span className="text-slate-400">CID: </span>{doc.ipfsCID ? `${doc.ipfsCID.substring(0, 18)}...` : "Pinned"}
                          </span>
                          {doc.ipfsCID && (
                            <a
                              href={`/api/v1/documents/ipfs/${doc.ipfsCID}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sky-600 hover:text-sky-800 font-bold ml-1 flex items-center gap-0.5"
                            >
                              <span>Inspect IPFS</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-6 text-slate-400 text-xs">
                  No documents found for this application.
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <Link
                to={`/registrar-review?appId=${inspectModalApp.id}&action=inspect`}
                className="text-xs text-indigo-600 font-bold hover:underline"
              >
                Open Full OCR Concordance Review →
              </Link>
              <button
                type="button"
                onClick={() => setInspectModalApp(null)}
                className="px-4 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Close Viewer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
