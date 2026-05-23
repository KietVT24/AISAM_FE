"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  AuthNotice,
  AuthShell,
  AuthSubmitButton,
  FormField,
} from "@/features/auth/auth-ui";
import { useLogin } from "@/features/auth/hooks/use-auth";
import { getApiErrorMessage } from "@/lib/api/error";

export default function LoginPage() {
  const login = useLogin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login.mutate({ email, password });
  }

  return (
    <AuthShell
      eyebrow="Đăng nhập"
      title="Quay lại workspace AISAM"
      description="Truy cập dashboard để quản lý thương hiệu, nội dung AI, lịch đăng và chiến dịch quảng cáo."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {login.isError ? (
          <AuthNotice>{getApiErrorMessage(login.error)}</AuthNotice>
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
          id="password"
          label="Mật khẩu"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          placeholder="Tối thiểu 8 ký tự"
        />

        <div className="flex items-center justify-end">
          <Link
            href="/forgot-password"
            className="text-sm font-semibold text-[var(--color-primary)] hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <AuthSubmitButton isLoading={login.isPending}>
          Đăng nhập
        </AuthSubmitButton>

        <p className="text-center text-sm text-[var(--muted-foreground)]">
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="font-semibold text-[var(--color-primary)] hover:underline"
          >
            Đăng ký
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
