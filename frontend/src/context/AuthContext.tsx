import React, { createContext, useContext, useState, useEffect } from "react";
import { User, UserRole } from "../types";
import { authApi } from "../services/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginAsDemoUser: (role: "ADMIN" | "REGISTRAR" | "LANDOWNER" | "BUYER") => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("land_registry_token"));
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("land_registry_token");
      if (storedToken) {
        try {
          const res = await authApi.getMe();
          setUser(res.data.user);
        } catch (err) {
          console.warn("Session restore failed, logging out");
          localStorage.removeItem("land_registry_token");
          localStorage.removeItem("land_registry_user");
          setToken(null);
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    const { token: receivedToken, user: receivedUser } = res.data;
    localStorage.setItem("land_registry_token", receivedToken);
    localStorage.setItem("land_registry_user", JSON.stringify(receivedUser));
    setToken(receivedToken);
    setUser(receivedUser);
  };

  const loginAsDemoUser = async (role: "ADMIN" | "REGISTRAR" | "LANDOWNER" | "BUYER") => {
    const roleEmailMap: Record<string, string> = {
      ADMIN: "admin@landregistry.gov.in",
      REGISTRAR: "registrar.blr@landregistry.gov.in",
      LANDOWNER: "rajeshwar.rao@example.com",
      BUYER: "arjun.v@example.com",
    };

    const email = roleEmailMap[role] || "admin@landregistry.gov.in";
    await login(email, "Password123!");
  };

  const logout = () => {
    localStorage.removeItem("land_registry_token");
    localStorage.removeItem("land_registry_user");
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    if (token) {
      const res = await authApi.getMe();
      setUser(res.data.user);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        loginAsDemoUser,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
