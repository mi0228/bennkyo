import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-6xl font-extrabold text-slate-300">404</p>
      <p className="mt-4 text-slate-600">ページが見つかりません。</p>
      <Link href="/members" className="mt-6 inline-block text-blue-700 underline">メンバー一覧へ戻る</Link>
    </div>
  );
}
