import { redirect } from "next/navigation";
import { MemberForm } from "@/components/MemberForm";
import { PageTitle } from "@/components/ui";
import { canCreateProfile, isAdmin } from "@/lib/authorization";
import { getActiveDivisions, getActiveSkills } from "@/lib/masters";
import { getAllUsersForLinking } from "@/lib/members";
import { getCurrentUser } from "@/lib/session";

export default async function NewMemberPage() {
  const user = await getCurrentUser();
  if (!canCreateProfile(user)) redirect("/login");
  const [divisions, skills, users] = await Promise.all([
    getActiveDivisions(),
    getActiveSkills(),
    isAdmin(user) ? getAllUsersForLinking() : Promise.resolve(undefined),
  ]);

  return (
    <>
      <PageTitle>プロフィール登録</PageTitle>
      <MemberForm mode="create" divisions={divisions} skills={skills} users={users} />
    </>
  );
}
