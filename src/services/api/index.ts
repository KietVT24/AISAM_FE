import type { AxiosRequestConfig } from "axios";
import { axiosClient } from "@/service/api-client";

export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await axiosClient.get<T>(url, config);
  return response.data;
}

export async function apiPost<T, Payload = unknown>(
  url: string,
  payload: Payload,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await axiosClient.post<T>(url, payload, config);
  return response.data;
}

export async function apiPut<T, Payload = unknown>(
  url: string,
  payload: Payload,
  config?: AxiosRequestConfig,
): Promise<T> {
  const response = await axiosClient.put<T>(url, payload, config);
  return response.data;
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const response = await axiosClient.delete<T>(url, config);
  return response.data;
}
