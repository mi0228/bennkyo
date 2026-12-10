import { prisma } from "./prisma";
import { buildMemberWhere, type MemberSearchParams } from "./search";
import type { MemberInput } from "./validation/member";

export const MEMBERS_PAGE_SIZE = 12;

const include = { division: true, skills: { orderBy: { sortOrder: "asc" as const } } };

export async function getMemberPage(params: MemberSearchParams) {
  const where = buildMemberWhere(params);
  const total = await prisma.profile.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / MEMBERS_PAGE_SIZE));
  const page = Math.min(Math.max(1, params.page), totalPages);
  const items = await prisma.profile.findMany({
    where,
    include,
    orderBy: { name: "asc" },
    skip: (page - 1) * MEMBERS_PAGE_SIZE,
    take: MEMBERS_PAGE_SIZE,
  });
  return { items, total, page, pageSize: MEMBERS_PAGE_SIZE, totalPages };
}

export type MemberWithRelations = Awaited<ReturnType<typeof getMemberPage>>["items"][number];

export function getMemberById(id: string) {
  return prisma.profile.findUnique({ where: { id }, include });
}

type WriteData = MemberInput & { photoFilename?: string | null; ownerUserId?: string | null };

function toData(d: WriteData) {
  return {
    name: d.name,
    divisionId: d.divisionId,
    location: d.location,
    responsibilities: d.responsibilities || null,
    workHistory: d.workHistory || null,
    hobbies: d.hobbies || null,
    ...(d.photoFilename !== undefined ? { photoFilename: d.photoFilename } : {}),
    ...(d.ownerUserId !== undefined ? { ownerUserId: d.ownerUserId } : {}),
  };
}

export function createMember(d: WriteData) {
  return prisma.profile.create({
    data: { ...toData(d), skills: { connect: d.skillIds.map((id) => ({ id })) } },
  });
}

export function updateMember(id: string, d: WriteData) {
  return prisma.profile.update({
    where: { id },
    data: { ...toData(d), skills: { set: d.skillIds.map((id) => ({ id })) } },
  });
}

export function deleteMember(id: string) {
  return prisma.profile.delete({ where: { id } });
}

/** 紐付けアカウント欄の選択肢（管理者のみ使用） */
export function getAllUsersForLinking() {
  return prisma.user.findMany({
    select: { id: true, email: true, profile: { select: { id: true, name: true } } },
    orderBy: { email: "asc" },
  });
}
