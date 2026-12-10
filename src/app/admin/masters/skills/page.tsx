import { redirect } from "next/navigation";
import { MasterTable } from "@/components/MasterTable";
import { PageTitle } from "@/components/ui";
import { canManageMaster } from "@/lib/authorization";
import { getAllMasters } from "@/lib/masters";
import { getCurrentUser } from "@/lib/session";

export default async function SkillMasterPage() {
  if (!canManageMaster(await getCurrentUser())) redirect("/members");
  const items = await getAllMasters("skill");
  return (
    <>
      <PageTitle sub="無効化したものは新規登録・検索の選択肢に表示されません">スキルマスタ管理</PageTitle>
      <MasterTable apiPath="/api/skills" items={items} label="スキル" />
    </>
  );
}
