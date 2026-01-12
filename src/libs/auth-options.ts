import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import KakaoProvider from "next-auth/providers/kakao";
import { supabaseAdmin } from "@/libs/supabase-admin";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    KakaoProvider({
      clientId: process.env.KAKAO_CLIENT_ID!,
      clientSecret: process.env.KAKAO_CLIENT_SECRET || undefined,
    }),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    async jwt({ token, account, profile }) {
      // 1) 로그인/갱신 시점: provider 있으면 users upsert + userId 세팅
      if (account?.provider && account.providerAccountId) {
        const provider = account.provider;
        const providerAccountId = account.providerAccountId;

        let email: string | null = (token.email as string) ?? null;
        let name: string | null = (token.name as string) ?? null;
        let avatarUrl: string | null = null;

        if (provider === "google") {
          email = (profile as any)?.email ?? email;
          name = (profile as any)?.name ?? name;
          avatarUrl = (profile as any)?.picture ?? null;
        }

        if (provider === "kakao") {
          // 카카오는 동의항목에 따라 없을 수 있음
          email = (profile as any)?.kakao_account?.email ?? email;
          name = (profile as any)?.properties?.nickname ?? name;
          avatarUrl =
            (profile as any)?.properties?.profile_image ??
            (profile as any)?.properties?.thumbnail_image ??
            null;
        }

        const { data, error } = await supabaseAdmin
          .from("users")
          .upsert(
            {
              email,
              name,
              avatar_url: avatarUrl,
              provider,
              provider_account_id: providerAccountId,
              updated_at: new Date().toISOString(), // 컬럼 있으면 권장
            },
            { onConflict: "provider,provider_account_id" }
          )
          .select("id")
          .single();

        if (error) {
          console.error("SUPABASE UPSERT ERROR:", error);
          return token;
        }

        (token as any).userId = data.id;
      }

      // 2) userId가 있으면 consent 상태 조회해서 토큰에 저장
      const userId = (token as any).userId as string | undefined;
      if (userId) {
        const { data, error } = await supabaseAdmin
          .rpc("get_consent_status", { p_user_id: userId })
          .single();

        if (error) {
          console.error("CONSENT STATUS RPC ERROR:", error);
          (token as any).consentComplete = false;
        } else {
          (token as any).consentComplete = !!(data as any)?.consent_complete;
        }
      } else {
        (token as any).consentComplete = false;
      }

      return token;
    },

    async session({ session, token }) {
      (session as any).userId = (token as any).userId;
      (session as any).consentComplete = (token as any).consentComplete ?? false;
      return session;
    },
  },
};
