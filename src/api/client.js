import axios from "axios";

// In production or local development, set VITE_API_BASE_URL in your .env file,
// e.g. http://127.0.0.1:8000/api/v1 or https://api.bwarilea.gov.ng/api/v1
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

// Toggle mock mode:
// Set VITE_USE_MOCK=true in .env only if you want offline mock data.
// Defaults to false so the real Django backend is used.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";

console.info(`[API Client] Mode: ${USE_MOCK ? "MOCK DATA" : "DJANGO BACKEND"}, Base URL: ${API_BASE_URL}`);

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("bwr_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // When sending FormData (e.g. file uploads), remove Content-Type so the browser
  // automatically appends the multipart boundary header.
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = error.config?.url?.includes("/auth/token");
    if (error.response?.status === 401 && !isAuthRequest && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("bwr:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

/** Extract a readable message from Axios / DRF validation errors. */
export function formatApiError(error, fallback = "Something went wrong. Please try again.") {
  const data = error?.response?.data;
  if (data) {
    if (typeof data === "string") return data;
    if (data.detail) return data.detail;
    if (data.message) return data.message;
    if (typeof data === "object") {
      const entries = Object.entries(data).map(
        ([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`
      );
      if (entries.length > 0) return entries.join(" | ");
    }
  }
  return error?.message || fallback;
}
