import { memberInputSchema, type MemberInput } from "./validation/member";

export type ParsedMemberForm =
  | {
      ok: true;
      data: MemberInput;
      photo: File | null;
      removePhoto: boolean;
      /** フィールド自体が送信されたか（未送信なら現状維持） */
      ownerUserIdSent: boolean;
      ownerUserId: string | null;
    }
  | { ok: false; message: string };

const str = (v: FormDataEntryValue | null) => (typeof v === "string" ? v : undefined);

/** multipart/form-data を検証してプロフィール入力に変換する */
export function parseMemberFormData(form: FormData): ParsedMemberForm {
  const parsed = memberInputSchema.safeParse({
    name: str(form.get("name")) ?? "",
    divisionId: str(form.get("divisionId")) ?? "",
    location: str(form.get("location")) ?? "",
    responsibilities: str(form.get("responsibilities")),
    workHistory: str(form.get("workHistory")),
    hobbies: str(form.get("hobbies")),
    skillIds: form.getAll("skillIds").filter((v): v is string => typeof v === "string" && v !== ""),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "入力値が正しくありません。" };

  const photoEntry = form.get("photo");
  const photo = photoEntry instanceof File && photoEntry.size > 0 ? photoEntry : null;
  const owner = form.get("ownerUserId");

  return {
    ok: true,
    data: parsed.data,
    photo,
    removePhoto: form.get("removePhoto") === "true",
    ownerUserIdSent: owner !== null,
    ownerUserId: typeof owner === "string" && owner !== "" ? owner : null,
  };
}
