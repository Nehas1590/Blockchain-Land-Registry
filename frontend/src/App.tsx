import React from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { Footer } from "./components/Footer";
import { UserRole } from "./types";
import { ShieldAlert } from "lucide-react";

// 20 Pages
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { RegisterLandPage } from "./pages/RegisterLandPage";
import { MyPropertiesPage } from "./pages/MyPropertiesPage";
import { PropertyDetailsPage } from "./pages/PropertyDetailsPage";
import { UploadDocumentsPage } from "./pages/UploadDocumentsPage";
import { IpfsVerificationPage } from "./pages/IpfsVerificationPage";
import { SearchLandPage } from "./pages/SearchLandPage";
import { PublicVerificationPage } from "./pages/PublicVerificationPage";
import { OwnershipTransferPage } from "./pages/OwnershipTransferPage";
import { TransactionHistoryPage } from "./pages/TransactionHistoryPage";
import { FraudDashboardPage } from "./pages/FraudDashboardPage";
import { FraudAlertDetailsPage } from "./pages/FraudAlertDetailsPage";
import { RegistrarReviewPage } from "./pages/RegistrarReviewPage";
import { ApplicationDetailsPage } from "./pages/ApplicationDetailsPage";
import { AdminUsersPage } from "./pages/AdminUsersPage";
import { BlockchainExplorerPage } from "./pages/BlockchainExplorerPage";
import { ReportsReceiptsPage } from "./pages/ReportsReceiptsPage";
import { ProfileSettingsPage } from "./pages/ProfileSettingsPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { DisputeManagementPage } from "./pages/DisputeManagementPage";
import { GovernmentIntegrationPage } from "./pages/GovernmentIntegrationPage";
import { BhoomiLedgerPage } from "./pages/BhoomiLedgerPage";
import { WalletPage } from "./pages/WalletPage";

// Role Protected Route Guard
const ProtectedRoute: React.FC<{
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}> = ({ allowedRoles, children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-sky-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white border border-rose-200 rounded-2xl shadow-sm text-center">
        <div className="w-14 h-14 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-100">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 mb-1">Access Restricted (403 Forbidden)</h2>
        <p className="text-slate-600 text-xs mb-5">
          Your account role (<span className="font-semibold text-rose-700">{user.role}</span>) is not authorized to access this module.
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-sky-600 text-white font-medium text-xs rounded-lg hover:bg-sky-700 transition"
        >
          Return to My Dashboard
        </Link>
      </div>
    );
  }

  return <>{children}</>;
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();

  // Hide sidebar on landing, login, register
  const isPublicPage = ["/", "/login", "/register"].includes(location.pathname);
  const showSidebar = user && !isPublicPage;
  const isLoginPage = location.pathname === "/login";
  const isFullScreenDashboard =
    location.pathname === "/dashboard" &&
    user &&
    (user.role === UserRole.LANDOWNER || user.role === UserRole.REGISTRAR);

  return (
    <div
      className={`min-h-screen flex flex-col ${isLoginPage ? "bg-[#F9F8F5]" : "bg-slate-50"} ${
        isFullScreenDashboard ? "h-screen overflow-hidden" : ""
      }`}
    >
      <Navbar />
      <div className={`flex-1 flex ${isFullScreenDashboard ? "overflow-hidden" : ""}`}>
        {showSidebar && <Sidebar />}
        <main
          className={`flex-1 ${
            isLoginPage
              ? "p-0 max-w-none w-full"
              : isFullScreenDashboard
              ? "p-3 sm:p-4 max-w-none w-full overflow-hidden flex flex-col min-h-0"
              : "p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full"
          }`}
        >
          {children}
        </main>
      </div>
      {!isLoginPage && !isFullScreenDashboard && <Footer />}
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify" element={<PublicVerificationPage />} />
            <Route path="/search" element={<SearchLandPage />} />
            <Route path="/bhoomi-ledger" element={<BhoomiLedgerPage />} />

            {/* Common Authenticated Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/properties/:id"
              element={
                <ProtectedRoute>
                  <PropertyDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transfers"
              element={
                <ProtectedRoute>
                  <OwnershipTransferPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transactions"
              element={
                <ProtectedRoute>
                  <TransactionHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/wallet"
              element={
                <ProtectedRoute>
                  <WalletPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/disputes"
              element={
                <ProtectedRoute>
                  <DisputeManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfileSettingsPage />
                </ProtectedRoute>
              }
            />

            {/* Landowner Specific Routes (Admin also allowed) */}
            <Route
              path="/register-land"
              element={
                <ProtectedRoute allowedRoles={[UserRole.LANDOWNER, UserRole.ADMIN]}>
                  <RegisterLandPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-properties"
              element={
                <ProtectedRoute allowedRoles={[UserRole.LANDOWNER, UserRole.ADMIN]}>
                  <MyPropertiesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/upload-documents"
              element={
                <ProtectedRoute allowedRoles={[UserRole.LANDOWNER, UserRole.ADMIN]}>
                  <UploadDocumentsPage />
                </ProtectedRoute>
              }
            />

            {/* Registrar Specific Routes (Admin also allowed) */}
            <Route
              path="/registrar-review"
              element={
                <ProtectedRoute allowedRoles={[UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <RegistrarReviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/applications"
              element={
                <ProtectedRoute allowedRoles={[UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <RegistrarReviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/applications/:id"
              element={
                <ProtectedRoute allowedRoles={[UserRole.LANDOWNER, UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <ApplicationDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ipfs-verify"
              element={
                <ProtectedRoute allowedRoles={[UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <IpfsVerificationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fraud-dashboard"
              element={
                <ProtectedRoute allowedRoles={[UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <FraudDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/fraud-alerts/:id"
              element={
                <ProtectedRoute allowedRoles={[UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <FraudAlertDetailsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/government-integration"
              element={
                <ProtectedRoute allowedRoles={[UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <GovernmentIntegrationPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/blockchain-explorer"
              element={
                <ProtectedRoute allowedRoles={[UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <BlockchainExplorerPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={[UserRole.REGISTRAR, UserRole.ADMIN]}>
                  <ReportsReceiptsPage />
                </ProtectedRoute>
              }
            />

            {/* Admin Exclusive Routes */}
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
