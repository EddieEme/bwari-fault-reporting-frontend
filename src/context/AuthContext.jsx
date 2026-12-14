import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { login as loginRequest } from "../api/faultsApi";

const AuthContext = createContext(null);

const DEFAULT_TIMEOUT_MINUTES = 15;
const parsedTimeout = Number(import.meta.env.VITE_SESSION_TIMEOUT_MINUTES);
const SESSION_TIMEOUT_MS =
  (Number.isFinite(parsedTimeout) && parsedTimeout > 0
    ? parsedTimeout
    : DEFAULT_TIMEOUT_MINUTES) *
  60 *
  1000;

const STORAGE_KEYS = {
  ACCESS: "bwr_access_token",
  REFRESH: "bwr_refresh_token",
  USER: "bwr_user",
  LAST_ACTIVITY: "bwr_last_activity",
};

function decodeJwt(token) {
  try {
    const base64Url = token.split(".")[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

function clearSessionStorage() {
  localStorage.removeItem(STORAGE_KEYS.ACCESS);
  localStorage.removeItem(STORAGE_KEYS.REFRESH);
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.LAST_ACTIVITY);
}

function getSessionStatus() {
  try {
    const storedUser = localStorage.getItem(STORAGE_KEYS.USER);
    if (!storedUser) return { user: null, expired: false };

    const token = localStorage.getItem(STORAGE_KEYS.ACCESS);
    const decoded = token ? decodeJwt(token) : null;
    if (decoded?.exp && decoded.exp * 1000 <= Date.now()) {
      clearSessionStorage();
      return { user: null, expired: true };
    }

    const lastActivity = Number(localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY));
    if (lastActivity && Date.now() - lastActivity >= SESSION_TIMEOUT_MS) {
      clearSessionStorage();
      return { user: null, expired: true };
    }

    return { user: JSON.parse(storedUser), expired: false };
  } catch {
    clearSessionStorage();
    return { user: null, expired: false };
  }
}

export function AuthProvider({ children }) {
  const [initialSession] = useState(getSessionStatus);
  const [user, setUser] = useState(initialSession.user);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessionMessage, setSessionMessage] = useState(
    initialSession.expired ? "Your session timed out. Please sign in again." : ""
  );
  const timeoutRef = useRef(null);

  const expireSession = useCallback(
    (message = "Your session timed out due to inactivity. Please sign in again.") => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      clearSessionStorage();
      setSessionMessage(message);
      setUser(null);
    },
    []
  );

  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError("");
    setSessionMessage("");
    try {
      const data = await loginRequest({ email, password });
      const token = data.accessToken || data.access;
      if (token) {
        localStorage.setItem(STORAGE_KEYS.ACCESS, token);
      }
      if (data.refresh) {
        localStorage.setItem(STORAGE_KEYS.REFRESH, data.refresh);
      }
      const decoded = token ? decodeJwt(token) : null;
      const authedUser = data.user || {
        id: data.id || data.user_id || decoded?.user_id || decoded?.id,
        email: data.email || decoded?.email || email,
        name: data.name || data.full_name || decoded?.name || email.split("@")[0],
        role: data.role || decoded?.role || (email.includes("admin") ? "SYSTEM_ADMIN" : "SCHOOL_ADMIN"),
        school: data.school || decoded?.school,
        schoolId: data.schoolId || data.school_id || decoded?.school_id || decoded?.schoolId,
      };
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(authedUser));
      localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, String(Date.now()));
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
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    clearSessionStorage();
    setSessionMessage("");
    setUser(null);
  }, []);

  useEffect(() => {
    const onStorage = (e) => {
      if (
        e.key === null ||
        e.key === STORAGE_KEYS.USER ||
        e.key === STORAGE_KEYS.ACCESS
      ) {
        const status = getSessionStatus();
        setUser(status.user);
        if (status.user) {
          setSessionMessage("");
        } else if (status.expired) {
          setSessionMessage("Your session timed out due to inactivity. Please sign in again.");
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!user) return;

    const checkExpired = () => {
      const token = localStorage.getItem(STORAGE_KEYS.ACCESS);
      const decoded = token ? decodeJwt(token) : null;
      if (decoded?.exp && decoded.exp * 1000 <= Date.now()) {
        return true;
      }
      const lastActivity = Number(localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY));
      return Boolean(lastActivity && Date.now() - lastActivity >= SESSION_TIMEOUT_MS);
    };

    const scheduleTimer = () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      const lastActivity = Number(localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY)) || Date.now();
      const remaining = Math.max(0, SESSION_TIMEOUT_MS - (Date.now() - lastActivity));
      timeoutRef.current = setTimeout(() => {
        expireSession();
      }, remaining);
    };

    if (!localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY)) {
      localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, String(Date.now()));
    }
    scheduleTimer();

    const handleActivity = (e) => {
      if (checkExpired()) {
        e.preventDefault();
        e.stopPropagation();
        expireSession();
        return;
      }
      localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, String(Date.now()));
      scheduleTimer();
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        if (checkExpired()) {
          expireSession();
        } else {
          scheduleTimer();
        }
      }
    };

    const handleStorageActivity = (e) => {
      if (e.key === STORAGE_KEYS.LAST_ACTIVITY && e.newValue) {
        scheduleTimer();
      }
    };

    const handleUnauthorized = () => {
      expireSession("Your session expired. Please sign in again.");
    };

    window.addEventListener("pointerdown", handleActivity, true);
    window.addEventListener("keydown", handleActivity, true);
    window.addEventListener("touchstart", handleActivity, true);
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("storage", handleStorageActivity);
    window.addEventListener("bwr:unauthorized", handleUnauthorized);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      window.removeEventListener("pointerdown", handleActivity, true);
      window.removeEventListener("keydown", handleActivity, true);
      window.removeEventListener("touchstart", handleActivity, true);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("storage", handleStorageActivity);
      window.removeEventListener("bwr:unauthorized", handleUnauthorized);
    };
  }, [user, expireSession]);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, error, sessionMessage }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
