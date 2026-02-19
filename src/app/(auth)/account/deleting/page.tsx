"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function AccountDeletingPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [isRestoring, setIsRestoring] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);
  const [canRestore, setCanRestore] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated" && session) {
      const deletedAt = (session as any).deletedAt;
      const restoreUntil = (session as any).restoreUntil;

      if (!deletedAt) {
        // 탈퇴 진행중이 아니면 홈으로
        router.push("/");
        return;
      }

      // 복구 가능 여부 체크
      if (restoreUntil) {
        const now = new Date();
        const restoreDate = new Date(restoreUntil);
        const canRestoreNow = now < restoreDate;
        setCanRestore(canRestoreNow);

        if (canRestoreNow) {
          const days = Math.ceil((restoreDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          setDaysRemaining(days);
        }
      }
    }
  }, [session, status, router]);

  const handleRestore = async () => {
    if (!canRestore) {
      alert("복구 가능 기간이 지났습니다.");
      return;
    }

    if (!confirm("정말로 계정을 복구하시겠습니까?")) {
      return;
    }

    setIsRestoring(true);

    try {
      const response = await fetch("/api/account/restore", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        alert(error.message || "복구 처리 중 오류가 발생했습니다.");
        return;
      }

      // 세션 갱신하여 탈퇴 정보 제거
      await update();
      
      // 홈으로 리다이렉트
      router.push("/");
    } catch (error) {
      console.error("Restore error:", error);
      alert("복구 처리 중 오류가 발생했습니다.");
    } finally {
      setIsRestoring(false);
    }
  };

  const handleCompleteDeletion = async () => {
    if (!confirm("정말로 즉시 완전 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      return;
    }

    setIsCompleting(true);

    try {
      // 완전 탈퇴는 기존 withdraw API를 호출하되, 이미 deleted_at이 있으므로
      // API에서 즉시 삭제 처리하거나 별도 API가 필요할 수 있습니다.
      // 여기서는 간단히 로그아웃만 처리
      alert("완전 탈퇴 기능은 곧 제공될 예정입니다.");
    } catch (error) {
      console.error("Complete deletion error:", error);
      alert("완전 탈퇴 처리 중 오류가 발생했습니다.");
    } finally {
      setIsCompleting(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-slate-600">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-[540px] rounded-md border border-border bg-white shadow-sm">
        <div className="px-10 py-14">
          {/* 로고 영역 */}
          <div className="flex flex-col items-center mb-8">
            <Image
              src="/logo.png"
              alt="logo"
              width={160}
              height={60}
              priority
            />
          </div>

          {/* 안내 메시지 영역 */}
          <div className="text-center">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900 mb-2">
                탈퇴 진행중입니다
              </h1>
              <p className="text-slate-600 mb-4">
                회원탈퇴가 진행중입니다. 복구하거나 완전 탈퇴를 진행할 수 있습니다.
              </p>
              {daysRemaining !== null && canRestore && (
                <div className="inline-block px-4 py-2 bg-primary/10 rounded-lg border border-primary/20 mb-4">
                  <p className="text-sm font-medium text-primary">
                    복구 가능 기간: <span className="font-bold">{daysRemaining}일</span> 남음
                  </p>
                </div>
              )}
              {!canRestore && (
                <div className="inline-block px-4 py-2 bg-red-50 rounded-lg border border-red-200 mb-4">
                  <p className="text-sm font-medium text-red-700">
                    복구 가능 기간이 지났습니다.
                  </p>
                </div>
              )}
            </div>

            {/* 버튼 영역 */}
            <div className="space-y-3">
              {canRestore && (
                <button
                  onClick={handleRestore}
                  disabled={isRestoring}
                  className="w-full px-6 py-3 bg-primary text-white rounded-md font-medium hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isRestoring ? "복구 중..." : "계정 복구하기"}
                </button>
              )}
              
              {/* <button
                onClick={handleCompleteDeletion}
                disabled={isCompleting}
                className="w-full px-6 py-3 bg-slate-200 text-slate-700 rounded-md font-medium hover:bg-slate-300 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isCompleting ? "처리 중..." : "완전 탈퇴하기"}
              </button> */}
            </div>

            <p className="text-xs text-slate-500 mt-6">
              복구하지 않으면 5일 후 자동으로 탈퇴가 완료되며, 30일간 재가입이 제한됩니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
