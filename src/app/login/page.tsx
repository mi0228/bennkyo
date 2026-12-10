import { Suspense } from "react";
import { AuthCard } from "../AuthCard";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <AuthCard title="ログイン">
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
