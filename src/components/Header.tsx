import Link from "next/link";
import { isAdmin } from "@/lib/authorization";
import { getCurrentUser } from "@/lib/session";
import { LogoutButton } from "./LogoutButton";

export async function Header() {
  const user = await getCurrentUser();
  if (!user) return null;
  const link = "rounded-md px-3 py-2 text-sm font-medium text-blue-50 hover:bg-white/15";

  return (
    <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-3">
        <Link href="/members" className="mr-4 flex items-center gap-2 text-xl font-extrabold tracking-wide">
          <span aria-hidden>📘</span>従業員図鑑
        </Link>
        <nav className="flex flex-1 flex-wrap items-center gap-1">
          <Link href="/members" className={link}>メンバー一覧</Link>
          <Link href="/search" className={link}>検索</Link>
          <Link href="/members/new" className={link}>新規登録</Link>
          {isAdmin(user) && (
            <>
              <Link href="/admin/masters/divisions" className={link}>事業部マスタ</Link>
              <Link href="/admin/masters/skills" className={link}>スキルマスタ</Link>
            </>
          )}
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden text-blue-100 sm:inline">
            {user.email}
            {isAdmin(user) && <span className="ml-2 rounded bg-amber-400 px-1.5 py-0.5 text-xs font-bold text-amber-950">管理者</span>}
          </span>
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
