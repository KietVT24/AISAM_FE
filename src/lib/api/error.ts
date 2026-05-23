import { AxiosError } from "axios";

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as
      | { message?: string; error?: { errorMessage?: string } }
      | undefined;

    return (
      data?.error?.errorMessage ??
      data?.message ??
      "Không thể xử lý yêu cầu. Vui lòng thử lại."
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Không thể xử lý yêu cầu. Vui lòng thử lại.";
}
