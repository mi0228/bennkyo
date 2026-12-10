import { notFound, redirect } from "next/navigation";
import { MemberForm } from "@/components/MemberForm";
import { PageTitle } from "@/components/ui";
import { canEditProfile, isAdmin } from "@/lib/authorization";
import { getAllDivisions, getAllSkills } from "@/lib/masters";
import { getAllUsersForLinking, getMemberById } from "@/lib/members";
import { getCurrentUser } from "@/lib/session";

export default async function EditMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [member, user] = await Promise.all([getMemberById(id), getCurrentUser()]);
  if (!member) notFound();
  if (!canEditProfile(user, member)) redirect(`/members/${id}`);

  const [divisions, skills, users] = await Promise.all([
    getAllDivisions(),
    getAllSkills(),
    isAdmin(user) ? getAllUsersForLinking() : Promise.resolve(undefined),
  ]);
  // 無効化されたマスタは、選択済みのものだけ表示する
  const selectedSkillIds = member.skills.map((s) => s.id);

  return (
    <>
      <PageTitle sub={member.name}>プロフィール編集</PageTitle>
      <MemberForm
        mode="edit"
        memberId={member.id}
        defaultValues={{
          name: member.name,
          divisionId: member.divisionId,
          location: member.location,
          responsibilities: member.responsibilities ?? "",
          workHistory: member.workHistory ?? "",
          hobbies: member.hobbies ?? "",
          skillIds: selectedSkillIds,
          photoFilename: member.photoFilename,
          ownerUserId: member.ownerUserId,
        }}
        divisions={divisions.filter((d) => d.isActive || d.id === member.divisionId)}
        skills={skills.filter((s) => s.isActive || selectedSkillIds.includes(s.id))}
        users={users}
      />
    </>
  );
}
