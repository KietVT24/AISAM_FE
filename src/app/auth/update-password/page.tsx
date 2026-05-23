import { Suspense } from "react";
import { ResetPasswordView } from "@/features/auth/reset-password-view";

export default function UpdatePasswordPage() {
  return (
    <Suspense>
      <ResetPasswordView />
    </Suspense>
  );
}
