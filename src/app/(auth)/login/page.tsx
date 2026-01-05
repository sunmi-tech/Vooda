"use client";

import Link from "next/link";
import Image from "next/image";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      {/* 바깥 프레임 */}
      <div className="w-full max-w-[540px] rounded-md border border-border bg-white shadow-sm">
        {/* 카드 내부 */}
        <div className="px-10 py-14">
          {/* 로고 영역 */}
          <div className="flex flex-col items-center">
            {/* 로고(이미지 쓰면 아래 주석 해제) */}
            <Image
              src="/logo.png"
              alt="logo"
              width={160}
              height={60}
              priority
            />
          </div>

          {/* 버튼 영역 */}
          <div className="mt-12 space-y-3">
            {/* Google 로그인 (일반 버튼 스타일) */}
            <button
              type="button"
              className="w-full rounded-md border border-border bg-white px-4 py-3 shadow-sm
                         hover:bg-muted-background active:bg-muted-background transition
                         flex items-center justify-center relative"
              onClick={() => {
                // TODO: signIn("google")
              }}
            >
              {/* 왼쪽 Google 아이콘을 스샷처럼 "좌측 고정" */}
              <span className="absolute left-4 inline-flex h-6 w-6 items-center justify-center">
                <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                  <path
                    fill="#FFC107"
                    d="M43.611 20.083H42V20H24v8h11.303C33.64 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.957 3.043l5.657-5.657C34.512 6.053 29.492 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
                  />
                  <path
                    fill="#FF3D00"
                    d="M6.306 14.691l6.571 4.819C14.655 16.108 19.01 12 24 12c3.059 0 5.842 1.154 7.957 3.043l5.657-5.657C34.512 6.053 29.492 4 24 4c-7.682 0-14.39 4.327-17.694 10.691z"
                  />
                  <path
                    fill="#4CAF50"
                    d="M24 44c5.115 0 9.781-1.955 13.303-5.146l-6.14-5.197C29.147 35.091 26.715 36 24 36c-5.202 0-9.605-3.317-11.293-7.946l-6.522 5.025C9.451 39.556 16.227 44 24 44z"
                  />
                  <path
                    fill="#1976D2"
                    d="M43.611 20.083H42V20H24v8h11.303a12.07 12.07 0 0 1-4.14 5.657l.003-.002 6.14 5.197C36.871 39.246 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
                  />
                </svg>
              </span>

              <span className="text-sm font-medium text-slate-900">
                Google 로그인
              </span>
            </button>

            {/* Kakao 로그인 (좌측 아이콘 + 노란 버튼) */}
            <button
              type="button"
              className="w-full rounded-md bg-[#FEE500] px-4 py-3 font-semibold text-slate-900
                         shadow-sm hover:brightness-95 active:brightness-90 transition
                         flex items-center justify-center relative"
              onClick={() => {
                // TODO: signIn("kakao")
              }}
            >
              {/* 왼쪽 카카오 아이콘을 스샷처럼 “좌측 고정” */}
              <span className="absolute left-4 inline-flex h-6 w-6 items-center justify-center text-slate-900">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  aria-hidden="true"
                  fill="currentColor"
                >
                  <path d="M12 3C6.477 3 2 6.49 2 10.8c0 2.757 1.867 5.17 4.676 6.515-.196.724-.71 2.615-.814 3.028-.13.514.19.507.4.367.166-.11 2.647-1.796 3.72-2.53.665.1 1.353.153 2.018.153 5.523 0 10-3.49 10-7.8S17.523 3 12 3z" />
                </svg>
              </span>

              <span className="text-sm font-medium">카카오 로그인</span>
            </button>
          </div>

          {/* 계정 찾기 */}
          <div className="mt-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <span>가입한 계정이 없으신가요?</span>
            <Link
              href="/signup"
              className="font-semibold text-primary hover:underline"
            >
              회원가입
            </Link>
          </div>
        </div>

        {/* 하단 푸터 */}
        <div className="px-10 py-6">
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-400">
            <Link href="/privacy" className="hover:text-slate-600">
              개인정보처리방침
            </Link>
            <Link href="/terms" className="hover:text-slate-600">
              이용약관
            </Link>
            <Link href="/faq" className="hover:text-slate-600">
              FAQ
            </Link>
          </div>

          <p className="mt-4 text-center text-xs text-slate-300">
            © {new Date().getFullYear()} Vooda. All Rights Reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
