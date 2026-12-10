import { contentTypeFor, isSafeFilename, readPhotoFile } from "@/lib/photo";
import { json } from "../../_helpers";

export async function GET(_req: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  if (!isSafeFilename(filename)) return json({ message: "不正なファイル名です。" }, 400);
  const type = contentTypeFor(filename);
  if (!type) return json({ message: "対応していない形式です。" }, 400);
  try {
    const data = await readPhotoFile(filename);
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": type, "Cache-Control": "private, max-age=3600" },
    });
  } catch {
    return json({ message: "ファイルが見つかりません。" }, 404);
  }
}
