import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
  withCredentials: true,
});

let isRefreshing = false;
let pendingQueue: Array<() => void> = [];

// The app (see useAuth.ts) registers a handler here so this file can
// trigger a logout without importing react-query or next/navigation.
let onSessionExpired: (() => void) | null = null;
export function setSessionExpiredHandler(handler: () => void) {
  onSessionExpired = handler;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Never try to "refresh" the refresh call itself — treat its failure
    // as a real, final logout.
    if (originalRequest?.url?.includes("/auth/refresh")) {
      pendingQueue = [];
      isRefreshing = false;
      onSessionExpired?.();
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingQueue.push(() =>
            api(originalRequest).then(resolve).catch(reject),
          );
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await api.post("/auth/refresh");
        pendingQueue.forEach((cb) => cb());
        pendingQueue = [];
        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshError) {
        pendingQueue = [];
        isRefreshing = false;
        onSessionExpired?.(); // <-- this is what you're missing
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
