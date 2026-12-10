import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { ALLOWED_PHOTO_MIME_TYPES, MAX_PHOTO_SIZE_BYTES, PHOTO_ERRORS } from "./validation/member";

const EXT_BY_MIME: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MIME_BY_EXT: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

export function getPhotoDir(): string {
  return path.resolve(/* turbopackIgnore: true */ process.cwd(), process.env.PHOTO_STORAGE_DIR || "./uploads");
}

/** 形式・サイズの最終チェック。問題なければ null、あればエラーメッセージ */
export function validatePhotoFile(file: File): string | null {
  if (!(ALLOWED_PHOTO_MIME_TYPES as readonly string[]).includes(file.type)) return PHOTO_ERRORS.type;
  if (file.size > MAX_PHOTO_SIZE_BYTES) return PHOTO_ERRORS.size;
  return null;
}

/** 保存先ディレクトリ内のファイルパス */
function photoPath(filename: string): string {
  return path.join(/* turbopackIgnore: true */ getPhotoDir(), filename);
}

export async function savePhotoFile(file: File): Promise<string> {
  const filename = `${randomUUID()}.${EXT_BY_MIME[file.type]}`;
  await mkdir(getPhotoDir(), { recursive: true });
  await writeFile(photoPath(filename), Buffer.from(await file.arrayBuffer()));
  return filename;
}

/** ファイルが既に無い場合(ENOENT)はエラーにしない */
export async function deletePhotoFile(filename: string | null | undefined): Promise<void> {
  if (!filename || !isSafeFilename(filename)) return;
  try {
    await unlink(photoPath(filename));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
  }
}

/** パストラバーサル対策 */
export function isSafeFilename(filename: string): boolean {
  return filename.length > 0 && !filename.includes("/") && !filename.includes("\\") && !filename.includes("..");
}

export function contentTypeFor(filename: string): string | null {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXT[ext] ?? null;
}

export function readPhotoFile(filename: string) {
  return readFile(photoPath(filename));
}
