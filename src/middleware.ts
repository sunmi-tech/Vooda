// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 정적 파일 / next 내부 경로는 제외
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/api")
  ) {
    return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const isLoggedIn = !!token;

  // 로그인 안 했으면 그냥 통과 (원하면 로그인 페이지로 보내도 됨)
  if (!isLoggedIn) return NextResponse.next();

  const consentComplete = (token as any).consentComplete === true;

  const isConsentPage = pathname.startsWith("/signup/consent");

  // 동의 미완료면 consent 페이지만 허용, 나머지는 전부 consent로
  if (!consentComplete && !isConsentPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/signup/consent";
    return NextResponse.redirect(url);
  }

  // 동의 완료면 consent 페이지 접근 시 홈으로 (선택)
  if (consentComplete && isConsentPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// 어디에 적용할지
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
