import axios, { type AxiosError, type AxiosRequestConfig } from "axios";

interface RetryableRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

const axiosClient = axios.create({
  baseURL: "",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        await axios.post("/api/auth/refresh", undefined, {
          withCredentials: true,
        });

        return axiosClient(originalRequest);
      } catch {
        await axios.delete("/api/auth/logout", { withCredentials: true });
      }
    }

    return Promise.reject(error);
  },
);

axiosClient.interceptors.request.use((config) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  return config;
});

export function persistTokens(): void {
  // Tokens are intentionally stored only in HttpOnly cookies by route handlers.
}

export function clearStoredTokens(): void {
  // Tokens are intentionally stored only in HttpOnly cookies by route handlers.
}

export { axiosClient };
export default axiosClient;
