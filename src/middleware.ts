// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1️⃣ 정적 파일 / 내부 경로 제외
  // 이미지 파일 확장자 체크
  const imageExtensions = [".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".ico", ".bmp"];
  const isImageFile = imageExtensions.some((ext) => pathname.toLowerCase().endsWith(ext));

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/api") ||
    isImageFile
  ) {
    return NextResponse.next();
  }

  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const isLoggedIn = !!token;
  const isConsentPage = pathname.startsWith("/signup/consent");

  // 로그인 안 했으면: consent 페이지는 로그인 후에만 가능하므로 로그인으로 보냄
  if (!isLoggedIn) {
    if (isConsentPage) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // 4️⃣ consent 체크
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const consentComplete = (token as any).consentComplete === true;

  // 동의 미완료면 consent 페이지만 허용
  if (!consentComplete && !isConsentPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/signup/consent";
    return NextResponse.redirect(url);
  }

  // 동의 완료인데 consent 페이지 접근 시 홈으로
  if (consentComplete && isConsentPage) {
    const url = req.nextUrl.clone();
    url.pathname = "/";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// matcher
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|bmp|css|js|map|txt|woff|woff2)$).*)",
  ],
};
