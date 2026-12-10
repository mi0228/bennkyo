import { MemberGrid } from "@/components/MemberCard";
import { Pagination } from "@/components/Pagination";
import { PageTitle } from "@/components/ui";
import { getMemberPage } from "@/lib/members";
import { parseSearchParams } from "@/lib/search";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function MembersPage({ searchParams }: Props) {
  const { page } = parseSearchParams(await searchParams);
  const result = await getMemberPage({ page, skillIds: [] });

  return (
    <>
      <PageTitle sub={`全${result.total}件`}>メンバー一覧</PageTitle>
      <MemberGrid members={result.items} emptyMessage="登録されているメンバーがいません。" />
      <Pagination basePath="/members" page={result.page} totalPages={result.totalPages} />
    </>
  );
}
