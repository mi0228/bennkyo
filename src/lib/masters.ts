import { prisma } from "./prisma";

export type MasterKind = "division" | "skill";
export type MasterRecord = { id: string; name: string; isActive: boolean; sortOrder: number };

export class MasterConflictError extends Error {
  constructor() {
    super("同じ名称のマスタが既に存在します。");
  }
}

// Division と Skill は同じ形なので、共通の操作口にまとめる
function repo(kind: MasterKind) {
  return (kind === "division" ? prisma.division : prisma.skill) as unknown as {
    findMany(args: object): Promise<MasterRecord[]>;
    findUnique(args: object): Promise<MasterRecord | null>;
    findFirst(args: object): Promise<MasterRecord | null>;
    create(args: object): Promise<MasterRecord>;
    update(args: object): Promise<MasterRecord>;
  };
}

const order = [{ sortOrder: "asc" }, { name: "asc" }];

export const getActiveDivisions = () => repo("division").findMany({ where: { isActive: true }, orderBy: order });
export const getActiveSkills = () => repo("skill").findMany({ where: { isActive: true }, orderBy: order });
export const getAllDivisions = () => repo("division").findMany({ orderBy: order });
export const getAllSkills = () => repo("skill").findMany({ orderBy: order });
export const getAllMasters = (kind: MasterKind) => repo(kind).findMany({ orderBy: order });

/** 同名の無効化済みレコードがあれば再有効化、無ければ新規作成。有効な同名があれば409 */
export async function createOrReactivateMaster(kind: MasterKind, name: string): Promise<MasterRecord> {
  const r = repo(kind);
  const existing = await r.findUnique({ where: { name } });
  if (existing) {
    if (existing.isActive) throw new MasterConflictError();
    return r.update({ where: { id: existing.id }, data: { isActive: true } });
  }
  const last = await r.findFirst({ orderBy: { sortOrder: "desc" } });
  return r.create({ data: { name, sortOrder: (last?.sortOrder ?? 0) + 1 } });
}

export async function renameMaster(kind: MasterKind, id: string, name: string) {
  const r = repo(kind);
  const dup = await r.findUnique({ where: { name } });
  if (dup && dup.id !== id) throw new MasterConflictError();
  return r.update({ where: { id }, data: { name } });
}

export function setMasterActive(kind: MasterKind, id: string, isActive: boolean) {
  return repo(kind).update({ where: { id }, data: { isActive } });
}

export async function masterExists(kind: MasterKind, id: string) {
  return (await repo(kind).findUnique({ where: { id } })) !== null;
}
