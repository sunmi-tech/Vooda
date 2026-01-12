import { NextResponse } from "next/server";

export async function GET() {
  const clientId = process.env.KAKAO_CLIENT_ID!;
  const redirectUri = process.env.KAKAO_LOGOUT_REDIRECT_URI!;

  const logoutUrl =
    "https://kauth.kakao.com/oauth/logout" +
    `?client_id=${encodeURIComponent(clientId)}` +
    `&logout_redirect_uri=${encodeURIComponent(redirectUri)}`;

  return NextResponse.redirect(logoutUrl);
}
