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
  const [activeTab, setActiveTab] = useState<"subscription" | "payment">("subscription");
  const [subscriptionInfo, setSubscriptionInfo] = useState<{
    status: string | null;
    plan_name: string | null;
    current_period_end: string | null;
    next_billing_at: string | null;
  } | null>(null);
  const [usageInfo, setUsageInfo] = useState<Record<string, { used: number; limit: number }> | null>(null);
  const [paymentHistory, setPaymentHistory] = useState<Array<{
    payment_id: string;
    status: string;
    amount: number | null;
    currency: string | null;
    plan_name: string | null;
    paid_at: string | null;
    created_at: string;
    /** 결제 예정(pending) 건의 예정일 (API에서 구독 next_billing 기준) */
    scheduled_for: string | null;
  }> | null>(null);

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
              next_billing_at: data.next_billing_at ?? null,
            });
          }
        } catch (error) {
          console.error("Failed to fetch subscription:", error);
        }
      };

      const fetchUsage = async () => {
        try {
          const response = await fetch("/api/membership/usage", {
            credentials: "include",
          });
          if (response.ok) {
            const data = await response.json();
            setUsageInfo(data.usage || null);
          }
        } catch (error) {
          console.error("Failed to fetch usage:", error);
        }
      };

      const fetchPaymentHistory = async () => {
        try {
          const response = await fetch("/api/membership/payments", {
            credentials: "include",
          });
          if (response.ok) {
            const data = await response.json();
            setPaymentHistory(data.payments || null);
          }
        } catch (error) {
          console.error("Failed to fetch payment history:", error);
        }
      };

      fetchSubscription();
      fetchUsage();
      fetchPaymentHistory();
    }
  }, [status]);

  const handleWithdraw = async () => {
    if (!confirm("정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      return;
    }

    try {
      const response = await fetch("/api/users/withdraw", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        alert(error.message || error.detail || "회원탈퇴 처리 중 오류가 발생했습니다.");
        return;
      }

      // 성공 시 로그아웃
      await signOut({ redirect: true, callbackUrl: "/" });
    } catch (error) {
      console.error("Withdraw error:", error);
      alert("회원탈퇴 처리 중 오류가 발생했습니다.");
    }
  };

  const handleCancelSubscription = async () => {
    if (!confirm("구독을 취소하시겠습니까? 다음 결제일까지만 서비스를 이용하실 수 있습니다.")) {
      return;
    }

    try {
      const response = await fetch("/api/membership/subscription/cancel", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        alert(error.message || error.detail || "구독 취소 처리 중 오류가 발생했습니다.");
        return;
      }

      // 성공 시 구독·결제내역 다시 조회 (결제 행이 pending → cancelled 로 바뀌므로 목록도 갱신)
      const subResponse = await fetch("/api/membership/subscription", {
        credentials: "include",
      });
      if (subResponse.ok) {
        const data = await subResponse.json();
        setSubscriptionInfo({
          status: data.status,
          plan_name: data.plan_name,
          current_period_end: data.current_period_end,
          next_billing_at: data.next_billing_at ?? null,
        });
      }

      const payResponse = await fetch("/api/membership/payments", {
        credentials: "include",
      });
      if (payResponse.ok) {
        const payData = await payResponse.json();
        setPaymentHistory(payData.payments ?? null);
      }

      alert("구독이 취소되었습니다.");
    } catch (error) {
      console.error("Cancel subscription error:", error);
      alert("구독 취소 처리 중 오류가 발생했습니다.");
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
      <div className="flex gap-6 mx-auto max-w-7xl px-5">
        {/* 사이드바 */}
        <aside className="w-64 shrink-0 py-12">
          <div className="rounded-2xl bg-white overflow-hidden">
            <nav className="p-2">
              <button
                onClick={() => setActiveTab("subscription")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "subscription"
                    ? "bg-primary text-white font-medium"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                구독 정보
              </button>
              <button
                onClick={() => setActiveTab("payment")}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  activeTab === "payment"
                    ? "bg-primary text-white font-medium"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                결제내역
              </button>
            </nav>
          </div>
        </aside>

        {/* 메인 콘텐츠 */}
        <div className="flex-1 max-w-4xl pr-5 py-12">
          {/* 헤더 */}
          <header className="mb-10">
            <h1 className="text-3xl font-medium tracking-tight text-slate-400">
              안녕하세요
            </h1>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-900 mt-2">
              {userName}님, 오늘도 vooda가 응원합니다!
            </h2>
          </header>

          {/* 프로필 정보 카드 (구독 정보 탭일 때만 표시) */}
          {activeTab === "subscription" && (
            <div className="mb-6 rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <div className="px-6 py-6">
                <div className="flex gap-6">
                  {/* 프로필 정보 */}
                  <div className="flex items-center gap-4 flex-[2]">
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

                  {/* 구독 정보 */}
                  <div className="pl-6 border-l border-slate-200 flex-1">
                    <h2 className="text-lg font-semibold text-slate-900 mb-4">구독 정보</h2>
                    {(subscriptionInfo?.status === "active" || subscriptionInfo?.status === "trialing") && subscriptionInfo.plan_name && subscriptionInfo.plan_name !== "베이직" ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-600">현재 플랜</span>
                          <span className="text-sm font-medium text-slate-900">
                            {subscriptionInfo.plan_name}
                            {subscriptionInfo.status === "trialing" && (
                              <span className="ml-2 text-xs text-amber-600 font-normal">(무료체험 중)</span>
                            )}
                          </span>
                        </div>
                        {subscriptionInfo.current_period_end && subscriptionInfo.plan_name !== "베이직" && (
                          <>
                            {subscriptionInfo.status === "trialing" && (
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-slate-600">무료체험 종료일</span>
                                <span className="text-sm font-medium text-slate-900">
                                  {new Date(subscriptionInfo.current_period_end).toLocaleDateString("ko-KR")}
                                </span>
                              </div>
                            )}
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-slate-600">다음 결제 예정일</span>
                              <span className="text-sm font-medium text-slate-900">
                                {new Date(
                                  subscriptionInfo.next_billing_at ?? subscriptionInfo.current_period_end,
                                ).toLocaleDateString("ko-KR")}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-slate-600">현재 플랜</span>
                          <span className="text-sm font-medium text-slate-400">무료 플랜</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 탭별 콘텐츠 */}
          <div className="mb-6">
            {activeTab === "subscription" && (
              <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                <div className="px-6 py-6">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">일일 사용량</h2>
                  {usageInfo && (
                    <div className="space-y-3">
                      {Object.entries(usageInfo).map(([feature, { used, limit }]) => {
                        const featureName = feature === "video" ? "유튜브 영상 검색" : feature === "channel" ? "유튜브 채널 검색" : feature;
                        const percentage = limit > 0 ? (used / limit) * 100 : 0;
                        return (
                          <div key={feature} className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-slate-600">{featureName}</span>
                              <span className="text-sm font-medium text-slate-900">
                                {used} / {limit > 0 ? limit : "무제한"}
                              </span>
                            </div>
                            {limit > 0 && (
                              <div className="w-full bg-slate-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    percentage >= 100 ? "bg-red-500" : percentage >= 80 ? "bg-yellow-500" : "bg-primary"
                                  }`}
                                  style={{ width: `${Math.min(percentage, 100)}%` }}
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "payment" && (
              <div className="rounded-2xl bg-white overflow-hidden">
                <div className="px-6 py-6">
                  <h2 className="text-lg font-semibold text-slate-900 mb-4">결제내역</h2>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900">결제일</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900">플랜</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900">금액</th>
                          <th className="text-left py-3 px-4 text-sm font-semibold text-slate-900">상태</th>
                        </tr>
                      </thead>
                      <tbody>
                        {paymentHistory && paymentHistory.length > 0 ? (
                          paymentHistory.map((payment) => {
                            const isPending =
                              String(payment.status ?? "").toLowerCase() === "pending";

                            const statusText =
                              payment.status === "paid"
                                ? "완료"
                                : isPending
                                  ? "결제 예정"
                                  : payment.status === "cancelled"
                                    ? "취소됨"
                                    : payment.status === "failed"
                                      ? "실패"
                                      : payment.status;

                            const statusDisplay =
                              isPending && payment.scheduled_for
                                ? `결제 예정 (${new Date(payment.scheduled_for).toLocaleDateString("ko-KR")})`
                                : statusText;

                            const statusColor =
                              payment.status === "paid"
                                ? "text-green-600"
                                : isPending
                                  ? "text-slate-600"
                                  : payment.status === "cancelled"
                                    ? "text-red-600"
                                    : payment.status === "failed"
                                      ? "text-red-600"
                                      : "text-slate-600";

                            const paidDateStr = payment.paid_at
                              ? new Date(payment.paid_at).toLocaleDateString("ko-KR")
                              : "—";

                            return (
                              <tr key={payment.payment_id} className="border-b border-slate-100">
                                <td className="py-3 px-4 text-sm text-slate-900">{paidDateStr}</td>
                                <td className="py-3 px-4 text-sm text-slate-900">
                                  {payment.plan_name || "-"}
                                </td>
                                <td className="py-3 px-4 text-sm text-slate-900">
                                  {payment.amount ? `${payment.amount.toLocaleString()} ${payment.currency || "원"}` : "-"}
                                </td>
                                <td className={`py-3 px-4 text-sm font-medium ${statusColor}`}>
                                  {statusDisplay}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan={4} className="text-center py-12 text-slate-500">
                              결제내역이 없습니다.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* 구독취소 버튼 */}
                  {(subscriptionInfo?.status === "active" || subscriptionInfo?.status === "trialing") && subscriptionInfo.plan_name && subscriptionInfo.plan_name !== "베이직" && (
                    <div className="flex flex-col items-center text-center mt-8">
                      <button
                        onClick={handleCancelSubscription}
                        className="px-4 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        구독 취소
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 멤버십 구독하기 버튼 (구독 정보 탭일 때만) */}
          {activeTab === "subscription" && (!subscriptionInfo?.status || (subscriptionInfo.status !== "active" && subscriptionInfo.status !== "trialing")) && (
            <div className="flex flex-col items-center text-center mt-8">
              <Link
                href="/membership"
                className="px-4 py-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
              >
                멤버십 구독하기
              </Link>
            </div>
          )}

          {/* 회원탈퇴 (구독 정보 탭일 때만) */}
          {activeTab === "subscription" && (
            <div className="flex flex-col items-center text-center mt-4">
              <button
                onClick={handleWithdraw}
                className="px-4 py-2 text-sm font-medium text-slate-400 rounded-lg hover:bg-slate-100 transition-colors"
              >
                회원탈퇴
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
