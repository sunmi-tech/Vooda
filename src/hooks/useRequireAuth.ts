"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export type UseRequireAuthOptions = {
  /** 로그인 후 돌아올 경로 (login redirect query) */
  redirectPath?: string;
  /** 동의(약관 등) 완료 여부까지 체크할지 */
  requireConsent?: boolean;
  /** 비로그인 시 이동할 로그인 경로 */
  loginPath?: string;
  /** 동의 미완료 시 이동할 경로 */
  consentPath?: string;
};

/**
 * 로그인 및 (선택) 동의 완료 여부를 체크하는 훅.
 * checkAuth()를 호출한 뒤, 통과하면 true, 아니면 리다이렉트 후 false 반환.
 */
export function useRequireAuth(options: UseRequireAuthOptions = {}) {
  const {
    redirectPath,
    requireConsent = true,
    loginPath = "/login",
    consentPath = "/signup/consent",
  } = options;

  const { data: session, status } = useSession();
  const router = useRouter();

  const checkAuth = useCallback(async (): Promise<boolean> => {
    if (status === "loading") {
      return false;
    }

    if (status === "unauthenticated" || !session) {
      const search = redirectPath
        ? `?redirect=${encodeURIComponent(redirectPath)}`
        : "";
      router.push(`${loginPath}${search}`);
      return false;
    }

    if (requireConsent) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const consentComplete = (session as any)?.consentComplete === true;
      if (!consentComplete) {
        router.push(consentPath);
        return false;
      }
    }

    return true;
  }, [status, session, redirectPath, requireConsent, loginPath, consentPath, router]);

  return { checkAuth, status, session };
}
