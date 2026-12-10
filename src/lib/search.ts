import type { Prisma } from "@prisma/client";

export type MemberSearchParams = {
  page: number;
  divisionId?: string;
  keyword?: string;
  skillIds: string[];
};

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const all = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

/** URLクエリ（searchParams）を検索条件に変換する */
export function parseSearchParams(raw: RawParams): MemberSearchParams {
  const page = Number.parseInt(first(raw.page) ?? "1", 10);
  const divisionId = first(raw.division)?.trim() || undefined;
  const keyword = first(raw.keyword)?.trim() || undefined;
  const skillIds = all(raw.skills)
    .flatMap((s) => s.split(","))
    .map((s) => s.trim())
    .filter(Boolean);
  return { page: Number.isFinite(page) && page > 0 ? page : 1, divisionId, keyword, skillIds };
}

export function hasCondition(p: MemberSearchParams): boolean {
  return Boolean(p.divisionId || p.keyword || p.skillIds.length > 0);
}

/**
 * 検索条件から where 句を組み立てる。
 * 事業部・キーワード・スキルは AND、スキル複数選択は OR（いずれか1つ以上を持つ）。
 */
export function buildMemberWhere(p: Omit<MemberSearchParams, "page">): Prisma.ProfileWhereInput {
  const and: Prisma.ProfileWhereInput[] = [];
  if (p.divisionId) and.push({ divisionId: p.divisionId });
  if (p.keyword) and.push({ responsibilities: { contains: p.keyword } });
  if (p.skillIds.length > 0) and.push({ skills: { some: { id: { in: p.skillIds } } } });
  return and.length > 0 ? { AND: and } : {};
}

/** 検索条件をURLクエリ文字列にする（ページネーション・検索フォームで共用） */
export function toSearchQuery(p: Partial<MemberSearchParams>): string {
  const q = new URLSearchParams();
  if (p.divisionId) q.set("division", p.divisionId);
  if (p.keyword) q.set("keyword", p.keyword);
  for (const id of p.skillIds ?? []) q.append("skills", id);
  if (p.page && p.page > 1) q.set("page", String(p.page));
  const s = q.toString();
  return s ? `?${s}` : "";
}
