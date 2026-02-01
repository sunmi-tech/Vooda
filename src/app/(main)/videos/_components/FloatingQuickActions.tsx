// components/FloatingQuickActions.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { HelpCircle, BookOpen, ChevronRight, ChevronLeft } from "lucide-react";

const STORAGE_KEY = "floating-quick-actions-collapsed";

type ActionItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  iconBg: string; // circle bg
  external?: boolean; // 새 탭에서 열기
};

export default function FloatingQuickActions() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // 마운트 후 localStorage에서 복원 (SSR 시 window 없음)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored !== null) {
        const value = stored === "true";
        queueMicrotask(() => setIsCollapsed(value));
      }
    } catch {
      // localStorage 접근 불가 시 무시
    }
  }, []);

  const setCollapsed = (value: boolean) => {
    setIsCollapsed(value);
    try {
      localStorage.setItem(STORAGE_KEY, String(value));
    } catch {
      // quota 등 오류 시 무시
    }
  };

  const items: ActionItem[] = [
    {
      label: "사용 가이드",
      href: "https://vooda.gitbook.io/vooda-docs/",
      icon: <BookOpen className="h-5 w-5 text-blue-600" />,
      iconBg: "bg-blue-50",
      external: true,
    },
    {
      label: "FAQ",
      href: "/faq",
      icon: <HelpCircle className="h-5 w-5 text-slate-600" />,
      iconBg: "bg-slate-50",
    },
  ];

  // 접힌 상태
  if (isCollapsed) {
    return (
      <button
        onClick={() => setCollapsed(false)}
        className="
          fixed right-0 top-2/4 z-50 -translate-y-1/2
          h-12 w-8
          rounded-l-xl bg-white
          shadow-[0_8px_20px_rgba(0,0,0,0.06)]
          ring-1 ring-black/5
          flex items-center justify-center
          transition hover:bg-slate-50
        "
        aria-label="Quick actions 열기"
      >
        <ChevronLeft className="h-5 w-5 text-slate-500" />
      </button>
    );
  }

  return (
    <aside
      className="
        fixed right-0 top-2/5 z-50 -translate-y-1/2
        w-[125px]
        rounded-l-2xl bg-white
        shadow-[0_10px_30px_rgba(0,0,0,0.10)]
        ring-1 ring-black/5
        overflow-hidden
      "
      aria-label="Quick actions"
    >
      {/* 접기 버튼 */}
      <button
        onClick={() => setCollapsed(true)}
        className="
          absolute top-2 left-2
          h-6 w-6
          rounded-full bg-slate-100
          flex items-center justify-center
          transition hover:bg-slate-200
        "
        aria-label="Quick actions 접기"
      >
        <ChevronRight className="h-4 w-4 text-slate-500" />
      </button>

      <div className="px-4 py-4 pt-10">
        <ul className="space-y-5">
          {items.map((it) => (
            <li key={it.label} className="flex flex-col items-center">
              <Link
                href={it.href}
                className="group flex flex-col items-center gap-2 outline-none"
                {...(it.external && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
              >
                <span
                  className={`
                    grid h-10 w-10 place-items-center rounded-full
                    ${it.iconBg}
                    ring-1 ring-black/5
                    transition
                    group-hover:scale-[1.03]
                  `}
                  aria-hidden="true"
                >
                  {it.icon}
                </span>
                <span className="text-[12px] font-medium text-slate-700">
                  {it.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-5">
          <Link
            href="https://console.cloud.google.com/marketplace/product/google/youtube.googleapis.com"
            target="_blank"
            rel="noopener noreferrer"
            className="
              block w-full rounded-xl bg-[#4B4D86]
              px-3 py-3 text-center
              text-[13px] font-semibold text-white
              shadow-sm
              transition hover:brightness-105 active:brightness-95
              focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B4D86]/40
            "
          >
            API 키 발급
            <br />
            <span className="text-[#76E4F7]">하러가기</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
