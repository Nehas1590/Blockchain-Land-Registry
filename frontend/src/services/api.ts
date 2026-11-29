import axios from "axios";

const rawApiUrl = (import.meta as any).env?.VITE_API_URL;
const API_BASE_URL = rawApiUrl ? `${rawApiUrl}/api/v1` : "/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token from localStorage to outgoing requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("land_registry_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global error interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token if expired or unauthorized
      if (!window.location.pathname.includes("/login") && !window.location.pathname.includes("/register")) {
        localStorage.removeItem("land_registry_token");
        localStorage.removeItem("land_registry_user");
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (data: any) => api.post("/auth/login", data),
  register: (data: any) => api.post("/auth/register", data),
  getMe: () => api.get("/auth/me"),
  getDemoAccounts: () => api.get("/auth/demo-accounts"),
};

export const propertyApi = {
  getAll: (params?: any) => api.get("/properties", { params }),
  getLandowners: () => api.get("/properties/landowners"),
  getMyProperties: () => api.get("/properties/my-properties"),
  getById: (id: string) => api.get(`/properties/${id}`),
  apply: (formData: FormData) =>
    api.post("/properties/apply", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  validateDocument: (formData: FormData) =>
    api.post("/properties/validate-document", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getTemplateDownloadUrl: (type: string, params?: Record<string, string>) => {
    const qs = params ? new URLSearchParams(params).toString() : "";
    return `/api/v1/properties/templates/${type}${qs ? `?${qs}` : ""}`;
  },
  getApplications: (params?: any) => api.get("/properties/applications/all", { params }),
  getApplicationById: (id: string) => api.get(`/properties/applications/${id}`),
  reviewApplication: (id: string, data: { decision: string; reason: string; verifiedSurveyRecord?: boolean; verifiedDeedMatch?: boolean }) =>
    api.post(`/properties/applications/${id}/review`, data),
};

export const transferApi = {
  getAll: () => api.get("/transfers"),
  initiate: (formData: FormData) =>
    api.post("/transfers/initiate", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  buyerRequestPurchase: (formData: FormData) =>
    api.post("/transfers/buyer-request", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  buyerRespond: (id: string, action: "ACCEPT" | "REJECT", reason?: string) =>
    api.post(`/transfers/${id}/respond`, { action, reason }),
  sellerRespond: (id: string, action: "ACCEPT" | "REJECT", reason?: string) =>
    api.post(`/transfers/${id}/seller-respond`, { action, reason }),
  confirmPayment: (id: string) => api.post(`/transfers/${id}/pay`),
  registrarExecute: (id: string, decision: "APPROVED" | "REJECTED", reason: string) =>
    api.post(`/transfers/${id}/execute`, { decision, reason }),
};

export const walletApi = {
  getDetails: () => api.get("/wallet/me"),
  claimFaucet: (amount?: number) => api.post("/wallet/faucet", { amount }),
};

export const verificationApi = {
  verifyProperty: (data: { searchType: string; queryValue: string; state?: string; district?: string; taluk?: string; village?: string }) =>
    api.post("/verification/search", data),
  verifyDocumentIntegrity: (formData: FormData) =>
    api.post("/verification/document-integrity", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export const fraudApi = {
  getAlerts: (params?: any) => api.get("/fraud/alerts", { params }),
  getAlertById: (id: string) => api.get(`/fraud/alerts/${id}`),
  updateAlertStatus: (id: string, data: { status: string; resolutionNotes?: string }) =>
    api.patch(`/fraud/alerts/${id}`, data),
  getStats: () => api.get("/fraud/stats"),
};

export const blockchainApi = {
  getStatus: () => api.get("/blockchain/status"),
  getTransactions: (params?: any) => api.get("/blockchain/transactions", { params }),
  getTransactionByHash: (txHash: string) => api.get(`/blockchain/transactions/${txHash}`),
};

export const adminApi = {
  getDashboardStats: () => api.get("/admin/dashboard-stats"),
  getUsers: (params?: any) => api.get("/admin/users", { params }),
  createUser: (data: any) => api.post("/admin/users", data),
  updateUser: (id: string, data: any) => api.patch(`/admin/users/${id}`, data),
  getAuditLogs: (params?: any) => api.get("/admin/audit-logs", { params }),
};

export const documentApi = {
  verifyCid: (cid: string) => api.get(`/documents/verify-cid/${cid}`),
  getCidUrl: (cid: string) => `/api/v1/documents/ipfs/${cid}`,
};

export const notificationApi = {
  getMyNotifications: () => api.get("/notifications"),
  markAsRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch("/notifications/read-all"),
  deleteNotification: (id: string) => api.delete(`/notifications/${id}`),
};

export const disputeApi = {
  getAll: () => api.get("/disputes"),
  getMyDisputes: () => api.get("/disputes/my-disputes"),
  raise: (formData: FormData) =>
    api.post("/disputes/raise", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  respond: (id: string, formData: FormData) =>
    api.post(`/disputes/${id}/respond`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  updateStatus: (id: string, data: { status: string; registrarNotes?: string }) =>
    api.patch(`/disputes/${id}/status`, data),
};

export const governmentApi = {
  getStatus: () => api.get("/government/status"),
  verifyBhoomi: (data: { district: string; taluk: string; village: string; surveyNumber: string; hissaNumber?: string }) =>
    api.post("/government/bhoomi/verify", data),
  calculateKaveriValuation: (data: { district: string; taluk: string; village: string; propertyType: string; area: number }) =>
    api.post("/government/kaveri/valuation", data),
};

export default api;
