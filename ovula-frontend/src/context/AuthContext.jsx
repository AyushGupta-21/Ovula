import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authApi } from "@/api/auth.js";
import { setAuthToken, clearAuthToken } from "@/utils/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: try to refresh from httpOnly cookie
  useEffect(() => {
    const init = async () => {
      try {
        const { accessToken: token, user: userData } = await authApi.refresh();
        setAccessToken(token);
        setUser(userData);
        setAuthToken(token);
      } catch {
        // No valid session
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  // Proactive token refresh every 13 minutes (token expires in 15m)
  useEffect(() => {
    if (!accessToken) return;
    const interval = setInterval(async () => {
      try {
        const { accessToken: newToken } = await authApi.refresh();
        setAccessToken(newToken);
        setAuthToken(newToken);
      } catch {
        logout();
      }
    }, 13 * 60 * 1000);
    return () => clearInterval(interval);
  }, [accessToken]);

  const login = useCallback(async (email, password) => {
    const { user: userData, accessToken: token } = await authApi.login({ email, password });
    setUser(userData);
    setAccessToken(token);
    setAuthToken(token);
    return userData;
  }, []);

  const signup = useCallback(async (data) => {
    const { user: userData, accessToken: token } = await authApi.signup(data);
    setUser(userData);
    setAccessToken(token);
    setAuthToken(token);
    return userData;
  }, []);

  const logout = useCallback(async () => {
    try { await authApi.logout(); } catch {}
    setUser(null);
    setAccessToken(null);
    clearAuthToken();
  }, []);

  const value = { user, accessToken, loading, login, signup, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
