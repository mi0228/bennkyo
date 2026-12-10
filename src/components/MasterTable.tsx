"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { masterNameSchema } from "@/lib/validation/master";
import { ErrorBox, inputClass, primaryButton } from "./ui";

type Master = { id: string; name: string; isActive: boolean };

/** 事業部・スキル共通のマスタ管理テーブル */
export function MasterTable({ apiPath, items, label }: { apiPath: string; items: Master[]; label: string }) {
  const router = useRouter();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function send(url: string, method: string, body: object) {
    setError(null);
    const parsedName = "name" in body ? masterNameSchema.safeParse((body as { name: string }).name) : null;
    if (parsedName && !parsedName.success) return setError(parsedName.error.issues[0]?.message ?? null), false;
    setBusy(true);
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    setBusy(false);
    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      setError(b.message ?? "更新に失敗しました。");
      return false;
    }
    router.refresh();
    return true;
  }

  const onAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (await send(apiPath, "POST", { name: newName })) setNewName("");
  };

  return (
    <div className="space-y-5">
      <form onSubmit={onAdd} className="flex gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={`新しい${label}名`} className={inputClass} />
        <button type="submit" disabled={busy} className={`${primaryButton} shrink-0`}>追加</button>
      </form>
      <ErrorBox message={error} />
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr>
              <th className="px-5 py-3">名称</th>
              <th className="w-24 px-5 py-3">状態</th>
              <th className="w-64 px-5 py-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((m) => (
              <tr key={m.id} className={m.isActive ? "" : "bg-slate-50 text-slate-400"}>
                <td className="px-5 py-3">
                  {editingId === m.id ? (
                    <input value={editName} onChange={(e) => setEditName(e.target.value)} className={inputClass} autoFocus />
                  ) : (
                    <span className="font-medium">{m.name}</span>
                  )}
                </td>
                <td className="px-5 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${m.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>
                    {m.isActive ? "有効" : "無効"}
                  </span>
                </td>
                <td className="space-x-2 px-5 py-3 text-right">
                  {editingId === m.id ? (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => (await send(`${apiPath}/${m.id}`, "PATCH", { name: editName })) && setEditingId(null)}
                        className="rounded-md bg-blue-700 px-3 py-1.5 font-medium text-white hover:bg-blue-800"
                      >
                        保存
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className="rounded-md px-3 py-1.5 ring-1 ring-slate-300 hover:bg-slate-50">
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(m.id);
                          setEditName(m.name);
                          setError(null);
                        }}
                        className="rounded-md px-3 py-1.5 text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"
                      >
                        名称変更
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => send(`${apiPath}/${m.id}`, "PATCH", { isActive: !m.isActive })}
                        className={`rounded-md px-3 py-1.5 font-medium ${m.isActive ? "text-red-700 ring-1 ring-red-200 hover:bg-red-50" : "text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-50"}`}
                      >
                        {m.isActive ? "無効化" : "有効化"}
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
