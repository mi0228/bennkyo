import { MemberGrid } from "@/components/MemberCard";
import { Pagination } from "@/components/Pagination";
import { SearchForm } from "@/components/SearchForm";
import { getActiveDivisions, getActiveSkills } from "@/lib/masters";
import { getMemberPage } from "@/lib/members";
import { hasCondition, parseSearchParams } from "@/lib/search";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** URLクエリが唯一の状態源。共有・戻る/進むに対応する */
export default async function SearchPage({ searchParams }: Props) {
  const params = parseSearchParams(await searchParams);
  const [divisions, skills, result] = await Promise.all([getActiveDivisions(), getActiveSkills(), getMemberPage(params)]);
  const condition = { divisionId: params.divisionId, keyword: params.keyword, skillIds: params.skillIds };

  return (
    <>
      <h1 className="mb-6 text-2xl font-extrabold text-slate-900">検索</h1>
      <SearchForm
        key={JSON.stringify(condition)}
        divisions={divisions}
        skills={skills}
        initial={{ divisionId: params.divisionId, keyword: params.keyword, skillIds: params.skillIds }}
      />
      <div className="mb-4 mt-10 flex items-end gap-3">
        <h2 className="text-xl font-bold">{hasCondition(params) ? "検索結果" : "全メンバー"}</h2>
        <span className="pb-0.5 text-sm text-slate-500">全{result.total}件</span>
      </div>
      <MemberGrid members={result.items} emptyMessage="該当するメンバーが見つかりませんでした。" />
      <Pagination basePath="/search" page={result.page} totalPages={result.totalPages} params={condition} />
    </>
  );
}
