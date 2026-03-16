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

  pages: {
    error: "/auth-error", // 재가입 차단 등 에러 발생 시 이동할 페이지
  },

  callbacks: {
    async signIn({ user, account }) {
      // account 정보가 없으면 통과 (일부 경우 account가 없을 수 있음)
      if (!account?.provider || !account?.providerAccountId) {
        return true;
      }

      const provider = account.provider;
      const providerAccountId = account.providerAccountId;

      try {
        // auth_accounts와 users를 조인하여 사용자 조회
        const { data: accountData, error: accountError } = await supabaseAdmin
          .from("auth_accounts")
          .select("*, users!inner(*)")
          .eq("provider", provider)
          .eq("provider_account_id", providerAccountId)
          .limit(1)
          .maybeSingle();

        if (accountError) {
          console.error("SignIn callback - account lookup error:", accountError);
          return true; // 에러 발생 시 통과 (새 사용자일 수 있음)
        }

        // 기존 사용자가 있는 경우 탈퇴 상태 확인
        if (accountData?.users) {
          const existingUser = accountData.users as any;
          
          if (existingUser.deleted_at) {
            const now = new Date();
            const restoreUntil = existingUser.restore_until ? new Date(existingUser.restore_until) : null;
            const rejoinBlockUntil = existingUser.rejoin_block_until ? new Date(existingUser.rejoin_block_until) : null;

            // 0~5일: 로그인 허용 (복구 가능)
            if (restoreUntil && now < restoreUntil) {
              return true; // 로그인 허용, 이후 middleware에서 탈퇴 진행중 화면으로 리다이렉트
            }

            // 6~30일: 로그인 차단 (재가입 불가)
            if (rejoinBlockUntil && restoreUntil && restoreUntil <= now && now < rejoinBlockUntil) {
              const daysRemaining = Math.ceil((rejoinBlockUntil.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              throw new Error(`REJOIN_BLOCKED:${daysRemaining}`);
            }

            // 30일 이후: 삭제되어서 로그인하면 새로 생성 가능 (기존 레코드가 있으면 upsert에서 처리)
            // 여기서는 통과
          }
        }

        return true;
      } catch (error) {
        // REJOIN_BLOCKED 에러는 그대로 throw (에러 페이지로 전달)
        if (error instanceof Error && error.message.startsWith("REJOIN_BLOCKED")) {
          throw error;
        }
        // 다른 에러는 로그만 남기고 통과 (DB 에러 등)
        console.error("SignIn callback error:", error);
        return true;
      }
    },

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

      // 1) 로그인(최초) 시점: auth_accounts와 users 조인 조회 또는 생성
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

        // auth_accounts와 users를 조인하여 사용자 조회
        // inner join이므로 users가 삭제되어 있으면 조회되지 않음
        const { data: accountData, error: lookupError } = await supabaseAdmin
          .from("auth_accounts")
          .select("*, users!inner(*)")
          .eq("provider", provider)
          .eq("provider_account_id", providerAccountId)
          .limit(1)
          .maybeSingle();

        let userData: any = null;

        if (lookupError) {
          console.error("SUPABASE LOOKUP ERROR:", lookupError);
        } else if (accountData?.users) {
          // 기존 사용자 발견 (users가 존재하고 삭제되지 않은 경우)
          userData = accountData.users;
          
          // 사용자 정보 업데이트
          const { data: updatedUser, error: updateError } = await supabaseAdmin
            .from("users")
            .update({
              email,
              name,
              avatar_url: avatarUrl,
              updated_at: new Date().toISOString(),
            })
            .eq("id", userData.id)
            .select("*")
            .single();

          if (updateError) {
            console.error("SUPABASE UPDATE ERROR:", updateError);
          } else {
            userData = updatedUser;
          }
        } else {
          // auth_accounts에 레코드가 있지만 users가 삭제된 경우 확인
          // (30일 이후 재가입 시나리오)
          const { data: existingAccount } = await supabaseAdmin
            .from("auth_accounts")
            .select("user_id")
            .eq("provider", provider)
            .eq("provider_account_id", providerAccountId)
            .maybeSingle();

          if (existingAccount?.user_id) {
            // auth_accounts는 있지만 users가 삭제된 경우
            // 기존 auth_accounts를 삭제하고 새로 생성
            await supabaseAdmin
              .from("auth_accounts")
              .delete()
              .eq("provider", provider)
              .eq("provider_account_id", providerAccountId);
          }
          
          // 새 사용자 생성 (트랜잭션 방식 - RPC 함수 사용)
          // 새 사용자 생성 (트랜잭션 방식 - RPC 함수 사용)
          // create_user_with_account RPC 함수를 호출하여 users와 auth_accounts를 원자적으로 생성
          const { data: rpcResult, error: rpcError } = await supabaseAdmin.rpc("create_user_with_account", {
            p_email: email,
            p_name: name,
            p_avatar_url: avatarUrl,
            p_provider: provider,
            p_provider_account_id: providerAccountId,
          });

          if (rpcError) {
            console.error("SUPABASE RPC ERROR (create_user_with_account):", rpcError);
            // RPC 실패 시에도 token 반환 (에러 처리)
            return token;
          }

          // RPC 함수가 TABLE을 반환하므로 배열의 첫 번째 요소 사용
          const result = Array.isArray(rpcResult) ? rpcResult[0] : rpcResult;

          if (!result || !result.user_id) {
            console.error("SUPABASE RPC ERROR: No user data returned", { rpcResult, result });
            // userData가 없으면 token 반환 (userId 없이)
            return token;
          }

          // RPC 함수에서 반환된 사용자 정보 사용
          userData = {
            id: result.user_id,
            email: result.email,
            name: result.name,
            avatar_url: result.avatar_url,
            deleted_at: result.deleted_at,
            restore_until: result.restore_until,
          };
          
          console.log("New user created via RPC:", { userId: userData.id, email: userData.email });
        }

        if (userData) {
          (token as any).userId = userData.id;
          // avatarUrl을 token에 저장
          if (avatarUrl || userData.avatar_url) {
            (token as any).avatarUrl = avatarUrl || userData.avatar_url;
          }

          // 탈퇴 관련 정보를 토큰에 저장 (middleware에서 사용)
          if (userData.deleted_at) {
            (token as any).deletedAt = userData.deleted_at;
          }
          if (userData.restore_until) {
            (token as any).restoreUntil = userData.restore_until;
          }
          
          console.log("Token userId set:", { userId: userData.id, email: userData.email });
        } else {
          console.warn("userData is null, userId not set in token");
        }
      }
      
      // ✅ account가 없을 때(세션 갱신 시) 기존 userId 유지 확인
      if (!account && !(token as any).userId) {
        console.warn("No account and no userId in token - session may be invalid");
      }

      // ✅ userId가 있으면 탈퇴 관련 정보도 갱신
      const userIdForDeletion = (token as any).userId as string | undefined;
      if (userIdForDeletion) {
        const { data: userData } = await supabaseAdmin
          .from("users")
          .select("deleted_at, restore_until")
          .eq("id", userIdForDeletion)
          .single();

        if (userData) {
          (token as any).deletedAt = userData.deleted_at ?? null;
          (token as any).restoreUntil = userData.restore_until ?? null;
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
        const { data, error } = await supabaseAdmin.rpc("get_consent_status", {
          p_user_id: userIdForConsent,
        });

        if (error) {
          console.error("CONSENT STATUS RPC ERROR:", error);
          (token as any).consentComplete = false;
        } else {
          // RPC 함수가 TABLE을 반환하므로 배열의 첫 번째 요소 사용
          const result = Array.isArray(data) ? data[0] : data;
          (token as any).consentComplete = !!(result as any)?.consent_complete;
        }

        (token as any).consentCheckedAt = now;
      } else if (!userIdForConsent) {
        (token as any).consentComplete = false;
      }

      // ✅ 구독 정보 조회 (최초 로그인 또는 주기 갱신)
      const userIdForSubscription = (token as any).userId as string | undefined;
      const lastSubscriptionCheckedAt = (token as any).subscriptionCheckedAt as number | undefined;
      const shouldRefreshSubscription =
        !!account || !lastSubscriptionCheckedAt || now - lastSubscriptionCheckedAt > 5 * 60 * 1000; // 5분마다 갱신

      if (userIdForSubscription && shouldRefreshSubscription) {
        const { data: subscription, error: subError } = await supabaseAdmin
          .from("subscriptions")
          .select("status, plan_id, current_period_end, cancel_at_period_end")
          .eq("user_id", userIdForSubscription)
          .maybeSingle();

        if (!subError && subscription) {
          // plan 정보도 조회
          let planName = null;
          if (subscription.plan_id) {
            const { data: plan } = await supabaseAdmin
              .from("items")
              .select("name")
              .eq("id", subscription.plan_id)
              .maybeSingle();
            planName = plan?.name ?? null;
          }

          (token as any).subscription = {
            status: subscription.status,
            plan_id: subscription.plan_id,
            plan_name: planName,
            current_period_end: subscription.current_period_end,
            cancel_at_period_end: subscription.cancel_at_period_end ?? false,
          };
        } else {
          // 구독이 없거나 에러 발생 시
          (token as any).subscription = {
            status: null,
            plan_id: null,
            plan_name: null,
            current_period_end: null,
            cancel_at_period_end: false,
          };
        }

        (token as any).subscriptionCheckedAt = now;
      } else if (!userIdForSubscription) {
        (token as any).subscription = {
          status: null,
          plan_id: null,
          plan_name: null,
          current_period_end: null,
          cancel_at_period_end: false,
        };
      }

      return token;
    },

    async session({ session, token }) {
      const supabaseUserId = (token as any).userId as string | undefined;
      (session as any).userId = supabaseUserId;
      (session as any).provider = (token as any).provider;
      (session as any).consentComplete = (token as any).consentComplete ?? false;
      (session as any).avatarUrl = (token as any).avatarUrl ?? null;
      (session as any).deletedAt = (token as any).deletedAt ?? null;
      (session as any).restoreUntil = (token as any).restoreUntil ?? null;
      // 구독 정보 추가
      (session as any).subscription = (token as any).subscription ?? {
        status: null,
        plan_id: null,
        plan_name: null,
        current_period_end: null,
        cancel_at_period_end: false,
      };
      // session.user에도 avatarUrl, provider, id 추가
      // ⚠️ session.user.id = public.users.id (OAuth provider id 아님!)
      //    NextAuth-only 환경에서는 항상 session.userId 또는 session.user.id 사용
      if (session.user) {
        (session.user as any).avatarUrl = (token as any).avatarUrl ?? null;
        (session.user as any).provider = (token as any).provider;
        if (supabaseUserId) (session.user as any).id = supabaseUserId;
      }
      return session;
    },
  },
};
