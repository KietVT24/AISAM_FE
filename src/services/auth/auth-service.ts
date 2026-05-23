import type {
  ForgotPasswordPayload,
  GenericResponse,
  LoginCredentials,
  RegisterPayload,
  ResetPasswordPayload,
  User,
} from "@/types";
import { apiGet, apiPost } from "@/service/api";

const authRoutes = {
  login: "/api/auth/login",
  register: "/api/auth/register",
  logout: "/api/auth/logout",
  currentUser: "/api/auth/me",
  forgotPassword: "/api/auth/forgot-password",
  resetPassword: "/api/auth/reset-password",
};

export async function login(credentials: LoginCredentials): Promise<User> {
  const response = await apiPost<GenericResponse<User>>(
    authRoutes.login,
    credentials,
  );

  return response.data;
}

export async function register(payload: RegisterPayload): Promise<User> {
  const response = await apiPost<GenericResponse<User>>(
    authRoutes.register,
    payload,
  );

  return response.data;
}

export async function logout(): Promise<void> {
  await apiPost<GenericResponse<null>>(authRoutes.logout, {});
}

export async function fetchCurrentUser(): Promise<User> {
  const response = await apiGet<GenericResponse<User>>(authRoutes.currentUser);

  return response.data;
}

export async function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<string> {
  const response = await apiPost<GenericResponse<null>>(
    authRoutes.forgotPassword,
    payload,
  );

  return response.message;
}

export async function resetPassword(
  payload: ResetPasswordPayload,
): Promise<string> {
  const response = await apiPost<GenericResponse<null>>(
    authRoutes.resetPassword,
    payload,
  );

  return response.message;
}
