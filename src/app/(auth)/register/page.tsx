"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import {
  AuthNotice,
  AuthShell,
  AuthSubmitButton,
  FormField,
} from "@/features/auth/auth-ui";
import { useRegister } from "@/features/auth/hooks/use-auth";
import { getApiErrorMessage } from "@/lib/api/error";

export default function RegisterPage() {
  const register = useRegister();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (passwordsMismatch) {
      return;
    }

    register.mutate({
      fullName,
      email,
      password,
      confirmPassword,
    });
  }

  return (
    <AuthShell
      eyebrow="Đăng ký"
      title="Tạo tài khoản AISAM"
      description="Bắt đầu quản lý nội dung social, profile thương hiệu và luồng AI trong một workspace thống nhất."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {register.isError ? (
          <AuthNotice>{getApiErrorMessage(register.error)}</AuthNotice>
        ) : null}
        {passwordsMismatch ? (
          <AuthNotice>Mật khẩu xác nhận chưa khớp.</AuthNotice>
        ) : null}

        <FormField
          id="fullName"
          label="Họ và tên"
          autoComplete="name"
          value={fullName}
          onChange={setFullName}
          placeholder="Nguyễn Văn A"
          required={false}
        />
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
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          placeholder="Tối thiểu 8 ký tự"
        />
        <FormField
          id="confirmPassword"
          label="Xác nhận mật khẩu"
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Nhập lại mật khẩu"
        />

        <AuthSubmitButton
          isLoading={register.isPending}
        >
          Đăng ký
        </AuthSubmitButton>

        <p className="text-center text-sm text-[var(--muted-foreground)]">
          Đã có tài khoản?{" "}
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
