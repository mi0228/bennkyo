import { getServerSession } from "next-auth";
import { authOptions } from "./auth";
import { toRole, type Role } from "./roles";

export type SessionUser = { id: string; email: string; role: Role };

/** ログイン中のユーザーを返す。未ログインなら null */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  return { id: session.user.id, email: session.user.email ?? "", role: toRole(session.user.role) };
}
