import type {
  CreateCheckoutLinkPayload,
  CreateSubscriptionPayload,
  GenericResponse,
  PaymentResponseDto,
  PayOSCheckoutResponse,
  SubscriptionResponseDto,
} from "@/types";
import { apiDelete, apiGet, apiPost } from "@/service/api";

export async function createFreeSubscription(
  payload: CreateSubscriptionPayload,
): Promise<SubscriptionResponseDto> {
  const response = await apiPost<
    GenericResponse<SubscriptionResponseDto>,
    CreateSubscriptionPayload
  >("/api/payment/subscription", payload);

  return response.data;
}

export async function createCheckoutLink(
  payload: CreateCheckoutLinkPayload,
): Promise<PayOSCheckoutResponse> {
  const response = await apiPost<
    GenericResponse<PayOSCheckoutResponse>,
    CreateCheckoutLinkPayload
  >("/api/payment/create-checkout-link", payload);

  return response.data;
}

export async function confirmPayment(
  orderCode: string,
): Promise<PaymentResponseDto> {
  const response = await apiPost<GenericResponse<PaymentResponseDto>>(
    `/api/payment/confirm/${orderCode}`,
    {},
  );

  return response.data;
}

export async function fetchPaymentHistory(): Promise<PaymentResponseDto[]> {
  const response = await apiGet<GenericResponse<PaymentResponseDto[]>>(
    "/api/payment/history",
  );

  return response.data ?? [];
}

export async function cancelSubscription(
  subscriptionId: string,
): Promise<boolean> {
  const response = await apiDelete<GenericResponse<boolean>>(
    `/api/payment/subscription/${subscriptionId}`,
  );

  return response.data;
}
