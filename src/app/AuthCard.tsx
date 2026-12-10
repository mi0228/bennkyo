import type { ReactNode } from "react";

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mx-auto mt-10 max-w-md">
      <div className="mb-6 text-center">
        <p className="text-4xl" aria-hidden>📘</p>
        <p className="mt-2 text-2xl font-extrabold text-blue-900">従業員図鑑</p>
      </div>
      <div className="rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="mb-6 text-lg font-bold">{title}</h1>
        {children}
      </div>
    </div>
  );
}
