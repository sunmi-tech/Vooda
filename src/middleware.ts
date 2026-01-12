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

  // 2️⃣ 보호 페이지 정의 (로그인 필수)
  const authRequiredPaths = ["/channels", "/videos"];

  const isAuthRequired = authRequiredPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const isLoggedIn = !!token;

  // 3️⃣ 로그인 필수 페이지인데 로그인 안 했으면 → /login
  if (isAuthRequired && !isLoggedIn) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname); // (선택) 로그인 후 복귀용
    return NextResponse.redirect(url);
  }

  // 로그인 안 했고, 보호 페이지도 아니면 통과
  if (!isLoggedIn) {
    return NextResponse.next();
  }

  // 4️⃣ consent 체크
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
