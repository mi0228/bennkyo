import { withAuth } from "next-auth/middleware";

// 未ログインのアクセスを /login へリダイレクトする
// （設計書の src/middleware.ts に相当。Next.js 16 で middleware は proxy に改名された）
export default withAuth({ pages: { signIn: "/login" } });

export const config = {
  matcher: [
    "/((?!login|register|api/auth|api/register|_next/static|_next/image|favicon.ico|default-avatar.svg).*)",
  ],
};
