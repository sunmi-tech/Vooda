import type { ApiPlan, Plan } from "@/types/membership";
import { DISPLAY_CONFIG } from "@/libs/constants/membership";

export function formatPrice(price: number, currency: string): string {
  if (price === 0) return "무료";
  if (currency === "KRW" || currency === "krw") {
    return `₩${price.toLocaleString("ko-KR")}`;
  }
  return `${currency} ${price.toLocaleString()}`;
}

export function apiPlanToPlan(api: ApiPlan): Plan {
  const nameKey = api.name.toUpperCase().replace(/\s+/g, "-");
  const config =
    DISPLAY_CONFIG[api.name.toUpperCase()] ??
    DISPLAY_CONFIG[nameKey] ?? {
      key: api.id,
      cta: { label: `${api.name} 구독하기`, variant: "solid" as const },
      creditsTitle: api.name,
      creditsMeta: "",
      perks: [],
      theme: "slate" as const,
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
