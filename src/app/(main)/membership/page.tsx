"use client";

import { Check } from "lucide-react";

type Plan = {
  key: string;
  name: string;
  badge?: string;
  price: string;
  periodLabel: string;
  subPrice?: string;
  promo?: string;
  cta: { label: string; variant: "outline" | "solid" | "accent" };
  creditsTitle: string;
  creditsMeta: string;
  perks: string[];
  featured?: boolean;
};

export default function Pricing3PlansWhite() {
  const plans: Plan[] = [
    {
      key: "standard",
      name: "스탠다드",
      price: "$6.99",
      periodLabel: "/월",
      subPrice: "첫 달 할인 적용",
      promo: "첫 구매 최대 30% OFF",
      cta: { label: "구독하기", variant: "outline" },
      creditsTitle: "매달 660 크레딧",
      creditsMeta: "약 3,300장 이미지 또는 33개 표준 비디오",
      perks: [
        "기본 영상·채널 검색",
        "표준 생성 속도",
        "이미지 화질 개선",
        "생성물 상업적 이용 가능",
      ],
    },
    {
      key: "pro",
      name: "프로",
      badge: "추천",
      price: "$25.99",
      periodLabel: "/월",
      subPrice: "첫 달 할인 적용",
      promo: "첫 구매 최대 30% OFF",
      cta: { label: "할인 가격 구독하기", variant: "solid" },
      creditsTitle: "매달 3,000 크레딧",
      creditsMeta: "약 15,000장 이미지 또는 150개 표준 비디오",
      perks: [
        "스탠다드 기능 포함",
        "빠른 생성 속도",
        "워터마크 제거",
        "비디오 길이 확장",
        "신규 기능 우선 체험",
      ],
      featured: true,
    },
    {
      key: "ultra",
      name: "울트라",
      badge: "NEW",
      price: "$127.99",
      periodLabel: "/월",
      subPrice: "첫 달 할인 적용",
      promo: "첫 구매 최대 29% OFF",
      cta: { label: "할인 가격 구독하기", variant: "accent" },
      creditsTitle: "매달 26,000 크레딧",
      creditsMeta: "약 130,000장 이미지 또는 1,300개 표준 비디오",
      perks: [
        "프로 기능 모두 포함",
        "최우선 처리",
        "최고 화질 옵션",
        "베타 기능 조기 접근",
        "팀/에이전시 사용 적합",
      ],
    },
  ];

  return (
    <section className="w-full py-28">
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

  const cta =
    plan.cta.variant === "accent"
      ? "bg-amber-400 text-black hover:bg-amber-300"
      : plan.cta.variant === "solid"
      ? "bg-blue-600 text-white hover:bg-blue-500"
      : "border border-slate-300 text-slate-700 hover:bg-slate-50";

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
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${badge}`}
          >
            {plan.badge}
          </span>
        )}
      </div>

      {/* price */}
      <div className="mt-5 flex items-end gap-2">
        <span className="text-4xl font-extrabold text-slate-900">
          {plan.price}
        </span>
        <span className="pb-1 text-sm text-slate-500">{plan.periodLabel}</span>
      </div>

      {plan.subPrice && (
        <p className="mt-1 text-xs text-slate-500">{plan.subPrice}</p>
      )}

      {plan.promo && (
        <div className="mt-3 inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {plan.promo}
        </div>
      )}

      {/* cta */}
      <button
        className={`mt-5 w-full rounded-xl py-3 text-sm font-semibold transition ${cta}`}
      >
        {plan.cta.label}
      </button>

      <p className="mt-2 text-center text-[11px] text-slate-400">
        언제든지 취소 가능
      </p>

      {/* credits */}
      <div className="mt-5 rounded-xl bg-slate-50 p-4">
        <p className="text-sm font-semibold text-slate-800">
          {plan.creditsTitle}
        </p>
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
