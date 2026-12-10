import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteMemberButton } from "@/components/DeleteMemberButton";
import { MemberPhoto } from "@/components/MemberPhoto";
import { secondaryButton } from "@/components/ui";
import { canDeleteProfile, canEditProfile } from "@/lib/authorization";
import { getMemberById } from "@/lib/members";
import { getCurrentUser } from "@/lib/session";
import { teamColor } from "@/lib/ui";

function Section({ icon, title, body }: { icon: string; title: string; body: string | null }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-900">
        <span aria-hidden>{icon}</span>
        {title}
      </h2>
      <p className={`whitespace-pre-wrap leading-relaxed ${body ? "text-slate-700" : "text-slate-400"}`}>{body || "（未登録）"}</p>
    </section>
  );
}

export default async function MemberDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [member, user] = await Promise.all([getMemberById(id), getCurrentUser()]);
  if (!member) notFound();
  const color = teamColor(member.division);
  const canEdit = canEditProfile(user, member);
  const canDelete = canDeleteProfile(user, member);

  return (
    <div className="space-y-6">
      <Link href="/members" className="text-sm text-blue-700 hover:underline">← メンバー一覧へ</Link>

      <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className={`h-32 bg-gradient-to-br ${color.band}`} />
        <div className="flex flex-col gap-6 px-6 pb-8 md:flex-row md:items-end md:px-10">
          <MemberPhoto
            photoFilename={member.photoFilename}
            name={member.name}
            className="relative -mt-20 h-44 w-44 shrink-0 self-center rounded-2xl border-4 border-white shadow-lg md:self-auto"
          />
          <div className="flex-1 text-center md:text-left">
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${color.chip}`}>{member.division.name}</span>
            <h1 className="mt-2 text-3xl font-extrabold text-slate-900">{member.name}</h1>
            <p className="mt-1 text-slate-500">📍 {member.location}</p>
          </div>
          {(canEdit || canDelete) && (
            <div className="flex justify-center gap-3">
              {canEdit && <Link href={`/members/${member.id}/edit`} className={secondaryButton}>✏️ 編集</Link>}
              {canDelete && <DeleteMemberButton id={member.id} name={member.name} />}
            </div>
          )}
        </div>
        <div className="border-t border-slate-100 px-6 py-5 md:px-10">
          <p className="mb-2 text-sm font-bold text-slate-600">スキル</p>
          <div className="flex flex-wrap gap-2">
            {member.skills.length === 0 && <span className="text-sm text-slate-400">（未登録）</span>}
            {member.skills.map((s) => (
              <span key={s.id} className={`rounded-full px-3 py-1 text-sm font-medium ${color.chip}`}>{s.name}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <Section icon="💼" title="担当業務" body={member.responsibilities} />
        </div>
        <Section icon="📈" title="職歴" body={member.workHistory} />
        <Section icon="🎨" title="趣味" body={member.hobbies} />
      </div>
    </div>
  );
}
