"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { User } from "next-auth";
import { signOut } from "next-auth/react";

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [subscriptionInfo, setSubscriptionInfo] = useState<{
    status: string | null;
    plan_name: string | null;
    current_period_end: string | null;
  } | null>(null);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      const fetchSubscription = async () => {
        try {
          const response = await fetch("/api/membership/subscription", {
            credentials: "include",
          });
          if (response.ok) {
            const data = await response.json();
            setSubscriptionInfo({
              status: data.status,
              plan_name: data.plan_name,
              current_period_end: data.current_period_end,
            });
          }
        } catch (error) {
          console.error("Failed to fetch subscription:", error);
        }
      };

      fetchSubscription();
    }
  }, [status]);

  const handleWithdraw = async () => {
    if (!showWithdrawConfirm) {
      setShowWithdrawConfirm(true);
      return;
    }

    setIsWithdrawing(true);
    try {
      const response = await fetch("/api/user/withdraw", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        alert(error.detail || "회원탈퇴 처리 중 오류가 발생했습니다.");
        setIsWithdrawing(false);
        return;
      }

      // 로그아웃 처리
      await signOut({ redirect: false });
      alert("회원탈퇴가 완료되었습니다.");
      router.push("/");
    } catch (error) {
      console.error("Withdraw error:", error);
      alert("회원탈퇴 처리 중 오류가 발생했습니다.");
      setIsWithdrawing(false);
    }
  };

  if (status === "loading") {
    return (
      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-4xl px-5 py-12">
          <div className="flex items-center justify-center py-20">
            <div className="text-slate-500">로딩 중...</div>
          </div>
        </div>
      </main>
    );
  }

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  const userName = (session?.user as User)?.name ?? "사용자";
  const userEmail = (session?.user as User)?.email;
  const avatarUrl = (session?.user as any)?.avatarUrl;

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-4xl px-5 py-12">
        {/* 헤더 */}
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">마이페이지</h1>
          <p className="mt-2 text-sm text-slate-500">계정 정보 및 설정을 관리하세요</p>
        </header>

        {/* 프로필 정보 카드 */}
        <div className="mb-6 rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-6">
            <div className="flex items-center gap-4">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt="프로필"
                  width={80}
                  height={80}
                  className="rounded-full object-cover"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                  <span className="text-2xl text-slate-500">{userName[0]?.toUpperCase() ?? "U"}</span>
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-semibold text-slate-900">{userName}</h2>
                {userEmail && (
                  <p className="mt-1 text-sm text-slate-500">{userEmail}</p>
                )}
                <div className="mt-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                    {(session?.user as any)?.provider === "google" ? "Google" : "Kakao"} 계정
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 구독 정보 카드 */}
        <div className="mb-6 rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">구독 정보</h2>
            {subscriptionInfo?.status === "active" && subscriptionInfo.plan_name ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">현재 플랜</span>
                  <span className="text-sm font-medium text-slate-900">
                    {subscriptionInfo.plan_name}
                  </span>
                </div>
                {subscriptionInfo.current_period_end && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">다음 결제일</span>
                    <span className="text-sm text-slate-500">
                      {new Date(subscriptionInfo.current_period_end).toLocaleDateString("ko-KR")}
                    </span>
                  </div>
                )}
                <div className="pt-3 flex justify-center">
                  <Link
                    href="/membership"
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
                  >
                    멤버십 관리 →
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">현재 플랜</span>
                  <span className="text-sm font-medium text-slate-400">무료 플랜</span>
                </div>
                <div className="pt-3 flex justify-center">
                  <Link
                    href="/membership"
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover transition-colors"
                  >
                    멤버십 구독하기 →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 회원탈퇴 카드 */}
        <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-6">
            <div className="flex flex-col items-center text-center">
              {showWithdrawConfirm ? (
                <div className="space-y-3 w-full">
                  <p className="text-sm text-slate-500">
                    정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={handleWithdraw}
                      disabled={isWithdrawing}
                      className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isWithdrawing ? "처리 중..." : "탈퇴 확인"}
                    </button>
                    <button
                      onClick={() => {
                        setShowWithdrawConfirm(false);
                        setIsWithdrawing(false);
                      }}
                      disabled={isWithdrawing}
                      className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-50"
                    >
                      취소
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-slate-500 mb-4">
                    회원탈퇴 시 모든 데이터가 삭제되며 복구할 수 없습니다.
                  </p>
                  <button
                    onClick={() => setShowWithdrawConfirm(true)}
                    className="px-4 py-2 text-sm font-medium text-slate-400 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    회원탈퇴
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
