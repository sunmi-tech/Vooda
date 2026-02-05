import { useQuery } from "@tanstack/react-query";
import type { Plan, ApiPlan } from "@/types/membership";
import { FREE_PLAN } from "@/libs/constants/membership";
import { apiPlanToPlan } from "@/utils/membership";

async function fetchPlans(): Promise<Plan[]> {
  const res = await fetch("/api/membership/plans");
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "플랜을 불러오지 못했습니다");
  const apiPlans: ApiPlan[] = json.plans ?? [];
  const paidPlans = apiPlans.filter((p) => p.price > 0).map(apiPlanToPlan);
  return [FREE_PLAN, ...paidPlans];
}

export function useMembership() {
  return useQuery({
    queryKey: ["membership", "plans"],
    queryFn: fetchPlans,
    staleTime: 5 * 60 * 1000, // 5분간 캐시 유지
    placeholderData: [FREE_PLAN], // 초기 로딩 시 무료 플랜 표시
  });
}
