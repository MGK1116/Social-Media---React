import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getProfile, normUser } from "../api";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem("token"));

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);


  const setSession = useCallback((newToken, newUser) => {
    if (newToken) {
      localStorage.setItem("token", newToken);
      setToken(newToken);
    }
    if (newUser) setUser(normUser(newUser));
  }, []);

  const refreshUser = useCallback(async () => setUser(await getProfile()), []);

  useEffect(() => {
    const onLogout = () => logout();
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, [logout]);


  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    if (user) {
      setLoading(false);
      return;
    }
    let off = false;
    setLoading(true);
    getProfile()
      .then((u) => !off && setUser(u))
      .catch(() => !off && logout())
      .finally(() => !off && setLoading(false));
    return () => {
      off = true;
    };
  }, [token, user, logout]);

  return <AuthCtx.Provider value={{ token, user, loading, setSession, logout, refreshUser }}>{children}</AuthCtx.Provider>;
}
