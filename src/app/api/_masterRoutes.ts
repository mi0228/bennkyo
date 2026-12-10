import { canManageMaster } from "@/lib/authorization";
import {
  createOrReactivateMaster,
  getAllMasters,
  MasterConflictError,
  masterExists,
  renameMaster,
  setMasterActive,
  type MasterKind,
} from "@/lib/masters";
import { getCurrentUser } from "@/lib/session";
import { masterNameSchema, masterPatchSchema } from "@/lib/validation/master";
import { forbidden, json, notFound } from "./_helpers";

/** 事業部・スキルで共通のマスタAPIハンドラを作る */
export function masterCollectionHandlers(kind: MasterKind) {
  return {
    async GET() {
      return json(await getAllMasters(kind));
    },
    async POST(req: Request) {
      if (!canManageMaster(await getCurrentUser())) return forbidden();
      const body = await req.json().catch(() => null);
      const parsed = masterNameSchema.safeParse(body?.name);
      if (!parsed.success) return json({ message: parsed.error.issues[0]?.message }, 400);
      try {
        return json(await createOrReactivateMaster(kind, parsed.data), 201);
      } catch (e) {
        if (e instanceof MasterConflictError) return json({ message: e.message }, 409);
        throw e;
      }
    },
  };
}

export function masterItemHandlers(kind: MasterKind) {
  return {
    async PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
      if (!canManageMaster(await getCurrentUser())) return forbidden();
      const { id } = await params;
      const body = await req.json().catch(() => null);
      const parsed = masterPatchSchema.safeParse(body);
      if (!parsed.success) return json({ message: parsed.error.issues[0]?.message }, 400);
      if (!(await masterExists(kind, id))) return notFound();
      try {
        if (parsed.data.name !== undefined) await renameMaster(kind, id, parsed.data.name);
        if (parsed.data.isActive !== undefined) await setMasterActive(kind, id, parsed.data.isActive);
        return json({ ok: true });
      } catch (e) {
        if (e instanceof MasterConflictError) return json({ message: e.message }, 409);
        throw e;
      }
    },
  };
}
