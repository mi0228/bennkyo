import Link from "next/link";
import type { MemberWithRelations } from "@/lib/members";
import { teamColor } from "@/lib/ui";
import { MemberPhoto } from "./MemberPhoto";

const MAX_SKILLS = 4;

export function MemberCard({ member }: { member: MemberWithRelations }) {
  const color = teamColor(member.division);
  const shown = member.skills.slice(0, MAX_SKILLS);
  const rest = member.skills.length - shown.length;

  return (
    <Link
      href={`/members/${member.id}`}
      className="group block overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className={`relative h-20 bg-gradient-to-br ${color.band}`}>
        <span className="absolute left-3 top-2 text-xs font-bold tracking-wider text-white/90">{member.division.name}</span>
      </div>
      <div className="-mt-12 flex flex-col items-center px-4 pb-5">
        <MemberPhoto
          photoFilename={member.photoFilename}
          name={member.name}
          className="relative h-24 w-24 rounded-full border-4 border-white shadow-md"
        />
        <h3 className="mt-3 text-center text-lg font-bold group-hover:text-blue-700">{member.name}</h3>
        <p className="mt-1 text-sm text-slate-500">📍 {member.location}</p>
        <div className="mt-3 flex min-h-7 flex-wrap justify-center gap-1.5">
          {shown.map((s) => (
            <span key={s.id} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${color.chip}`}>
              {s.name}
            </span>
          ))}
          {rest > 0 && <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">+{rest}</span>}
        </div>
      </div>
    </Link>
  );
}

export function MemberGrid({ members, emptyMessage }: { members: MemberWithRelations[]; emptyMessage: string }) {
  if (members.length === 0) {
    return <p className="rounded-xl bg-white p-10 text-center text-slate-500 ring-1 ring-slate-200">{emptyMessage}</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {members.map((m) => (
        <MemberCard key={m.id} member={m} />
      ))}
    </div>
  );
}
