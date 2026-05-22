import axios, { type AxiosError, type AxiosRequestConfig } from "axios";
import type { ApiErrorResponse, JwtTokens } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "https://api.example.com";

interface RetryableRequestConfig extends AxiosRequestConfig {
  _retry?: boolean;
}

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  withCredentials: true,
});

function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem("accessToken");
}

function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem("refreshToken");
}

export function persistTokens(tokens: JwtTokens): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem("accessToken", tokens.accessToken);
  window.localStorage.setItem("refreshToken", tokens.refreshToken);
  window.localStorage.setItem("tokenExpiresAt", tokens.expiresAt);
}

export function clearStoredTokens(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem("accessToken");
  window.localStorage.removeItem("refreshToken");
  window.localStorage.removeItem("tokenExpiresAt");
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getStoredRefreshToken();

  if (!refreshToken) {
    return null;
  }

  try {
    const response = await refreshClient.post<{ data: JwtTokens }>("/auth/refresh", {
      refreshToken,
    });

    persistTokens(response.data.data);
    return response.data.data.accessToken;
  } catch (error) {
    clearStoredTokens();
    return null;
  }
}

axiosClient.interceptors.request.use(
  (config) => {
    const accessToken = getStoredAccessToken();

    if (accessToken && config.headers) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;
      const freshToken = await refreshAccessToken();

      if (freshToken) {
        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${freshToken}`,
        };

        return axiosClient(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);

export { axiosClient };
