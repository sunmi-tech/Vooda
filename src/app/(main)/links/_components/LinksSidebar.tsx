"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Instagram } from "lucide-react";

export default function LinksSidebar() {
  const pathname = usePathname();
  const router = useRouter();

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
    },
  ];

  return (
    <aside
      className="
        absolute left-60 top-6 z-20
        w-48 rounded-md
      "
    >
      <nav className="p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.isActive;

          if (item.onClick) {
            return (
              <button
                key={item.label}
                onClick={item.onClick}
                className={`
                  flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors w-full text-left
                  ${active ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"}
                `}
              >
                <Icon className={`h-4 w-4 ${active ? "text-blue-600" : "text-slate-500"}`} />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors
                ${active ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"}
              `}
            >
              <Icon className={`h-4 w-4 ${active ? "text-blue-600" : "text-slate-500"}`} />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
