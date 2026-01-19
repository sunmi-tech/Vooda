// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1️⃣ 정적 파일 / 내부 경로 제외
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/api")
  ) {
    return NextResponse.next();
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const isLoggedIn = !!token;

  // 로그인 안 했으면 통과 (검색 버튼 클릭 시 클라이언트에서 체크)
  if (!isLoggedIn) {
    return NextResponse.next();
  }

  // 4️⃣ consent 체크
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const consentComplete = (token as any).consentComplete === true;
  const isConsentPage = pathname.startsWith("/signup/consent");

  // 동의 미완료면 consent 페이지만 허용
  if (!consentComplete && !isConsentPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/signup/consent";
    return NextResponse.redirect(url);
  }

  // 동의 완료인데 consent 페이지 접근하면 홈으로
  if (consentComplete && isConsentPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// matcher
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
