"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

type DocType = "tos" | "privacy" | "marketing" | "age_verification";

type Doc = {
  id: string;
  type: DocType;
  version: string;
  url: string | null;
};

type StatusResponse = {
  latest?: Partial<Record<DocType, Doc | null>>;
  already?: Partial<Record<DocType, boolean>>;
  needsRequired?: DocType[]; // optional
};

export default function ConsentPage() {
  const router = useRouter();
  const { update } = useSession();

  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [ageVerified, setAgeVerified] = useState(false); // 만 14세 이상 확인

  const [tosDoc, setTosDoc] = useState<Doc | null>(null);
  const [privacyDoc, setPrivacyDoc] = useState<Doc | null>(null);
  const [marketingDoc, setMarketingDoc] = useState<Doc | null>(null);
  const [ageVerificationDoc, setAgeVerificationDoc] = useState<Doc | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ageOk = !ageVerificationDoc || ageVerified;
  const allRequiredChecked = terms && privacy && ageOk;
  const allChecked = terms && privacy && marketing && ageOk;

  // 상태 불러오기: 최신 문서 + 이미 동의 여부
  useEffect(() => {
    let alive = true;

    void (async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/consent/status", { cache: "no-store" });
        if (!res.ok) {
          if (!alive) return;
          setError("로그인이 필요합니다. 다시 로그인해주세요.");
          setLoading(false);
          return;
        }

        const json = (await res.json()) as StatusResponse;

        const latest = json.latest ?? {};
        const already = json.already ?? {};

        if (!alive) return;

        // 이미 필수 동의 완료면 홈으로
        // (JWT consentComplete는 로그인/업데이트 시점에만 갱신될 수 있으므로,
        //  여기서는 DB 기준 already로 한 번 더 체크)
        const ageVerificationDone =
          !(latest as Record<string, Doc | null>).age_verification ||
          (already as Record<string, boolean>).age_verification;
        if (already.tos && already.privacy && ageVerificationDone) {
          router.replace("/");
          router.refresh();
          return;
        }

        setTosDoc((latest.tos as Doc) ?? null);
        setPrivacyDoc((latest.privacy as Doc) ?? null);
        setMarketingDoc((latest.marketing as Doc) ?? null);
        setAgeVerificationDoc((latest.age_verification as Doc) ?? null);

        setTerms(!!already.tos);
        setPrivacy(!!already.privacy);
        setMarketing(!!already.marketing);
        setAgeVerified(!!(already as Record<string, boolean>).age_verification);

        setLoading(false);
      } catch (e) {
        if (!alive) return;
        setError("약관 정보를 불러오지 못했습니다. 새로고침 후 다시 시도해주세요.");
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit() {
    setError(null);

    if (!allRequiredChecked) {
      if (!ageVerified && ageVerificationDoc) {
        setError("만 14세 이상 확인에 동의해주세요.");
      } else {
        setError("이용약관 및 개인정보처리방침(필수)에 동의해야 합니다.");
      }
      return;
    }
    if (!tosDoc?.id || !privacyDoc?.id) {
      setError("약관 정보를 불러오지 못했습니다. 새로고침 후 다시 시도해주세요.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/consent/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          tosDocId: tosDoc.id,
          privacyDocId: privacyDoc.id,
          marketingDocId: marketingDoc?.id ?? null,
          ageVerificationDocId: ageVerificationDoc?.id ?? null,
          marketingAgreed: marketing,
          isUnder14: !ageVerified,
        }),
      });

      const json = await res.json().catch(() => ({} as any));

      if (!res.ok || !json?.ok) {
        setError(json?.reason ?? "동의 저장에 실패했습니다.");
        setSaving(false);
        return;
      }

      // ✅ 중요: 세션/토큰 갱신을 명시적으로 트리거
      // - NextAuth jwt callback에서 trigger==="update" 처리 필요
      // - session/토큰에 consentComplete를 반영해 바로 라우팅 가능하게 함
      await update({ consentComplete: true });

      setSaving(false);

      // ✅ App Router: 서버 컴포넌트/레이아웃이 세션을 보고 있으면 refresh 필요
      router.replace("/");
      router.refresh();
    } catch (e) {
      setSaving(false);
      setError("동의 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-white">
        <div className="text-sm text-slate-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-[640px] rounded-md border border-slate-200 bg-white shadow-sm">
        <div className="px-10 py-12">
          {/* 상단 타이틀 */}
          <div className="text-center">
            <div className="flex justify-center">
              <Image
                src="/logo.png"
                alt="logo"
                width={180}
                height={180}
                priority
              />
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
                  setAgeVerified(checked);
                }}
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">전체 동의</p>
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
                        {tosDoc?.version ?? ""}
                      </span>
                    </p>
                    <Link
                      href={tosDoc?.url ?? "/terms"}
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
                        {privacyDoc?.version ?? ""}
                      </span>
                    </p>
                    <Link
                      href={privacyDoc?.url ?? "/privacy"}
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

            {/* 필수: 만 14세 이상 확인 */}
            {ageVerificationDoc && (
              <div className="rounded-md border border-slate-200 p-4">
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 accent-primary"
                    checked={ageVerified}
                    onChange={(e) => setAgeVerified(e.target.checked)}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      (필수) 만 14세 이상입니다
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      만 14세 이상에 해당하는 경우에만 서비스 이용이 가능합니다.
                    </p>
                  </div>
                </label>
              </div>
            )}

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
                        {marketingDoc?.version ?? ""}
                      </span>
                    </p>

                    {marketingDoc?.url ? (
                      <Link
                        href={marketingDoc.url}
                        className="text-xs font-semibold text-primary hover:underline"
                        target="_blank"
                        rel="noreferrer"
                      >
                        전문보기
                      </Link>
                    ) : null}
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
            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="button"
              disabled={!allRequiredChecked || saving}
              className="w-full rounded-md px-4 py-3 text-sm font-semibold shadow-sm transition
                         bg-primary text-white hover:bg-primary-hover active:bg-primary-active
                         disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
              onClick={submit}
            >
              {saving ? "저장 중..." : "동의하고 시작하기"}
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
