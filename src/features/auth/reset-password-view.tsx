"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";
import {
  AuthNotice,
  AuthShell,
  AuthSubmitButton,
  FormField,
} from "@/features/auth/auth-ui";
import { useResetPassword } from "@/features/auth/hooks/use-auth";
import { getApiErrorMessage } from "@/lib/api/error";

export function ResetPasswordView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resetPassword = useResetPassword();
  const token = useMemo(() => searchParams.get("token") ?? "", [searchParams]);
  const queryEmail = useMemo(
    () => searchParams.get("email") ?? "",
    [searchParams],
  );
  const [email, setEmail] = useState(queryEmail);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const passwordsMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token || passwordsMismatch) {
      return;
    }

    resetPassword.mutate(
      {
        email,
        token,
        newPassword,
        confirmPassword,
      },
      {
        onSuccess: () => {
          window.setTimeout(() => router.push("/login"), 1200);
        },
      },
    );
  }

  return (
    <AuthShell
      eyebrow="Reset password"
      title="Đặt lại mật khẩu"
      description="Tạo mật khẩu mới cho tài khoản AISAM. Link đặt lại mật khẩu chỉ nên sử dụng một lần."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {!token ? (
          <AuthNotice>Link đặt lại mật khẩu thiếu token.</AuthNotice>
        ) : null}
        {passwordsMismatch ? (
          <AuthNotice>Mật khẩu xác nhận chưa khớp.</AuthNotice>
        ) : null}
        {resetPassword.isSuccess ? (
          <AuthNotice tone="success">{resetPassword.data}</AuthNotice>
        ) : null}
        {resetPassword.isError ? (
          <AuthNotice>{getApiErrorMessage(resetPassword.error)}</AuthNotice>
        ) : null}

        <FormField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          placeholder="you@company.com"
        />
        <FormField
          id="newPassword"
          label="Mật khẩu mới"
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={setNewPassword}
          placeholder="Tối thiểu 8 ký tự"
        />
        <FormField
          id="confirmPassword"
          label="Xác nhận mật khẩu"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Nhập lại mật khẩu mới"
        />

        <AuthSubmitButton isLoading={resetPassword.isPending}>
          Đặt lại mật khẩu
        </AuthSubmitButton>

        <p className="text-center text-sm text-[var(--muted-foreground)]">
          Quay lại{" "}
          <Link
            href="/login"
            className="font-semibold text-[var(--color-primary)] hover:underline"
          >
            đăng nhập
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
