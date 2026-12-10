import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

export const json = (body: unknown, status = 200) => NextResponse.json(body, { status });
export const forbidden = () => json({ message: "権限がありません。" }, 403);
export const notFound = () => json({ message: "見つかりません。" }, 404);

export const OWNER_CONFLICT = "指定したアカウントは既に別のプロフィールに紐付けられています。";

export function isUniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}
export function isForeignKeyViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && (e.code === "P2003" || e.code === "P2025");
}
