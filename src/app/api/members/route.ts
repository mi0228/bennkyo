import type { NextRequest } from "next/server";
import { canCreateProfile, isAdmin } from "@/lib/authorization";
import { createMember, getMemberPage } from "@/lib/members";
import { parseMemberFormData } from "@/lib/memberForm";
import { deletePhotoFile, savePhotoFile, validatePhotoFile } from "@/lib/photo";
import { parseSearchParams } from "@/lib/search";
import { getCurrentUser } from "@/lib/session";
import { forbidden, isForeignKeyViolation, isUniqueViolation, json, OWNER_CONFLICT } from "../_helpers";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const params = parseSearchParams({
    page: sp.get("page") ?? undefined,
    division: sp.get("division") ?? undefined,
    keyword: sp.get("keyword") ?? undefined,
    skills: sp.getAll("skills"),
  });
  return json(await getMemberPage(params));
}

export async function POST(req: Request) {
  const actor = await getCurrentUser();
  if (!canCreateProfile(actor)) return forbidden();

  const parsed = parseMemberFormData(await req.formData());
  if (!parsed.ok) return json({ message: parsed.message }, 400);
  if (parsed.photo) {
    const err = validatePhotoFile(parsed.photo);
    if (err) return json({ message: err }, 400);
  }

  const photoFilename = parsed.photo ? await savePhotoFile(parsed.photo) : null;
  try {
    const created = await createMember({
      ...parsed.data,
      photoFilename,
      // 紐付けアカウントは管理者が指定した場合のみ採用
      ownerUserId: isAdmin(actor) ? parsed.ownerUserId : null,
    });
    return json({ id: created.id }, 201);
  } catch (e) {
    await deletePhotoFile(photoFilename);
    if (isUniqueViolation(e)) return json({ message: OWNER_CONFLICT }, 409);
    if (isForeignKeyViolation(e)) return json({ message: "選択された事業部・スキル・アカウントが見つかりません。" }, 400);
    throw e;
  }
}
