import { createContext, useContext, useState, useCallback } from "react";
import { login as loginRequest } from "../api/faultsApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = sessionStorage.getItem("bwr_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError("");
    try {
      const data = await loginRequest({ email, password });
      const token = data.accessToken || data.access;
      if (token) {
        sessionStorage.setItem("bwr_access_token", token);
      }
      if (data.refresh) {
        sessionStorage.setItem("bwr_refresh_token", data.refresh);
      }
      const authedUser = data.user || {
        email,
        name: data.name || email.split("@")[0],
        role: data.role,
        school: data.school,
        schoolId: data.schoolId || data.school_id,
      };
      sessionStorage.setItem("bwr_user", JSON.stringify(authedUser));
      setUser(authedUser);
      return authedUser;
    } catch (e) {
      const message =
        e.response?.data?.detail ||
        e.response?.data?.message ||
        (typeof e.response?.data === "string" ? e.response?.data : null) ||
        e.message ||
        "Unable to sign in.";
      setError(message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("bwr_access_token");
    sessionStorage.removeItem("bwr_refresh_token");
    sessionStorage.removeItem("bwr_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, error }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
