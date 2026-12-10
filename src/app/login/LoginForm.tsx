"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ErrorBox, Field, inputClass, primaryButton } from "@/components/ui";
import { useHydrated } from "@/components/useHydrated";
import { loginInputSchema, type LoginInput } from "@/lib/validation/auth";

/** 外部サイトへの遷移を防ぐため、同一サイト内のパスだけを許可する */
function safeCallbackUrl(raw: string | null): string {
  if (!raw) return "/members";
  try {
    const url = new URL(raw, window.location.origin);
    return url.origin === window.location.origin ? url.pathname + url.search : "/members";
  } catch {
    return "/members";
  }
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginInputSchema) });

  const onSubmit = async (values: LoginInput) => {
    setError(null);
    const result = await signIn("credentials", { ...values, redirect: false });
    if (!result || result.error) return setError("メールアドレスまたはパスワードが正しくありません。");
    router.push(safeCallbackUrl(searchParams.get("callbackUrl")));
    router.refresh();
  };

  return (
    // 第2版の安全対策: method="post" を明示し、ハイドレーション完了まで送信ボタンを無効化する
    // （JS読み込み前のネイティブGET送信で認証情報がURLに出るのを防ぐ）
    <form method="post" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <ErrorBox message={error} />
      <Field label="メールアドレス" error={errors.email?.message}>
        <input type="email" autoComplete="email" {...register("email")} className={inputClass} />
      </Field>
      <Field label="パスワード" error={errors.password?.message}>
        <input type="password" autoComplete="current-password" {...register("password")} className={inputClass} />
      </Field>
      <button type="submit" disabled={!hydrated || isSubmitting} className={`${primaryButton} w-full`}>
        {isSubmitting ? "ログイン中…" : "ログイン"}
      </button>
      <p className="text-center text-sm text-slate-600">
        アカウントをお持ちでない方は <Link href="/register" className="font-medium text-blue-700 underline">アカウント登録</Link>
      </p>
    </form>
  );
}
