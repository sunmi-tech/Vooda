"use client";

import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const [daysRemaining, setDaysRemaining] = useState<number | null>(null);

  useEffect(() => {
    // REJOIN_BLOCKED:30 형식에서 일수 추출
    if (error?.startsWith("REJOIN_BLOCKED")) {
      const days = error.split(":")[1];
      if (days) {
        setDaysRemaining(parseInt(days, 10));
      }
    }
  }, [error]);

  const isRejoinBlocked = error?.startsWith("REJOIN_BLOCKED");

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

          {/* 에러 메시지 영역 */}
          <div className="text-center">
            {isRejoinBlocked ? (
              <>
                <div className="mb-6">
                  <div className="mx-auto w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                    <svg
                      className="w-8 h-8 text-red-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900 mb-2">
                    재가입이 제한되었습니다
                  </h1>
                  <p className="text-slate-600 mb-2">
                    탈퇴 후 30일간 재가입 불가
                  </p>
                  <p className="text-slate-500 text-sm mb-4">
                    회원탈퇴 후 재가입 제한 기간이 남아있습니다.
                  </p>
                  {daysRemaining !== null && (
                    <div className="inline-block px-4 py-2 bg-red-50 rounded-lg border border-red-200">
                      <p className="text-sm font-medium text-red-700">
                        남은 기간: <span className="font-bold">{daysRemaining}일</span>
                      </p>
                    </div>
                  )}
                  <p className="text-sm text-slate-500 mt-6">
                    재가입 제한 기간이 지난 후 다시 가입하실 수 있습니다.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="mb-6">
                  <div className="mx-auto w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-4">
                    <svg
                      className="w-8 h-8 text-red-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    </svg>
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900 mb-2">
                    로그인 오류
                  </h1>
                  <p className="text-slate-600">
                    로그인 중 문제가 발생했습니다.
                  </p>
                </div>
              </>
            )}

            <Link
              href="/login"
              className="inline-block mt-6 px-6 py-3 bg-primary text-white rounded-md font-medium hover:bg-primary/90 transition"
            >
              로그인 페이지로 돌아가기
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-slate-600">로딩 중...</div>
      </div>
    }>
      <AuthErrorContent />
    </Suspense>
  );
}
