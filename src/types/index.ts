export type ApiStatus = "success" | "error";

export interface PaginationMeta {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  status: ApiStatus;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  error: string;
  details?: Record<string, string[]>;
}

export interface JwtTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}
