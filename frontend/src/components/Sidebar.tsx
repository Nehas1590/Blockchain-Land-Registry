import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { UserRole } from "../types";
import {
  LayoutDashboard,
  Building2,
  FilePlus,
  ArrowRightLeft,
  Upload,
  CheckCircle,
  Search,
  ShieldAlert,
  Users,
  ScrollText,
  FileCheck2,
  Bell,
  Scale,
  Landmark,
  Coins,
  ShieldCheck,
  User,
  LogOut,
} from "lucide-react";

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const isActive = (path: string) => location.pathname === path;

  const NavItem = ({
    to,
    icon: Icon,
    label,
    badge,
  }: {
    to: string;
    icon: any;
    label: string;
    badge?: string;
  }) => {
    const active = isActive(to);
    return (
      <Link
        to={to}
        className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
          active
            ? "bg-sky-50 text-sky-800 font-bold border-l-4 border-sky-600 shadow-sm"
            : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
        }`}
      >
        <div className="flex items-center gap-2.5 truncate">
          <Icon className={`w-4 h-4 shrink-0 ${active ? "text-sky-600" : "text-slate-400"}`} />
          <span className="truncate">{label}</span>
        </div>
        {badge && (
          <span className="text-[10px] bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full font-bold shrink-0">
            {badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <aside className="w-64 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-4">
        {/* User Role Card */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80">
          <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Workspace</div>
          <div className="font-bold text-slate-800 text-sm mt-0.5 truncate">{user.fullName}</div>
          <div className="mt-1 flex items-center justify-between">
            <span
              className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                user.role === UserRole.ADMIN
                  ? "bg-purple-100 text-purple-800"
                  : user.role === UserRole.REGISTRAR
                  ? "bg-indigo-100 text-indigo-800"
                  : user.role === UserRole.LANDOWNER
                  ? "bg-sky-100 text-sky-800"
                  : "bg-emerald-100 text-emerald-800"
              }`}
            >
              {user.role}
            </span>
            <span className="text-[10px] text-slate-500 font-mono truncate max-w-[100px]">
              {user.jurisdiction || "Karnataka"}
            </span>
          </div>
        </div>

        {/* ============================================================ */}
        {/* 1. LANDOWNER NAVIGATION (STRICTLY RESTRICTED) */}
        {/* ============================================================ */}
        {user.role === UserRole.LANDOWNER && (
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Landowner Menu
            </div>
            <NavItem to="/dashboard" icon={LayoutDashboard} label="My Dashboard" />
            <NavItem to="/register-land" icon={FilePlus} label="My Land Registrations" badge="New" />
            <NavItem to="/my-properties" icon={Building2} label="My Properties" />
            <NavItem to="/upload-documents" icon={Upload} label="My Land Documents" />
            <NavItem to="/transfers" icon={ArrowRightLeft} label="Buyer Offers Received" />
            <NavItem to="/transactions" icon={ScrollText} label="My Transactions" />
            <NavItem to="/wallet" icon={Coins} label="My Wallet" badge="LDC" />
            <NavItem to="/notifications" icon={Bell} label="My Notifications" />
            <NavItem to="/disputes" icon={Scale} label="Land Disputes" />
          </div>
        )}

        {/* ============================================================ */}
        {/* 2. BUYER NAVIGATION (STRICTLY RESTRICTED) */}
        {/* ============================================================ */}
        {user.role === UserRole.BUYER && (
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Buyer Menu
            </div>
            <NavItem to="/dashboard" icon={LayoutDashboard} label="My Dashboard" />
            <NavItem to="/search" icon={Search} label="Browse Available Lands" badge="Active" />
            <NavItem to="/transfers" icon={ArrowRightLeft} label="My Purchase Requests" />
            <NavItem to="/transactions" icon={ScrollText} label="My Transactions" />
            <NavItem to="/wallet" icon={Coins} label="My Wallet" badge="LDC" />
            <NavItem to="/notifications" icon={Bell} label="My Notifications" />
            <NavItem to="/disputes" icon={Scale} label="My Disputes" />
          </div>
        )}

        {/* ============================================================ */}
        {/* 3. REGISTRAR NAVIGATION (STRICTLY RESTRICTED) */}
        {/* ============================================================ */}
        {user.role === UserRole.REGISTRAR && (
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              Registrar Menu
            </div>
            <NavItem to="/dashboard" icon={LayoutDashboard} label="Registrar Dashboard" />
            <NavItem to="/registrar-review" icon={FileCheck2} label="Pending Applications" badge="Review" />
            <NavItem to="/ipfs-verify" icon={CheckCircle} label="Document Verification" />
            <NavItem to="/fraud-dashboard" icon={ShieldAlert} label="Duplicate Property Checks" />
            <NavItem to="/applications" icon={ScrollText} label="Approved / Rejected Records" />
            <NavItem to="/transfers" icon={ArrowRightLeft} label="Pending Ownership Transfers" />
            <NavItem to="/verify" icon={ShieldCheck} label="Transfer Verification" />
            <NavItem to="/bhoomi-ledger" icon={Landmark} label="Bhoomi Ledger" />
            <NavItem to="/disputes" icon={Scale} label="Relevant Disputes" />
            <NavItem to="/notifications" icon={Bell} label="Registrar Notifications" />
          </div>
        )}

        {/* ============================================================ */}
        {/* 4. ADMIN NAVIGATION (FULL MONITORING & SYSTEM MANAGEMENT) */}
        {/* ============================================================ */}
        {user.role === UserRole.ADMIN && (
          <div className="space-y-1">
            <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
              System Administration
            </div>
            <NavItem to="/dashboard" icon={LayoutDashboard} label="Admin Dashboard" />
            <NavItem to="/admin/users" icon={Users} label="User Management" />
            <NavItem to="/search" icon={Building2} label="All Properties" />
            <NavItem to="/registrar-review" icon={FileCheck2} label="Registration Applications" />
            <NavItem to="/transfers" icon={ArrowRightLeft} label="Ownership Transfers" />
            <NavItem to="/transactions" icon={ScrollText} label="Transaction Monitoring" />
            <NavItem to="/disputes" icon={Scale} label="Dispute Monitoring" />
            <NavItem to="/notifications" icon={Bell} label="System Notifications" />
            <NavItem to="/fraud-dashboard" icon={ShieldAlert} label="Audit Logs" />
          </div>
        )}
      </div>

      {/* Account & Logout Section */}
      <div className="pt-4 border-t border-slate-200 space-y-1.5">
        <NavItem to="/profile" icon={User} label="Profile & Settings" />
        <button
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 hover:text-rose-800 transition"
        >
          <LogOut className="w-4 h-4 text-rose-600" />
          <span>Sign Out / Logout</span>
        </button>
      </div>
    </aside>
  );
};
