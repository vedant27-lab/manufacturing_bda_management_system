import { createContext, useEffect, useMemo, useState } from "react";
import api, { authStorageKey } from "@/api/client";
import { getErrorMessage } from "@/lib/formatters";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const rawSession = localStorage.getItem(authStorageKey);
    return rawSession ? JSON.parse(rawSession) : null;
  });
  const [loading, setLoading] = useState(true);

  const persistSession = (nextSession) => {
    if (!nextSession) {
      localStorage.removeItem(authStorageKey);
      setSession(null);
      return;
    }

    localStorage.setItem(authStorageKey, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const logout = () => persistSession(null);

  const refreshCurrentUser = async () => {
    const response = await api.get("/auth/me");
    persistSession({
      token: session?.token,
      user: response.data.user,
    });
    return response.data.user;
  };

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    persistSession(response.data);
    return response.data.user;
  };

  useEffect(() => {
    let ignore = false;

    const bootstrap = async () => {
      if (!session?.token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        if (!ignore) {
          persistSession({
            token: session.token,
            user: response.data.user,
          });
        }
      } catch (error) {
        if (!ignore) {
          console.error(getErrorMessage(error));
          logout();
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    bootstrap();

    return () => {
      ignore = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user || null,
      token: session?.token || null,
      loading,
      isAuthenticated: Boolean(session?.token),
      isAdmin: session?.user?.role === "admin",
      login,
      logout,
      refreshCurrentUser,
      setSession: persistSession,
    }),
    [loading, session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

