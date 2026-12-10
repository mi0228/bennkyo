import Link from "next/link";
import { toSearchQuery, type MemberSearchParams } from "@/lib/search";

type Props = { basePath: string; page: number; totalPages: number; params?: Omit<MemberSearchParams, "page"> };

/** 現在の検索条件を維持したまま page だけを差し替える */
export function Pagination({ basePath, page, totalPages, params }: Props) {
  if (totalPages <= 1) return null;
  const href = (p: number) => `${basePath}${toSearchQuery({ ...params, page: p })}`;
  const base = "min-w-10 rounded-lg px-3 py-2 text-center text-sm font-medium";

  return (
    <nav aria-label="ページ送り" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={href(page - 1)} className={`${base} bg-white ring-1 ring-slate-300 hover:bg-slate-50`}>
          ← 前へ
        </Link>
      ) : (
        <span className={`${base} text-slate-400`}>← 前へ</span>
      )}
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) =>
        p === page ? (
          <span key={p} aria-current="page" className={`${base} bg-blue-700 text-white`}>
            {p}
          </span>
        ) : (
          <Link key={p} href={href(p)} className={`${base} bg-white ring-1 ring-slate-300 hover:bg-slate-50`}>
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={href(page + 1)} className={`${base} bg-white ring-1 ring-slate-300 hover:bg-slate-50`}>
          次へ →
        </Link>
      ) : (
        <span className={`${base} text-slate-400`}>次へ →</span>
      )}
    </nav>
  );
}
