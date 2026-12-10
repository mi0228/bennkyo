import { z } from "zod";

export const masterNameSchema = z.string().trim().min(1, "名称は必須です").max(100, "名称は100文字以内で入力してください");

export const masterPatchSchema = z
  .object({ name: masterNameSchema.optional(), isActive: z.boolean().optional() })
  .refine((d) => d.name !== undefined || d.isActive !== undefined, { message: "変更内容がありません" });
