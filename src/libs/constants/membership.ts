import type { Plan, PlanDisplayConfig, PlanTheme } from "@/types/membership";

export const DISPLAY_CONFIG: Record<string, PlanDisplayConfig> = {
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

export const FREE_PLAN: Plan = {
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

export const THEME_STYLES: Record<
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
