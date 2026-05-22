import type { ApiResponse, JwtTokens, User } from "@/types";
import { apiGet, apiPost } from "@/service/api";
import { clearStoredTokens, persistTokens } from "@/service/api-client";

export interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  tokens: JwtTokens;
  user: User;
}

interface LogoutResponse {
  message: string;
}

const authRoutes = {
  login: "/auth/login",
  logout: "/auth/logout",
  profile: "/auth/me",
};

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await apiPost<ApiResponse<LoginResponse>>(authRoutes.login, credentials);
  persistTokens(response.data.tokens);
  return response.data;
}

export async function logout(): Promise<string> {
  const response = await apiPost<ApiResponse<LogoutResponse>>(authRoutes.logout, {});
  clearStoredTokens();
  return response.data.message;
}

export async function fetchCurrentUser(): Promise<User> {
  const response = await apiGet<ApiResponse<User>>(authRoutes.profile);
  return response.data;
}
