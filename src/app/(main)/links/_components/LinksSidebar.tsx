"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { BarChart3, Instagram, ChevronDown, ChevronRight } from "lucide-react";

export default function LinksSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [openDropdown, setOpenDropdown] = useState<string | null>("인스타그램");

  const isAnalytics = pathname?.startsWith("/links/anaylitics");
  const isInstagram = pathname?.startsWith("/links/instagram");

  const handleAnalyticsClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/page/me", {
        credentials: "include",
      });
      if (!response.ok) {
        // 페이지가 없으면 링크 꾸미기로 이동
        router.push("/links/design");
        return;
      }
      const data = await response.json();
      if (data.page?.handle) {
        router.push(`/links/anaylitics/${data.page.handle}`);
      } else {
        // handle이 없으면 링크 꾸미기로 이동
        router.push("/links/design");
      }
    } catch (error) {
      console.error("Failed to fetch page:", error);
      router.push("/links/design");
    }
  };

  const navItems = [
    {
      label: "통계",
      href: "#",
      icon: BarChart3,
      isActive: isAnalytics,
      onClick: handleAnalyticsClick,
    },
    {
      label: "인스타그램",
      href: "/links/instagram",
      icon: Instagram,
      isActive: isInstagram,
      children: [
        { label: "댓글 자동 DM 만들기", href: "/links/instagram/dm" },
        { label: "댓글 자동 추첨 만들기", href: "/links/instagram/raffle" },
      ],
    },
  ];

  return (
    <aside
      className="
        absolute left-60 top-6 z-20
        w-48 rounded-md
      "
    >
      <nav className="p-2 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive;
          const hasChildren = !!item.children?.length;
          const isOpen = openDropdown === item.label;

          if (item.onClick) {
            return (
              <button
                key={item.label}
                onClick={item.onClick}
                className={`
                  flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors w-full text-left cursor-pointer
                  ${active ? "text-blue-700" : "text-slate-700 hover:bg-slate-50"}
                `}
              >
                <Icon className={`h-4 w-4 ${active ? "text-blue-600" : "text-slate-500"}`} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          }

          return (
            <div key={item.label} className="relative">
              {hasChildren ? (
                <>
                  <button
                    onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                    className={`
                      flex items-center justify-between w-full rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer
                      ${active ? "text-blue-700" : "text-slate-700 hover:bg-slate-50"}
                    `}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${active ? "text-blue-600" : "text-slate-500"}`} />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-slate-500" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-500" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="mt-1 ml-4 space-y-1">
                      {item.children!.map((child) => {
                        const isChildActive = pathname === child.href;
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setOpenDropdown(null)}
                            className={`
                              block rounded-lg px-3 py-2 text-sm transition-colors
                              ${isChildActive ? "text-blue-700" : "text-slate-600 hover:bg-slate-50"}
                            `}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  href={item.href}
                  className={`
                    flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors
                    ${active ? "text-blue-700" : "text-slate-700 hover:bg-slate-50"}
                  `}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-blue-600" : "text-slate-500"}`} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
