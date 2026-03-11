"use client";

import { Check } from "lucide-react";
import type { Plan } from "@/types/membership";
import { THEME_STYLES } from "@/libs/constants/membership";

interface PlanCardProps {
  plan: Plan;
  onSubscribe: (plan: Plan) => void;
  onStartTrial?: (plan: Plan) => void;
  isPaying: boolean;
  isSubscribed?: boolean;
  isTrialing?: boolean;
  trialUsed?: boolean;
}

export function PlanCard({
  plan,
  onSubscribe,
  onStartTrial,
  isPaying,
  isSubscribed = false,
  isTrialing = false,
  trialUsed = true,
}: PlanCardProps) {
  const theme = THEME_STYLES[plan.theme];
  const isDisabled = !!plan.cta.disabled || isPaying || isSubscribed;

  // 무료체험 가능: trial_used가 false이고, 구독 중이 아니며, 유료 플랜일 때
  const canStartTrial = !trialUsed && !isSubscribed && plan.key !== "free" && !!onStartTrial;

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

      {/* cta - 무료 플랜은 기본 제공이므로 버튼 없음 */}
      {plan.key !== "free" && (
        <>
          <button
            type="button"
            disabled={isDisabled}
            aria-disabled={isDisabled}
            onClick={() => (canStartTrial ? onStartTrial?.(plan) : onSubscribe(plan))}
            className={`${ctaBase} ${cta} ${isDisabled ? ctaDisabled : ""}`}
          >
            {isPaying
              ? "결제 중..."
              : isTrialing
              ? "무료 체험 이용 중"
              : isSubscribed
              ? "구독 중"
              : canStartTrial
              ? "2주 무료로 시작하기"
              : plan.cta.label}
          </button>
          <p className="mt-2 text-center text-[11px] text-slate-400">
            {plan.key === "pro" ? "출시 전까지는 결제가 진행되지 않아요" : "언제든지 취소 가능"}
          </p>
        </>
      )}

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
