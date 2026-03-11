"use client";

import { useMembership } from "@/hooks/useMembership";
import { usePayment } from "@/hooks/usePayment";
import { useSubscription } from "@/hooks/useSubscription";
import { PlanCard } from "./_components/PlanCard";

export default function Pricing3PlansWhite() {
  const { data: plans = [], isPending: loading, error } = useMembership();
  const { data: subscription } = useSubscription();
  const { payingPlanKey, handleSubscribe, handleStartTrial } = usePayment();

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
          <p className="mb-4 text-center text-sm text-amber-600">
            {error instanceof Error ? error.message : "플랜을 불러오지 못했습니다"}
          </p>
        )}
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((p) => (
            <PlanCard
              key={p.key}
              plan={p}
              onSubscribe={handleSubscribe}
              onStartTrial={handleStartTrial}
              isPaying={payingPlanKey === p.key}
              isSubscribed={
                (subscription?.status === "active" || subscription?.status === "trialing") &&
                (subscription?.item_id === p.id || subscription?.plan_id === p.id)
              }
              isTrialing={subscription?.status === "trialing" && (subscription?.item_id === p.id || subscription?.plan_id === p.id)}
              trialUsed={subscription?.trial_used}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
