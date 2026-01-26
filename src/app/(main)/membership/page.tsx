"use client";

import { Check } from "lucide-react";

type Plan = {
  key: string;
  name: string;
  badge?: string;
  price: string;
  originalPrice?: string;
  periodLabel: string;
  subPrice?: string;
  promo?: string;
  cta: { label: string; variant: "outline" | "solid" | "accent"; disabled?: boolean };
  creditsTitle: string;
  creditsMeta: string;
  perks: string[];
  featured?: boolean;
};

export default function Pricing3PlansWhite() {
  const plans: Plan[] = [
    {
      key: "free",
      name: "FREE",
      badge: "시작",
      price: "무료",
      periodLabel: "/월",
      cta: { label: "무료로 시작하기", variant: "outline" },
      creditsTitle: "필수 기능 제공",
      creditsMeta: "가볍게 써보고 필요할 때 업그레이드",
      perks: ["유튜브 조회", "영상 조회", "기본 링크 만들기"],
    },
    {
      key: "basic",
      name: "BASIC",
      badge: "추천",
      price: "₩3,900",
      originalPrice: "₩5,900",
      periodLabel: "/월",
      subPrice: "공유 이벤트 참여 시",
      cta: { label: "BASIC 구독하기", variant: "solid" },
      creditsTitle: "프리미엄 기능",
      creditsMeta: "링크/통계 중심으로 제대로 운영",
      perks: ["유튜브 조회", "영상 조회", "기본 링크 및 예약 링크 만들기", "링크 방문자 통계 분석"],
      featured: true,
    },
    {
      key: "pro",
      name: "PRO",
      badge: "준비중",
      price: "준비중",
      periodLabel: "",
      subPrice: "출시 알림을 받을 수 있어요",
      promo: "곧 공개됩니다",
      cta: { label: "준비중", variant: "accent", disabled: true },
      creditsTitle: "출시 예정 기능",
      creditsMeta: "출시 전까지는 결제가 진행되지 않아요",
      perks: ["유튜브 조회", "영상 조회", "기본 링크 및 예약 링크 만들기", "링크 방문자 통계 분석" , "통계 자료 csv 다운로드",
        "링크 자동 정렬","인스타 자동 DM", "댓글 이벤트 자동 추첨"
      ],
    },
  ];

  return (
    <section className="w-full py-12 md:py-28">
      <div className="mx-auto max-w-[1200px] px-4">
        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((p) => (
            <PlanCard key={p.key} plan={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  const border = plan.featured
    ? "border-blue-500 ring-1 ring-blue-500"
    : "border-slate-200";

  const isDisabled = !!plan.cta.disabled;

  const ctaBase = "mt-5 w-full rounded-xl py-3 text-sm font-semibold transition";
  const cta =
    plan.cta.variant === "accent"
      ? `bg-amber-400 text-black hover:bg-amber-300`
      : plan.cta.variant === "solid"
      ? `bg-blue-600 text-white hover:bg-blue-500`
      : `border border-slate-300 text-slate-700 hover:bg-slate-50`;

  const ctaDisabled = "opacity-60 cursor-not-allowed hover:bg-inherit";

  const badge =
    plan.cta.variant === "accent"
      ? "bg-amber-100 text-amber-700"
      : plan.featured
      ? "bg-blue-100 text-blue-600"
      : "bg-slate-100 text-slate-600";

  return (
    <div className={`relative rounded-2xl bg-white p-6 shadow-sm ${border}`}>
      {/* header */}
      <div className="flex items-center gap-2">
        <h3 className="text-base font-semibold text-slate-900">{plan.name}</h3>
        {plan.badge && (
          <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge}`}>
            {plan.badge}
          </span>
        )}
      </div>

      {/* price */}
      <div className="mt-5">
        {plan.originalPrice ? (
          <div className="flex flex-col gap-1">
            <div className="flex items-end gap-3">
              <span className="text-lg text-slate-400 line-through">{plan.originalPrice}</span>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-extrabold text-slate-900">{plan.price}</span>
                {plan.periodLabel && (
                  <span className="pb-1 text-sm text-slate-500">{plan.periodLabel}</span>
                )}
              </div>
            </div>
            {plan.subPrice && (
              <p className="mt-1 text-xs text-blue-600 font-medium">{plan.subPrice}</p>
            )}
          </div>
        ) : (
          <div className="flex items-end gap-2">
            <span className="text-4xl font-extrabold text-slate-900">{plan.price}</span>
            {plan.periodLabel && (
              <span className="pb-1 text-sm text-slate-500">{plan.periodLabel}</span>
            )}
          </div>
        )}
      </div>

      {!plan.originalPrice && plan.subPrice && (
        <p className="mt-1 text-xs text-slate-500">{plan.subPrice}</p>
      )}

      {plan.promo && (
        <div className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {plan.promo}
        </div>
      )}

      {/* cta */}
      <button
        disabled={isDisabled}
        aria-disabled={isDisabled}
        className={`${ctaBase} ${cta} ${isDisabled ? ctaDisabled : ""}`}
      >
        {plan.cta.label}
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
            <Check className="mt-0.5 h-4 w-4 text-blue-600" />
            <span>{perk}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
