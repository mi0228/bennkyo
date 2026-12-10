import { z } from "zod";

export const ALLOWED_PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024;
export const PHOTO_ERRORS = {
  type: "顔写真は jpg / png / webp 形式のみ対応しています。",
  size: "顔写真のサイズは5MB以内にしてください。",
};

/** クライアント（フォーム）とAPIで共用するスキーマ */
export const memberInputSchema = z.object({
  name: z.string().trim().min(1, "氏名は必須です").max(100, "氏名は100文字以内で入力してください"),
  divisionId: z.string().min(1, "所属事業部は必須です"),
  location: z.string().trim().min(1, "勤務地は必須です").max(200, "勤務地は200文字以内で入力してください"),
  responsibilities: z.string().max(5000).optional(),
  workHistory: z.string().max(5000).optional(),
  hobbies: z.string().max(5000).optional(),
  skillIds: z.array(z.string()),
});
export type MemberInput = z.infer<typeof memberInputSchema>;
