"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Image from "next/image";

type Versions = {
  terms: string;
  privacy: string;
  marketing: string;
};

export default function ConsentPage() {
  const VERSIONS: Versions = useMemo(
    () => ({
      terms: "v1.0",
      privacy: "v1.0",
      marketing: "v1.0",
    }),
    []
  );

  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);

  const allRequiredChecked = terms && privacy;
  const allChecked = terms && privacy && marketing;

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-[640px] rounded-md border border-slate-200 bg-white shadow-sm">
        <div className="px-10 py-12">
          {/* 상단 타이틀 */}
          <div className="text-center">
            <div className="flex justify-center">
              <Image src="/logo.png" alt="logo" width={180} height={180} />
            </div>
            <p className="mt-2 text-sm text-slate-500">
              시작하기 전에 약관 동의가 필요합니다.
            </p>
          </div>

          {/* 약관 체크 영역 */}
          <div className="mt-10 space-y-4">
            {/* 전체 동의 */}
            <label className="flex items-start gap-3 rounded-md border border-slate-200 bg-slate-50 p-4">
              <input
                type="checkbox"
                className="mt-1 h-4 w-4 accent-primary"
                checked={allChecked}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setTerms(checked);
                  setPrivacy(checked);
                  setMarketing(checked);
                }}
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">
                  전체 동의
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  필수 약관 및 선택 항목을 모두 동의합니다.
                </p>
              </div>
            </label>

            {/* 필수: 이용약관 */}
            <div className="rounded-md border border-slate-200 p-4">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-primary"
                  checked={terms}
                  onChange={(e) => setTerms(e.target.checked)}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      (필수) 이용약관 동의{" "}
                      <span className="text-xs font-normal text-slate-400">
                        {VERSIONS.terms}
                      </span>
                    </p>
                    <Link
                      href="/terms"
                      className="text-xs font-semibold text-primary hover:underline"
                      target="_blank"
                      rel="noreferrer"
                    >
                      전문보기
                    </Link>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    서비스 이용을 위해 이용약관에 동의해주세요.
                  </p>
                </div>
              </label>
            </div>

            {/* 필수: 개인정보처리방침 */}
            <div className="rounded-md border border-slate-200 p-4">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-primary"
                  checked={privacy}
                  onChange={(e) => setPrivacy(e.target.checked)}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      (필수) 개인정보처리방침 동의{" "}
                      <span className="text-xs font-normal text-slate-400">
                        {VERSIONS.privacy}
                      </span>
                    </p>
                    <Link
                      href="/privacy"
                      className="text-xs font-semibold text-primary hover:underline"
                      target="_blank"
                      rel="noreferrer"
                    >
                      전문보기
                    </Link>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    개인정보 수집·이용에 동의해주세요.
                  </p>
                </div>
              </label>
            </div>

            {/* 선택: 마케팅 */}
            <div className="rounded-md border border-slate-200 p-4">
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 accent-primary"
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      (선택) 마케팅 정보 수신 동의{" "}
                      <span className="text-xs font-normal text-slate-400">
                        {VERSIONS.marketing}
                      </span>
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    이벤트/업데이트 소식을 받아볼 수 있습니다.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* 하단 버튼 */}
          <div className="mt-10 space-y-3">
            <button
              type="button"
              disabled={!allRequiredChecked}
              className="w-full rounded-md px-4 py-3 text-sm font-semibold shadow-sm transition
                         bg-primary text-white hover:bg-primary-hover active:bg-primary-active
                         disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
              onClick={() => {
                // TODO: 동의 저장 API 호출 후 redirect
                // 예: await fetch("/api/consent", { method:"POST", body: JSON.stringify(...) })
                // 이후 router.push("/")
              }}
            >
              동의하고 시작하기
            </button>

            <Link
              href="/login"
              className="block text-center text-sm text-slate-500 hover:underline"
            >
              이전으로
            </Link>
          </div>

          {/* 안내 문구 */}
          <p className="mt-8 text-center text-xs text-slate-400">
            동의 내용은 서비스 운영 및 법적 의무 준수를 위해 저장됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}
