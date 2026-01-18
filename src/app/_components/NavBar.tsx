"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import HoverSwapText from "./ui/HoverSwapText";
import { NavItem } from "@/types/nav";
import { User } from "next-auth";

function NavMenu({ navItems }: { navItems: NavItem[] }) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  return (
    <ul className="flex items-center gap-10">
      {navItems.map((item) => {
        const hasChildren = !!item.children?.length;
        const isOpen = openDropdown === item.label;

        return (
          <li
            key={item.label}
            className="relative"
            onMouseEnter={() => hasChildren && setOpenDropdown(item.label)}
            onMouseLeave={() => setOpenDropdown(null)}
          >
            {/* 상위 메뉴 */}
            {item.href ? (
              <Link
                href={item.href}
                className="group inline-flex items-center gap-2 text-sm font-medium px-1 py-2"
                onClick={() => setOpenDropdown(null)}
              >
                <HoverSwapText text={item.label} />
              </Link>
            ) : (
              <button
                type="button"
                className="group inline-flex items-center gap-2 text-sm font-medium px-1 py-2"
                onClick={() => setOpenDropdown(isOpen ? null : item.label)}
                aria-haspopup={hasChildren ? "menu" : undefined}
                aria-expanded={hasChildren ? isOpen : undefined}
              >
                <HoverSwapText text={item.label} />
              </button>
            )}

            {/* 드롭다운 */}
            {hasChildren ? (
              <div
                className={`
                  absolute left-0 top-full pt-3
                  transition-all duration-150 ease-out
                  ${isOpen
                    ? "opacity-100 translate-y-0 pointer-events-auto"
                    : "opacity-0 translate-y-2 pointer-events-none"}
                `}
                role="menu"
              >
                <div className="h-px bg-slate-200" />
                <div className="min-w-[220px] rounded-md shadow-sm bg-white overflow-hidden border border-slate-100">
                  {item.children!.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      onClick={() => setOpenDropdown(null)}
                      className="
                        block px-4 py-3 text-sm text-foreground
                        hover:bg-slate-50 hover:text-slate-900
                        transition-colors
                      "
                      role="menuitem"
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export default function NavBar() {
  const pathname = usePathname();
  const { status, data: session } = useSession();
  const provider = (session?.user as any)?.provider;

  const isAuthed = status === "authenticated";

  const navItems: NavItem[] = [
    {
      label: "유튜브",
      // 드롭다운 전용은 href 제거 (버튼으로 렌더)
      children: [
        { label: "채널 찾기", href: "/channels" },
        { label: "영상 찾기", href: "/videos" },
      ],
    },
    {
      label: "링크",
      // href: "/links",
      children: [
        { label: "링크 꾸미기", href: "/links/design" },
        { label: "링크 관리", href: "/links/manage" },
      ],
    },
    {
      label: "자주 묻는 질문",
      href: "/faq",
    },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white border-b border-slate-100">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-16">
          <Link href="/" className="shrink-0">
            <Image src="/logo.png" alt="logo" width={56} height={56} />
          </Link>

          {/* pathname이 바뀌면 NavMenu가 리마운트되면서 openDropdown이 자동 초기화됨 */}
          <NavMenu key={pathname} navItems={navItems} />
        </div>

        {/* 오른쪽 영역 */}
        <div className="flex items-center gap-3">
          {isAuthed ? (
            <>
              <span className="text-sm text-slate-600">
                {(session?.user as User)?.name ?? "사용자"}
              </span>

              <button
                type="button"
                onClick={async () => {
                  await signOut({ redirect: false });
                  if (provider === "kakao") window.location.href = "/api/auth/kakao-logout";
                  else window.location.href = "/";
                }}
                className="px-4 py-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
              >
                로그아웃
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
            >
              로그인
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
