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
      clientSecret: process.env.KAKAO_CLIENT_SECRET!,
    }),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    async jwt({ token, account, profile, trigger, session }) {
      // ✅ provider를 토큰에 저장 (로그아웃 분기/표시용)
      if (account?.provider) {
        (token as any).provider = account.provider;
      }

      // ✅ 0) ConsentPage에서 update({ consentComplete: true }) 호출한 경우 즉시 반영
      // - 이게 없어서 동의 직후에도 false로 남는 문제가 생김
      if (trigger === "update" && session?.consentComplete !== undefined) {
        (token as any).consentComplete = !!session.consentComplete;
        (token as any).consentCheckedAt = Date.now(); // 선택: 불필요한 즉시 RPC 방지용
        return token;
      }

      // 1) 로그인(최초) 시점: users upsert + userId 세팅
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
        } else if (provider === "kakao") {
          email = (profile as any)?.kakao_account?.email ?? email;
          name = (profile as any)?.properties?.nickname ?? name;
          avatarUrl =
            (profile as any)?.properties?.profile_image ??
            (profile as any)?.properties?.thumbnail_image ??
            null;
        }

        // 먼저 기존 사용자 확인 (deleted_at 포함)
        const { data: existingUser, error: findError } = await supabaseAdmin
          .from("users")
          .select("*")
          .eq("provider", provider)
          .eq("provider_account_id", providerAccountId)
          .maybeSingle();

        if (findError) {
          console.error("FIND USER ERROR:", findError);
        }

        // 기존 사용자가 있는 경우
        if (existingUser) {
          const deletedAtValue = (existingUser as any)?.deleted_at;
          // deleted_at이 있고 7일이 지났으면 실제 삭제 처리
          if (deletedAtValue) {
            const deletedAt = new Date(deletedAtValue);
            const now = new Date();
            if (now > deletedAt) {
              // 7일이 지났으면 실제 삭제 처리
              await supabaseAdmin.from("users").delete().eq("id", existingUser.id);
              // 삭제 후 새로 생성하도록 아래로 진행
            } else {
              // 7일이 지나지 않았으면 deleted_at 유지하면서 업데이트
              const { data, error } = await supabaseAdmin
                .from("users")
                .update({
                  email,
                  name,
                  avatar_url: avatarUrl,
                  updated_at: new Date().toISOString(),
                  // deleted_at은 명시적으로 업데이트하지 않음 (유지됨)
                })
                .eq("id", existingUser.id)
                .select("*")
                .single();

              if (error) {
                console.error("SUPABASE UPDATE ERROR:", error);
                return token;
              }

              (token as any).userId = data.id;
              // avatarUrl을 token에 저장
              if (avatarUrl) {
                (token as any).avatarUrl = avatarUrl;
              }
              return token;
            }
          } else {
            // deleted_at이 없는 경우 일반 업데이트
            const { data, error } = await supabaseAdmin
              .from("users")
              .update({
                email,
                name,
                avatar_url: avatarUrl,
                updated_at: new Date().toISOString(),
              })
              .eq("id", existingUser.id)
              .select("*")
              .single();

            if (error) {
              console.error("SUPABASE UPDATE ERROR:", error);
              return token;
            }

            (token as any).userId = data.id;
            // avatarUrl을 token에 저장
            if (avatarUrl) {
              (token as any).avatarUrl = avatarUrl;
            }
            return token;
          }
        }

        // 기존 사용자가 없거나 삭제된 경우 새로 생성
        const { data, error } = await supabaseAdmin
          .from("users")
          .insert({
            email,
            name,
            avatar_url: avatarUrl,
            provider,
            provider_account_id: providerAccountId,
            updated_at: new Date().toISOString(),
          })
          .select("*")
          .single();

        if (error) {
          console.error("SUPABASE INSERT ERROR:", error);
          return token;
        }

        (token as any).userId = data.id;
        // avatarUrl을 token에 저장
        if (avatarUrl) {
          (token as any).avatarUrl = avatarUrl;
        }
      }

      // ✅ userId가 있지만 avatarUrl이 없으면 DB에서 조회
      const userId = (token as any).userId as string | undefined;
      if (userId && !(token as any).avatarUrl) {
        const { data: userData } = await supabaseAdmin
          .from("users")
          .select("avatar_url")
          .eq("id", userId)
          .single();
        if (userData?.avatar_url) {
          (token as any).avatarUrl = userData.avatar_url;
        }
      }

      // ✅ consentComplete는 최초 로그인(account) 또는 주기 갱신에서만 RPC로 갱신
      const userIdForConsent = (token as any).userId as string | undefined;
      const now = Date.now();
      const lastCheckedAt = (token as any).consentCheckedAt as number | undefined;

      const shouldRefreshConsent =
        !!account || !lastCheckedAt || now - lastCheckedAt > 10 * 60 * 1000;

      if (userIdForConsent && shouldRefreshConsent) {
        const { data, error } = await supabaseAdmin
          .rpc("get_consent_status", { p_user_id: userIdForConsent })
          .single();

        if (error) {
          console.error("CONSENT STATUS RPC ERROR:", error);
          (token as any).consentComplete = false;
        } else {
          (token as any).consentComplete = !!(data as any)?.consent_complete;
        }

        (token as any).consentCheckedAt = now;
      } else if (!userIdForConsent) {
        (token as any).consentComplete = false;
      }

      return token;
    },

    async session({ session, token }) {
      (session as any).userId = (token as any).userId;
      (session as any).provider = (token as any).provider;
      (session as any).consentComplete = (token as any).consentComplete ?? false;
      (session as any).avatarUrl = (token as any).avatarUrl ?? null;
      // session.user에도 avatarUrl과 provider 추가 (표시용)
      if (session.user) {
        (session.user as any).avatarUrl = (token as any).avatarUrl ?? null;
        (session.user as any).provider = (token as any).provider;
      }
      return session;
    },
  },
};
