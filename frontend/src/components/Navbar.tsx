import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { notificationApi } from "../services/api";
import { Notification, UserRole } from "../types";
import {
  ShieldCheck,
  Search,
  Cpu,
  LogOut,
  User,
  ChevronDown,
  Layers,
  Sparkles,
  Menu,
  X,
  FileText,
  Bell,
  CheckCircle,
  AlertTriangle,
  Info,
  ShieldAlert,
  Landmark,
  FileCheck2,
  ArrowRightLeft,
  Coins,
  Building2,
} from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isLoginPage = location.pathname === "/login";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationDropdownRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = () => {
    if (!user) return;
    notificationApi
      .getMyNotifications()
      .then((res) => {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll every 15 seconds to automatically receive new notifications
      const interval = setInterval(fetchNotifications, 15000);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [user]);

  // Click outside and Escape key handling for notification dropdown
  useEffect(() => {
    if (!notificationsOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationDropdownRef.current &&
        !notificationDropdownRef.current.contains(event.target as Node)
      ) {
        setNotificationsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [notificationsOpen]);

  const handleNotificationClick = async (n: Notification) => {
    if (!n.isRead) {
      setNotifications((prev) =>
        prev.map((item) => (item.id === n.id ? { ...item, isRead: true } : item))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
      try {
        await notificationApi.markAsRead(n.id);
      } catch (err) {
        console.warn("Could not mark notification as read:", err);
      }
    }
    setNotificationsOpen(false);
    if (n.link) {
      navigate(n.link);
    }
  };

  const handleMarkAllAsRead = async () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    setUnreadCount(0);
    try {
      await notificationApi.markAllAsRead();
    } catch (err) {
      console.warn("Could not mark all notifications as read:", err);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Top System Status Bar */}
      {!isLoginPage && (
        <div className="bg-slate-900 text-slate-300 text-xs px-4 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Ethereum Blockchain Network • Localhost:8545 (ChainID 31337)</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-slate-400 text-[11px]">
            <span>IPFS Cryptographic Storage: Active</span>
            <span>•</span>
            <span className="text-emerald-400 font-medium">Registry Consensus Online</span>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-sky-600 to-indigo-700 flex items-center justify-center text-white shadow-md shadow-sky-600/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-lg leading-tight">LandRegistry</div>
              <div className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                Blockchain & IPFS Titling
              </div>
            </div>
          </Link>

          {/* Role-Governed Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {!user ? (
              <>
                <Link
                  to="/search"
                  className="px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:text-sky-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                >
                  <Search className="w-4 h-4 text-slate-500" />
                  Browse Lands
                </Link>
                <Link
                  to="/verify"
                  className="px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:text-sky-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Verify Parcel
                </Link>
                <Link
                  to="/bhoomi-ledger"
                  className="px-3 py-2 rounded-md text-sm font-semibold text-sky-800 hover:text-sky-950 hover:bg-sky-50 flex items-center gap-1.5 transition-colors border border-sky-200 bg-sky-50/60 shadow-sm"
                >
                  <Landmark className="w-4 h-4 text-sky-700" />
                  Bhoomi Ledger
                </Link>
              </>
            ) : user.role === UserRole.LANDOWNER ? (
              <>
                <Link
                  to="/my-properties"
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-sky-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                >
                  <Building2 className="w-3.5 h-3.5 text-sky-600" />
                  My Properties
                </Link>
                <Link
                  to="/register-land"
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-sky-800 bg-sky-50 hover:bg-sky-100 flex items-center gap-1.5 transition-colors border border-sky-200"
                >
                  <FileText className="w-3.5 h-3.5 text-sky-600" />
                  Register Land
                </Link>
                <Link
                  to="/transfers"
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-emerald-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-600" />
                  Buyer Offers
                </Link>
              </>
            ) : user.role === UserRole.BUYER ? (
              <>
                <Link
                  to="/search"
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 flex items-center gap-1.5 transition-colors border border-emerald-200"
                >
                  <Search className="w-3.5 h-3.5 text-emerald-600" />
                  Browse Available Lands
                </Link>
                <Link
                  to="/transfers"
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-slate-700 hover:text-sky-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-sky-600" />
                  My Purchase Requests
                </Link>
              </>
            ) : user.role === UserRole.REGISTRAR ? (
              <>
                <Link
                  to="/registrar-review"
                  className="px-3 py-1.5 rounded-md text-xs font-bold text-sky-800 bg-sky-100 hover:bg-sky-200 flex items-center gap-1.5 transition-colors border border-sky-300 shadow-sm"
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-sky-700" />
                  Review Applications
                </Link>
                <Link
                  to="/transfers"
                  className="px-3 py-1.5 rounded-md text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 flex items-center gap-1.5 transition-colors border border-emerald-200"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-600" />
                  Transfer Queue
                </Link>
                <Link
                  to="/bhoomi-ledger"
                  className="px-3 py-1.5 rounded-md text-xs font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 flex items-center gap-1.5 transition-colors border border-indigo-200"
                >
                  <Landmark className="w-3.5 h-3.5 text-indigo-600" />
                  Bhoomi Ledger
                </Link>
              </>
            ) : (
              // ADMIN
              <>
                <Link
                  to="/admin/users"
                  className="px-3 py-1.5 rounded-md text-xs font-bold text-purple-800 bg-purple-50 hover:bg-purple-100 flex items-center gap-1.5 transition-colors border border-purple-200"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-600" />
                  User Management
                </Link>
                <Link
                  to="/registrar-review"
                  className="px-3 py-1.5 rounded-md text-xs font-bold text-sky-800 bg-sky-100 hover:bg-sky-200 flex items-center gap-1.5 transition-colors border border-sky-300"
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-sky-700" />
                  Review Queue
                </Link>
                <Link
                  to="/transfers"
                  className="px-3 py-1.5 rounded-md text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 flex items-center gap-1.5 transition-colors border border-emerald-200"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-600" />
                  Transfers
                </Link>
              </>
            )}
          </nav>

          {/* Actions & User Session */}
          <div className="flex items-center gap-3">

            {/* User Session */}
            {user ? (
              <div className="flex items-center gap-2">
                {/* LandCoin Wallet */}
                <Link
                  to="/wallet"
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-amber-900 bg-gradient-to-r from-amber-100 to-amber-200 hover:from-amber-200 hover:to-amber-300 flex items-center gap-1.5 transition-all border border-amber-300 shadow-sm"
                  title="LandCoin (LDC) Wallet & Escrow"
                >
                  <Coins className="w-4 h-4 text-amber-700" />
                  <span className="hidden sm:inline">LandCoin</span> Wallet
                </Link>

                {/* Notification Bell */}
                <div className="relative" ref={notificationDropdownRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setNotificationsOpen((prev) => {
                        if (!prev) fetchNotifications();
                        return !prev;
                      });
                    }}
                    className="p-2 text-slate-600 hover:text-sky-700 rounded-lg hover:bg-slate-100 transition-colors relative"
                    title="Notifications"
                    aria-label="Toggle notifications dropdown"
                    aria-expanded={notificationsOpen}
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse shadow-sm">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>

                  {notificationsOpen && (
                    <div
                      className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-slate-200 shadow-2xl py-2 z-50 text-xs animate-in fade-in zoom-in-95"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                        <span className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                          <Bell className="w-4 h-4 text-sky-600" /> Notifications
                          {unreadCount > 0 && (
                            <span className="px-1.5 py-0.2 rounded-full bg-sky-100 text-sky-700 font-bold text-[10px]">
                              {unreadCount} new
                            </span>
                          )}
                        </span>
                        <div className="flex items-center gap-3">
                          {unreadCount > 0 && (
                            <button
                              type="button"
                              onClick={handleMarkAllAsRead}
                              className="text-slate-500 hover:text-sky-700 text-[11px] font-medium transition-colors"
                            >
                              Mark all read
                            </button>
                          )}
                          <Link
                            to="/notifications"
                            onClick={() => setNotificationsOpen(false)}
                            className="text-sky-600 hover:text-sky-800 font-semibold text-[11px]"
                          >
                            View All
                          </Link>
                        </div>
                      </div>

                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-slate-400">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.slice(0, 5).map((n) => (
                            <div
                              key={n.id}
                              onClick={() => handleNotificationClick(n)}
                              role="button"
                              tabIndex={0}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                  e.preventDefault();
                                  handleNotificationClick(n);
                                }
                              }}
                              className={`p-3 text-left w-full hover:bg-slate-50 cursor-pointer transition-colors block ${
                                !n.isRead ? "bg-sky-50/60 font-medium" : ""
                              }`}
                            >
                              <div className="flex items-start gap-2.5">
                                <span className="text-base shrink-0 pt-0.5">
                                  {n.type === "ALERT" ? "🚨" : n.type === "WARNING" ? "⚠️" : n.type === "SUCCESS" ? "✅" : "ℹ️"}
                                </span>
                                <div className="space-y-0.5 truncate flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <div className="font-bold text-slate-800 truncate">{n.title}</div>
                                    {!n.isRead && (
                                      <span className="w-2 h-2 rounded-full bg-sky-600 shrink-0" title="Unread" />
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                                    {n.message}
                                  </p>
                                  <span className="text-[10px] text-slate-400 block pt-0.5">
                                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="px-3 py-2 border-t border-slate-100 bg-slate-50 text-center rounded-b-2xl">
                        <Link
                          to="/notifications"
                          onClick={() => setNotificationsOpen(false)}
                          className="text-sky-700 font-bold hover:underline text-xs"
                        >
                          Open Notification Center →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>

                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-sky-700 text-white flex items-center justify-center font-bold text-xs">
                    {user.fullName ? user.fullName[0] : "U"}
                  </div>
                  <div className="hidden lg:block text-left">
                    <div className="text-xs font-semibold text-slate-800 line-clamp-1">{user.fullName}</div>
                    <div className="text-[10px] font-medium text-sky-700 uppercase tracking-wider">{user.role}</div>
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-700 hover:text-sky-700"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-sm shadow-sky-600/30 transition-all"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer (Role-Governed) */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-1">
          {!user ? (
            <>
              <Link
                to="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Browse Lands
              </Link>
              <Link
                to="/verify"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Verify Parcel
              </Link>
              <Link
                to="/bhoomi-ledger"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Bhoomi Ledger
              </Link>
            </>
          ) : user.role === UserRole.LANDOWNER ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-bold text-sky-900 bg-sky-50"
              >
                My Dashboard
              </Link>
              <Link
                to="/register-land"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                My Land Registrations
              </Link>
              <Link
                to="/my-properties"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                My Properties
              </Link>
              <Link
                to="/upload-documents"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                My Land Documents
              </Link>
              <Link
                to="/transfers"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Buyer Offers Received
              </Link>
              <Link
                to="/wallet"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-bold text-amber-900 bg-amber-50"
              >
                🪙 My Wallet (LandCoin)
              </Link>
              <Link
                to="/disputes"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Land Disputes
              </Link>
            </>
          ) : user.role === UserRole.BUYER ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-bold text-emerald-900 bg-emerald-50"
              >
                My Dashboard
              </Link>
              <Link
                to="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Browse Available Lands
              </Link>
              <Link
                to="/transfers"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                My Purchase Requests & Offers
              </Link>
              <Link
                to="/wallet"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-bold text-amber-900 bg-amber-50"
              >
                🪙 My Wallet (LandCoin)
              </Link>
              <Link
                to="/disputes"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                My Disputes
              </Link>
            </>
          ) : user.role === UserRole.REGISTRAR ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-bold text-indigo-900 bg-indigo-50"
              >
                Registrar Dashboard
              </Link>
              <Link
                to="/registrar-review"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Pending Registration Applications
              </Link>
              <Link
                to="/ipfs-verify"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Document Verification
              </Link>
              <Link
                to="/fraud-dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Duplicate Property Checks
              </Link>
              <Link
                to="/transfers"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Pending Ownership Transfers
              </Link>
              <Link
                to="/bhoomi-ledger"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Bhoomi Ledger
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-bold text-purple-900 bg-purple-50"
              >
                Admin Dashboard
              </Link>
              <Link
                to="/admin/users"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                User Management
              </Link>
              <Link
                to="/search"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                All Properties
              </Link>
              <Link
                to="/registrar-review"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Registration Applications
              </Link>
              <Link
                to="/transfers"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Ownership Transfers
              </Link>
              <Link
                to="/fraud-dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Audit Logs
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};
