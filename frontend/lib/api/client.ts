import axios, { type InternalAxiosRequestConfig } from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  withCredentials: true,
});

// The app (see QueryProvider) registers a handler here so this file can
// clear the signed-in state without importing react-query.
let onSessionExpired: (() => void) | null = null;
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

// Concurrent requests share one refresh call.
let refreshing: Promise<void> | null = null;

function refreshSession() {
  refreshing ??= api
    .post("/auth/refresh")
    .then(
      () => undefined,
      (error) => {
        // A 401 means the session is over. Outages are not a logout.
        if (error.response?.status !== 401) throw error;
        onSessionExpired?.();
      },
    )
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config as (InternalAxiosRequestConfig & { retried?: boolean }) | undefined;

    // Only an expired access token is worth refreshing. Bad credentials and
    // signed-out visitors get other codes, and each request retries once.
    if (!request || request.retried || error.response?.data?.error !== "TOKEN_EXPIRED") {
      return Promise.reject(error);
    }
    request.retried = true;
    await refreshSession();
    // If the session ended, the cookies are gone: public data still loads and
    // protected requests fail with a plain 401.
    return api(request);
  },
);
