import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { api } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const checkSession = useCallback(async (signal) => {
    setStatus("loading");
    setError("");

    try {
      const account = await api("/auth/me", { signal });

      if (signal?.aborted) return;

      setUser(account);
      setStatus("ready");
    } catch (err) {
      if (signal?.aborted) return;

      if (err.status === 401) {
        setUser(null);
        setStatus("ready");
      } else {
        setError(err.message);
        setStatus("error");
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    checkSession(controller.signal);

    return () => controller.abort();
  }, [checkSession]);

  async function login(email, password) {
    const account = await api("/auth/login", {
      method: "POST",
      body: { email, password },
    });

    setUser(account);
    setStatus("ready");
  }

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
    setStatus("ready");
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        error,
        login,
        logout,
        retry: () => checkSession(),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth requires AuthProvider");
  }

  return context;
}