import { useQuery } from "@tanstack/react-query";

export type SubscriptionInfo = {
  status: string | null;
  plan_name: string | null;
  plan_id: string | null;
  item_id: string | null; // items 테이블의 id (membership 페이지에서 비교용)
  current_period_end: string | null;
  trial_used?: boolean;
};

async function fetchSubscription(): Promise<SubscriptionInfo> {
  const res = await fetch("/api/membership/subscription", { credentials: "include" });
  const json = await res.json();
  if (!res.ok) {
    if (res.status === 401) {
      return { status: null, plan_name: null, plan_id: null, item_id: null, current_period_end: null };
    }
    throw new Error(json.error ?? "구독 정보를 불러오지 못했습니다");
  }
  return {
    status: json.status ?? null,
    plan_name: json.plan_name ?? null,
    plan_id: json.plan_id ?? null,
    item_id: json.item_id ?? null,
    current_period_end: json.current_period_end ?? null,
    trial_used: json.trial_used,
  };
}

export function useSubscription() {
  return useQuery({
    queryKey: ["membership", "subscription"],
    queryFn: fetchSubscription,
    staleTime: 60 * 1000, // 1분
  });
}
