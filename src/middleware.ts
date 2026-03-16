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
  const isDeletingPage = pathname.startsWith("/account/deleting");
  const isAuthErrorPage = pathname.startsWith("/auth-error");
  // 로그인 없이 접근 가능한 페이지 (consent 체크 제외)
  const isPublicPage = 
    pathname.startsWith("/channels") || 
    pathname.startsWith("/videos") || 
    pathname.startsWith("/links/design") ||
    pathname === "/";

  // 로그인 안 했으면: consent 페이지는 로그인 후에만 가능하므로 로그인으로 보냄
  if (!isLoggedIn) {
    if (isConsentPage) {
      const url = req.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // 탈퇴 진행중 체크 (로그인한 사용자만)
  if (isLoggedIn && token) {
    const deletedAt = (token as any).deletedAt;
    const restoreUntil = (token as any).restoreUntil;

    // 탈퇴 진행중이고 복구 가능 기간 내라면
    if (deletedAt && restoreUntil) {
      const now = new Date();
      const restoreDate = new Date(restoreUntil);

      // 복구 가능 기간 내 (0~5일)
      if (now < restoreDate) {
        // 탈퇴 진행중 페이지가 아니면 리다이렉트
        if (!isDeletingPage && !isAuthErrorPage) {
          const url = req.nextUrl.clone();
          url.pathname = "/account/deleting";
          return NextResponse.redirect(url);
        }
      }
    } else if (!deletedAt && isDeletingPage) {
      // 탈퇴 진행중이 아닌데 탈퇴 진행중 페이지에 있으면 홈으로
      const url = req.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  // 4️⃣ consent 체크 (공개 페이지는 제외)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const consentComplete = (token as any)?.consentComplete === true;

  // 동의 미완료면 consent 페이지만 허용 (공개 페이지는 제외)
  if (!consentComplete && !isConsentPage && !isDeletingPage && !isPublicPage) {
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
