import { canDeleteProfile, canEditProfile, isAdmin } from "@/lib/authorization";
import { deleteMember, getMemberById, updateMember } from "@/lib/members";
import { parseMemberFormData } from "@/lib/memberForm";
import { deletePhotoFile, savePhotoFile, validatePhotoFile } from "@/lib/photo";
import { getCurrentUser } from "@/lib/session";
import { forbidden, isForeignKeyViolation, isUniqueViolation, json, notFound, OWNER_CONFLICT } from "../../_helpers";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const member = await getMemberById(id);
  return member ? json(member) : notFound();
}

export async function PUT(req: Request, { params }: Ctx) {
  const { id } = await params;
  const existing = await getMemberById(id);
  if (!existing) return notFound();
  const actor = await getCurrentUser();
  if (!canEditProfile(actor, existing)) return forbidden();

  const parsed = parseMemberFormData(await req.formData());
  if (!parsed.ok) return json({ message: parsed.message }, 400);
  if (parsed.photo) {
    const err = validatePhotoFile(parsed.photo);
    if (err) return json({ message: err }, 400);
  }

  // 新しい写真 → 保存してから旧ファイル削除 / removePhoto → null に
  let photoFilename: string | null | undefined = undefined;
  if (parsed.photo) photoFilename = await savePhotoFile(parsed.photo);
  else if (parsed.removePhoto) photoFilename = null;

  try {
    await updateMember(id, {
      ...parsed.data,
      photoFilename,
      ownerUserId: isAdmin(actor) && parsed.ownerUserIdSent ? parsed.ownerUserId : undefined,
    });
  } catch (e) {
    if (parsed.photo) await deletePhotoFile(photoFilename);
    if (isUniqueViolation(e)) return json({ message: OWNER_CONFLICT }, 409);
    if (isForeignKeyViolation(e)) return json({ message: "選択された事業部・スキル・アカウントが見つかりません。" }, 400);
    throw e;
  }
  if (photoFilename !== undefined && existing.photoFilename) await deletePhotoFile(existing.photoFilename);
  return json({ id });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { id } = await params;
  const existing = await getMemberById(id);
  if (!existing) return notFound();
  const actor = await getCurrentUser();
  if (!canDeleteProfile(actor, existing)) return forbidden();

  await deletePhotoFile(existing.photoFilename);
  await deleteMember(id);
  return json({ ok: true });
}
