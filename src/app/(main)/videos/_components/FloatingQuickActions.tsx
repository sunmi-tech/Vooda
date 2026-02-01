// components/FloatingQuickActions.tsx
"use client";

import Link from "next/link";
import { MessageCircle, FileText, CreditCard } from "lucide-react";

type ActionItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
  iconBg: string; // circle bg
};

export default function FloatingQuickActions() {
  const items: ActionItem[] = [
    {
      label: "문의하기",
      href: "/contact",
      icon: <MessageCircle className="h-5 w-5 text-cyan-600" />,
      iconBg: "bg-cyan-50",
    },
    {
      label: "소개자료",
      href: "/brochure",
      icon: <FileText className="h-5 w-5 text-blue-600" />,
      iconBg: "bg-blue-50",
    },
    {
      label: "견적서",
      href: "/quote",
      icon: <CreditCard className="h-5 w-5 text-amber-600" />,
      iconBg: "bg-amber-50",
    },
  ];

  return (
    <aside
      className="
        fixed right-6 top-1/2 z-50 -translate-y-1/2
        w-[132px]
        rounded-2xl bg-white
        shadow-[0_10px_30px_rgba(0,0,0,0.10)]
        ring-1 ring-black/5
        overflow-hidden
      "
      aria-label="Quick actions"
    >
      <div className="px-4 py-4">
        <ul className="space-y-5">
          {items.map((it) => (
            <li key={it.label} className="flex flex-col items-center">
              <Link
                href={it.href}
                className="group flex flex-col items-center gap-2 outline-none"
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
            href="/pricing"
            className="
              block w-full rounded-xl bg-[#4B4D86]
              px-3 py-3 text-center
              text-[13px] font-semibold text-white
              shadow-sm
              transition hover:brightness-105 active:brightness-95
              focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4B4D86]/40
            "
          >
            무료로
            <br />
            <span className="text-[#76E4F7]">시작하기</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
