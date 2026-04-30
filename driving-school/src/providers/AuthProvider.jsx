import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiFetch, getToken, setToken } from "../api/http.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [me, setMe] = useState(null);
  const [loading, setLoading] = useState(true);

  async function refreshMe(nextToken) {
    if (!nextToken) {
      setMe(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiFetch("/api/me");
      setMe(data.user);
    } catch {
      setMe(null);
      setToken(null);
      setTokenState(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshMe(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(() => {
    return {
      loading,
      me,
      token,
      isAuthed: Boolean(token && me),
      async login({ email, password }) {
        const data = await apiFetch("/api/auth/login", {
          method: "POST",
          body: { email, password },
          auth: false,
        });
        setToken(data.token);
        setTokenState(data.token);
        await refreshMe(data.token);
      },
      async register({ email, password }) {
        await apiFetch("/api/auth/register", {
          method: "POST",
          body: { email, password },
          auth: false,
        });
      },
      logout() {
        setToken(null);
        setTokenState(null);
        setMe(null);
      },
    };
  }, [loading, me, token]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

