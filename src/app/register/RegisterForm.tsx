"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorBox, Field, inputClass, primaryButton } from "@/components/ui";
import { useHydrated } from "@/components/useHydrated";
import { registerInputSchema, type RegisterInput } from "@/lib/validation/auth";

export function RegisterForm() {
  const router = useRouter();
  const hydrated = useHydrated();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerInputSchema) });

  const onSubmit = async (values: RegisterInput) => {
    setError(null);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      return setError(body.message ?? "登録に失敗しました。");
    }
    router.push("/login?registered=1");
  };

  return (
    // ログイン画面と同じ安全対策（申し送り事項の /register 対応）
    <form method="post" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <ErrorBox message={error} />
      <Field label="メールアドレス" error={errors.email?.message}>
        <input type="email" autoComplete="email" {...register("email")} className={inputClass} />
      </Field>
      <Field label="パスワード（8文字以上）" error={errors.password?.message}>
        <input type="password" autoComplete="new-password" {...register("password")} className={inputClass} />
      </Field>
      <Field label="パスワード（確認）" error={errors.passwordConfirm?.message}>
        <input type="password" autoComplete="new-password" {...register("passwordConfirm")} className={inputClass} />
      </Field>
      <button type="submit" disabled={!hydrated || isSubmitting} className={`${primaryButton} w-full`}>
        {isSubmitting ? "登録中…" : "登録する"}
      </button>
      <p className="text-center text-sm text-slate-600">
        <Link href="/login" className="font-medium text-blue-700 underline">ログイン画面へ戻る</Link>
      </p>
    </form>
  );
}
