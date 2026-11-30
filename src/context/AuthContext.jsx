import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/auth.api";

const AuthContext = createContext(null);

function saveSession(auth) {
  const token = auth?.accessToken ?? auth?.token;
  if (!token) throw new Error("The authentication response did not include an accessToken.");
  localStorage.setItem("accessToken", token);
  localStorage.setItem("tokenType", auth.tokenType || "Bearer");
  const profile = {
    id: auth.userId ?? auth.id,
    name: auth.name,
    email: auth.email,
    role: auth.role
  };
  localStorage.setItem("authUser", JSON.stringify(profile));
  return profile;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("authUser") || "null"); }
    catch { return null; }
  });
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem("accessToken")));

  const clearSession = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("tokenType");
    localStorage.removeItem("authUser");
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const response = await authApi.getCurrentUser();
    const profile = response.data;
    setUser((current) => {
      const merged = { ...current, ...profile, id: profile.id ?? current?.id };
      localStorage.setItem("authUser", JSON.stringify(merged));
      return merged;
    });
    return profile;
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await authApi.login(credentials);
    const profile = saveSession(response.data);
    setUser(profile);
    try { await refreshUser(); } catch { /* Login token remains usable; /me errors are shown on protected requests. */ }
    return response.data;
  }, [refreshUser]);

  const register = useCallback(async (details) => {
    const response = await authApi.register(details);
    const token = response.data?.accessToken ?? response.data?.token;
    if (token) {
      const profile = saveSession(response.data);
      setUser(profile);
    }
    return response.data;
  }, []);

  const logout = useCallback(() => clearSession(), [clearSession]);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("accessToken");
    if (token) {
      authApi.getCurrentUser()
        .then(({ data }) => {
          if (!active) return;
          setUser((current) => ({ ...current, ...data, id: data.id ?? current?.id }));
        })
        .catch((error) => {
          // Only a 401 proves the stored JWT is no longer authenticated.
          // Do not erase a valid browser session for 403 authorization denials,
          // temporary backend errors, or network failures.
          if (active && error?.response?.status === 401) clearSession();
        })
        .finally(() => { if (active) setAuthLoading(false); });
    } else {
      setAuthLoading(false);
    }
    const onExpired = () => clearSession();
    window.addEventListener("session:expired", onExpired);
    return () => {
      active = false;
      window.removeEventListener("session:expired", onExpired);
    };
  }, [clearSession]);

  const value = useMemo(() => ({
    user,
    authLoading,
    isAuthenticated: Boolean(localStorage.getItem("accessToken") && user),
    login,
    register,
    logout,
    refreshUser
  }), [user, authLoading, login, register, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
