"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  AuthNotice,
  AuthShell,
  AuthSubmitButton,
  FormField,
} from "@/features/auth/auth-ui";
import { useForgotPassword } from "@/features/auth/hooks/use-auth";
import { getApiErrorMessage } from "@/lib/api/error";

export default function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const [email, setEmail] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    forgotPassword.mutate({ email });
  }

  return (
    <AuthShell
      eyebrow="Quên mật khẩu"
      title="Nhận link đặt lại mật khẩu"
      description="Nhập email tài khoản AISAM. Nếu email tồn tại, hệ thống sẽ gửi link đặt lại mật khẩu."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {forgotPassword.isSuccess ? (
          <AuthNotice tone="success">{forgotPassword.data}</AuthNotice>
        ) : null}
        {forgotPassword.isError ? (
          <AuthNotice>{getApiErrorMessage(forgotPassword.error)}</AuthNotice>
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

        <AuthSubmitButton isLoading={forgotPassword.isPending}>
          Gửi link đặt lại
        </AuthSubmitButton>

        <p className="text-center text-sm text-[var(--muted-foreground)]">
          Nhớ mật khẩu?{" "}
          <Link
            href="/login"
            className="font-semibold text-[var(--color-primary)] hover:underline"
          >
            Đăng nhập
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
