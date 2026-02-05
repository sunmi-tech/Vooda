export type PlanTheme = "slate" | "red" | "blue" | "purple";

export type Plan = {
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

export type ApiPlan = {
  id: string;
  name: string;
  price: number;
  currency: string;
};

export type PlanDisplayConfig = {
  key: string;
  badge?: string;
  cta: Plan["cta"];
  creditsTitle: string;
  creditsMeta: string;
  perks: string[];
  theme: PlanTheme;
};

export type CheckoutPayload = {
  paymentId: string;
  orderName: string;
  totalAmount: number;
  currency: string;
  customData: string;
  storeId: string;
  channelKey: string;
};
