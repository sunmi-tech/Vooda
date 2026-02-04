"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import PortOne from "@portone/browser-sdk/v2";

type PlanTheme = "slate" | "red" | "blue" | "purple";

type Plan = {
  id?: string;
  key: string;
  name: string;
  badge?: string;
  price: string;
  periodLabel: string;
  promo?: string;
  cta: { label: string; variant: "outline" | "solid" | "accent"; disabled?: boolean };
  creditsTitle: string;
  creditsMeta: string;
  perks: string[];
  theme: PlanTheme;
};

type ApiPlan = { id: string; name: string; price: number; currency: string };

const DISPLAY_CONFIG: Record<
  string,
  {
    key: string;
    badge?: string;
    cta: Plan["cta"];
    creditsTitle: string;
    creditsMeta: string;
    perks: string[];
    theme: PlanTheme;
  }
> = {
  START: {
    key: "free",
    badge: "체험",
    cta: { label: "무료로 시작하기", variant: "outline" },
    creditsTitle: "기본 체험 플랜",
    creditsMeta: "검색과 링크를 가볍게 사용",
    perks: [
      "유튜브 영상 검색 (일 2회)",
      "유튜브 채널 검색 (일 2회)",
      "기본 멀티링크 페이지 1개 생성",
    ],
    theme: "slate",
  },
  "유튜브 콘텐츠분석": {
    key: "youtube",
    badge: "콘텐츠 분석",
    cta: { label: "유튜브 콘텐츠분석 구독하기", variant: "solid" },
    creditsTitle: "유튜브 전용 플랜",
    creditsMeta: "영상·채널 분석에 집중",
    perks: [
      "유튜브 영상 검색",
      "유튜브 채널 검색",
      "영상 조회수·구독자·업로드 정보 확인",
    ],
    theme: "red",
  },
  "멀티링크 운영": {
    key: "link",
    badge: "링크 운영",
    cta: { label: "멀티링크 운영 구독하기", variant: "solid" },
    creditsTitle: "링크 전용 플랜",
    creditsMeta: "멀티링크와 트래픽 관리",
    perks: [
      "기본 멀티링크 페이지 무제한 생성",
      "링크 예약 공개 기능",
      "링크 방문자 통계 분석",
    ],
    theme: "blue",
  },
  "ALL-IN-ONE": {
    key: "premium",
    badge: "통합",
    cta: { label: "ALL-IN-ONE 시작하기", variant: "solid" },
    creditsTitle: "통합 프리미엄 플랜",
    creditsMeta: "유튜브 + 링크 기능을 한 번에",
    perks: [
      "유튜브 영상 검색",
      "유튜브 채널 검색",
      "기본 멀티링크 페이지 무제한 생성",
      "링크 예약 공개 기능",
      "링크 방문자 통계 분석",
    ],
    theme: "purple",
  },
};

const FREE_PLAN: Plan = {
  key: "free",
  name: "START",
  badge: "체험",
  price: "무료",
  periodLabel: "/월",
  cta: { label: "무료로 시작하기", variant: "outline" },
  creditsTitle: "기본 체험 플랜",
  creditsMeta: "검색과 링크를 가볍게 사용",
  perks: [
    "유튜브 영상 검색 (일 2회)",
    "유튜브 채널 검색 (일 2회)",
    "기본 멀티링크 페이지 1개 생성",
  ],
  theme: "slate",
};

function formatPrice(price: number, currency: string): string {
  if (price === 0) return "무료";
  if (currency === "KRW" || currency === "krw") {
    return `₩${price.toLocaleString("ko-KR")}`;
  }
  return `${currency} ${price.toLocaleString()}`;
}

function apiPlanToPlan(api: ApiPlan): Plan {
  const nameKey = api.name.toUpperCase().replace(/\s+/g, "-");
  const config =
    DISPLAY_CONFIG[api.name.toUpperCase()] ??
    DISPLAY_CONFIG[nameKey] ?? {
      key: api.id,
      cta: { label: `${api.name} 구독하기`, variant: "solid" as const },
      creditsTitle: api.name,
      creditsMeta: "",
      perks: [],
      theme: "slate" as PlanTheme,
    };
  return {
    id: api.id,
    key: config.key,
    name: api.name,
    badge: config.badge,
    price: formatPrice(api.price, api.currency),
    periodLabel: "/월",
    cta: config.cta,
    creditsTitle: config.creditsTitle,
    creditsMeta: config.creditsMeta,
    perks: config.perks,
    theme: config.theme,
  };
}

export default function Pricing3PlansWhite() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([FREE_PLAN]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payingPlanKey, setPayingPlanKey] = useState<string | null>(null);

  const handleSubscribe = useCallback(
    async (plan: Plan) => {
      // 무료 플랜: 링크 꾸미기로 이동
      if (plan.key === "free") {
        router.push("/links/design");
        return;
      }
      if (!plan.id) return;

      setPayingPlanKey(plan.key);
      try {
        const res = await fetch("/api/membership/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planId: plan.id }),
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error ?? "결제 준비에 실패했습니다");
        }
        const payload = await res.json();

        const payment = await PortOne.requestIssueBillingKey({
          storeId: payload.storeId,
          channelKey: payload.channelKey,
          // paymentId: payload.paymentId,
          // orderName: payload.orderName,
          // totalAmount: payload.totalAmount,
          // currency: payload.currency,
          billingKeyMethod: "CARD",
          customer: {
            fullName: "테스트",
            phoneNumber: "010-0000-1234",
            email: "test@portone.io",
          },
          customData: payload.customData
            ? (typeof payload.customData === "string"
                ? JSON.parse(payload.customData)
                : payload.customData)
            : undefined,
        });

        if (!payment) return; // 사용자가 결제창을 닫은 경우
        if (payment.code) {
          if (payment.code !== "PAYMENT_CANCEL") {
            alert(payment.message ?? "결제에 실패했습니다");
          }
          return;
        }

        // if (payment?.paymentId) {
        //   const completeRes = await fetch("/api/payment/complete", {
        //     method: "POST",
        //     headers: { "Content-Type": "application/json" },
        //     body: JSON.stringify({ paymentId: payment.paymentId }),
        //   });
        //   if (completeRes.ok) {
        //     alert("결제가 완료되었습니다.");
        //     router.refresh();
        //   } else {
        //     const err = await completeRes.json().catch(() => ({}));
        //     alert(err.error ?? "결제 확정 처리에 실패했습니다. 고객센터로 문의해 주세요.");
        //   }
        // }
      } catch (e) {
        if (e instanceof Error) alert(e.message);
      } finally {
        setPayingPlanKey(null);
      }
    },
    [router],
  );

  useEffect(() => {
    async function fetchPlans() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch("/api/membership/plans");
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "플랜을 불러오지 못했습니다");
        const apiPlans: ApiPlan[] = json.plans ?? [];
        const paidPlans = apiPlans
          .filter((p) => p.price > 0)
          .map(apiPlanToPlan);
        setPlans([FREE_PLAN, ...paidPlans]);
      } catch (e) {
        setError(e instanceof Error ? e.message : "플랜을 불러오지 못했습니다");
        setPlans([FREE_PLAN]);
      } finally {
        setLoading(false);
      }
    }
    fetchPlans();
  }, []);

  if (loading) {
    return (
      <section className="w-full py-8 md:py-28">
        <div className="mx-auto max-w-[1600px] px-4">
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-[340px] animate-pulse rounded-2xl bg-slate-100"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-8 md:py-28">
      <div className="mx-auto max-w-[1600px] px-4">
        {error && (
          <p className="mb-4 text-center text-sm text-amber-600">{error}</p>
        )}
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => (
            <PlanCard
              key={p.key}
              plan={p}
              onSubscribe={handleSubscribe}
              isPaying={payingPlanKey === p.key}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

const THEME_STYLES: Record<
  PlanTheme,
  { border: string; badge: string; cta: string; check: string }
> = {
  slate: {
    border: "border-slate-200",
    badge: "bg-slate-100 text-slate-600",
    cta: "border border-slate-300 text-slate-700 hover:bg-slate-50",
    check: "text-slate-500",
  },
  red: {
    border: "border-red-500 ring-1 ring-red-500",
    badge: "bg-red-100 text-red-600",
    cta: "bg-red-600 text-white hover:bg-red-500",
    check: "text-red-600",
  },
  blue: {
    border: "border-blue-500 ring-1 ring-blue-500",
    badge: "bg-blue-100 text-blue-600",
    cta: "bg-blue-600 text-white hover:bg-blue-500",
    check: "text-blue-600",
  },
  purple: {
    border: "border-purple-500 ring-1 ring-purple-500",
    badge: "bg-purple-100 text-purple-600",
    cta: "bg-purple-600 text-white hover:bg-purple-500",
    check: "text-purple-600",
  },
};

function PlanCard({
  plan,
  onSubscribe,
  isPaying,
}: {
  plan: Plan;
  onSubscribe: (plan: Plan) => void;
  isPaying: boolean;
}) {
  const theme = THEME_STYLES[plan.theme];
  const isDisabled = !!plan.cta.disabled || isPaying;

  const ctaBase = "mt-5 w-full rounded-xl py-3 text-sm font-semibold transition cursor-pointer";
  const cta =
    plan.cta.variant === "accent"
      ? "bg-amber-400 text-black hover:bg-amber-300"
      : plan.cta.variant === "outline"
      ? "border border-slate-300 text-slate-700 hover:bg-slate-50"
      : theme.cta;

  const ctaDisabled = "opacity-60 cursor-not-allowed hover:bg-inherit";

  return (
    <div className={`relative rounded-2xl bg-white p-6 shadow-sm ${theme.border}`}>
      {/* header */}
      <div className="flex items-center gap-2">
        <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
        {plan.badge && (
          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${theme.badge}`}>
            {plan.badge}
          </span>
        )}
      </div>

      {/* price */}
      <div className="mt-5 flex items-end gap-2">
        <span className="text-4xl font-extrabold text-slate-900">{plan.price}</span>
        {plan.periodLabel && (
          <span className="pb-1 text-sm text-slate-500">{plan.periodLabel}</span>
        )}
      </div>

      {plan.promo && (
        <div className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {plan.promo}
        </div>
      )}

      {/* cta */}
      <button
        type="button"
        disabled={isDisabled}
        aria-disabled={isDisabled}
        onClick={() => onSubscribe(plan)}
        className={`${ctaBase} ${cta} ${isDisabled ? ctaDisabled : ""}`}
      >
        {isPaying ? "결제 중..." : plan.cta.label}
      </button>

      <p className="mt-2 text-center text-[11px] text-slate-400">
        {plan.key === "pro" ? "출시 전까지는 결제가 진행되지 않아요" : "언제든지 취소 가능"}
      </p>

      {/* credits */}
      <div className="mt-5 rounded-xl bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-800">{plan.creditsTitle}</p>
        <p className="mt-1 text-xs text-slate-500">{plan.creditsMeta}</p>
      </div>

      {/* perks */}
      <ul className="mt-5 space-y-3">
        {plan.perks.map((perk, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
            <Check className={`mt-0.5 h-4 w-4 shrink-0 ${theme.check}`} />
            <span>{perk}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
