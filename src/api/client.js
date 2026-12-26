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

/** Resolve relative Django /media/... URLs against the backend origin. */
export function resolveMediaUrl(url) {
  if (!url) return null;
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  try {
    const origin = new URL(API_BASE_URL, window.location.origin).origin;
    const normalizedPath = url.startsWith("/") ? url : `/${url}`;
    return `${origin}${normalizedPath}`;
  } catch {
    return url;
  }
}

/** Pick the after-repair / resolution photo URL from a fault or its RESOLVED log. */
export function getResolutionPhotoUrl(fault) {
  if (!fault) return null;
  const fromFault =
    fault.resolutionPhotoUrl ||
    fault.resolution_photo_url ||
    fault.resolution_photo ||
    fault.resolvedPhotoUrl ||
    fault.resolved_photo ||
    fault.fixed_photo ||
    fault.after_photo;
  if (fromFault) return resolveMediaUrl(fromFault);

  const resolvedLog = fault.logs?.find(
    (l) =>
      l.status === "RESOLVED" &&
      (l.photoUrl || l.photo_url || l.photo || l.resolution_photo || l.image_url || l.image)
  );
  const fromLog =
    resolvedLog?.photoUrl ||
    resolvedLog?.photo_url ||
    resolvedLog?.photo ||
    resolvedLog?.resolution_photo ||
    resolvedLog?.image_url ||
    resolvedLog?.image;
  return resolveMediaUrl(fromLog);
}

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
