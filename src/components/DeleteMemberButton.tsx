"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { dangerButton } from "./ui";

export function DeleteMemberButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    if (!confirm(`「${name}」のプロフィールを削除します。よろしいですか？`)) return;
    setBusy(true);
    const res = await fetch(`/api/members/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.push("/members");
      router.refresh();
    } else {
      const body = await res.json().catch(() => ({}));
      alert(body.message ?? "削除に失敗しました。");
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={onClick} disabled={busy} className={dangerButton}>
      {busy ? "削除中…" : "削除"}
    </button>
  );
}
