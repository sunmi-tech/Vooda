"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { Menu, X, ChevronDown, ChevronUp } from "lucide-react";
import HoverSwapText from "./ui/HoverSwapText";
import { NavItem } from "@/types/nav";
import { User } from "next-auth";

function NavMenu({ navItems, onAnalyticsClick }: { navItems: NavItem[]; onAnalyticsClick?: () => void }) {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  return (
    <ul className="hidden md:flex items-center gap-10">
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
                    : "opacity-0 translate-y-2 pointer-events-none"
                  }
                `}
                role="menu"
              >
                <div className="h-px bg-slate-200" />
                <div className="min-w-[220px] rounded-md shadow-sm bg-white overflow-hidden border border-slate-100">
                  {item.children!.map((c) => {
                    const isAnalytics = c.href === "/links/anaylitics";
                    return isAnalytics ? (
                      <button
                        key={c.href}
                        onClick={() => {
                          setOpenDropdown(null);
                          onAnalyticsClick?.();
                        }}
                        className="w-full text-left px-4 py-3 text-sm text-foreground hover:bg-slate-50 hover:text-slate-900 transition-colors"
                        role="menuitem"
                      >
                        {c.label}
                      </button>
                    ) : (
                      <Link
                        key={c.href}
                        href={c.href}
                        onClick={() => setOpenDropdown(null)}
                        className="block px-4 py-3 text-sm text-foreground hover:bg-slate-50 hover:text-slate-900 transition-colors"
                        role="menuitem"
                      >
                        {c.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function MobileMenu({
  navItems,
  isOpen,
  onClose,
  isAuthed,
  userName,
  onLogout,
  onAnalyticsClick,
}: {
  navItems: NavItem[];
  isOpen: boolean;
  onClose: () => void;
  isAuthed: boolean;
  userName: string | null | undefined;
  onLogout: () => void;
  onAnalyticsClick?: () => void;
}) {
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);

  if (!isOpen) return null;

  return (
    <>
      {/* 오버레이 */}
      <div
        className="fixed inset-0 bg-black/50 z-40 md:hidden"
        onClick={onClose}
      />
      {/* 모바일 메뉴 */}
      <div className="fixed inset-y-0 right-0 w-[280px] bg-white z-50 md:hidden shadow-xl overflow-y-auto">
        <div className="flex flex-col h-full">
          {/* 헤더 */}
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <span className="text-sm font-semibold text-slate-900">메뉴</span>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="메뉴 닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 네비게이션 항목 */}
          <nav className="flex-1 py-4 cursor-pointer">
            {navItems.map((item) => {
              const hasChildren = !!item.children?.length;
              const isAccordionOpen = openAccordion === item.label;

              return (
                <div key={item.label}>
                  {item.href ? (
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className="block px-4 py-3 text-base font-medium text-slate-900 hover:bg-slate-50 transition-colors"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenAccordion(isAccordionOpen ? null : item.label)
                        }
                        className="w-full flex items-center justify-between px-4 py-3 text-base font-medium text-slate-900 hover:bg-slate-50 transition-colors"
                      >
                        <span>{item.label}</span>
                        {hasChildren &&
                          (isAccordionOpen ? (
                            <ChevronUp className="w-5 h-5" />
                          ) : (
                            <ChevronDown className="w-5 h-5" />
                          ))}
                      </button>
                      {hasChildren && isAccordionOpen && (
                        <div className="bg-slate-50">
                          {item.children!.map((c) => {
                            const isAnalytics = c.href === "/links/anaylitics";
                            return isAnalytics ? (
                              <button
                                key={c.href}
                                onClick={() => {
                                  onClose();
                                  onAnalyticsClick?.();
                                }}
                                className="w-full text-left px-8 py-2.5 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                              >
                                {c.label}
                              </button>
                            ) : (
                              <Link
                                key={c.href}
                                href={c.href}
                                onClick={onClose}
                                className="block px-8 py-2.5 text-sm text-slate-700 hover:bg-slate-100 transition-colors"
                              >
                                {c.label}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </nav>

          {/* 하단 인증 섹션 */}
          <div className="border-t border-slate-200 p-4 space-y-3">
            {isAuthed ? (
              <>
                <div className="px-2 py-2 text-sm text-slate-600">
                  {userName ?? "사용자"}
                </div>
                <button
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="w-full px-4 py-2.5 text-sm font-semibold text-primary hover:bg-slate-50 rounded-lg transition-colors"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={onClose}
                className="block w-full px-4 py-2.5 text-sm font-semibold text-primary hover:bg-slate-50 rounded-lg transition-colors text-center"
              >
                로그인
              </Link>
            )}
            <Link
              href="/membership"
              onClick={onClose}
              className="block w-full px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-slate-50 rounded-lg transition-colors text-center"
            >
              멤버십
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { status, data: session } = useSession();
  // provider는 auth-options에서 session에 추가한 커스텀 필드
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const provider = (session?.user as any)?.provider;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAuthed = status === "authenticated";

  // 링크 분석 클릭 핸들러
  const handleAnalyticsClick = async (e?: React.MouseEvent) => {
    e?.preventDefault();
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
        { label: "링크 분석", href: "/links/anaylitics" },
      ],
    },
    {
      label: "자주 묻는 질문",
      href: "/faq",
    },
  ];

  const handleLogout = async () => {
    await signOut({ redirect: false });
    if (provider === "kakao") window.location.href = "/api/auth/kakao-logout";
    else window.location.href = "/";
  };

  // pathname 변경 시 모바일 메뉴 닫기
  // Note: pathname 변경 시 메뉴를 자동으로 닫는 것은 일반적인 UX 패턴
  useEffect(() => {
    setIsMobileMenuOpen(false);
    // eslint-disable-next-line react-compiler/react-compiler
  }, [pathname]);

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white border-b border-slate-100 z-30">
      <div className="flex items-center justify-between px-4 sm:px-6 py-3">
        <div className="flex items-center gap-4 sm:gap-16">
          <Link href="/" className="shrink-0 cursor-pointer">
            <Image src="/logo.png" alt="logo" width={56} height={56} />
          </Link>

          {/* 데스크톱 메뉴 - pathname이 바뀌면 NavMenu가 리마운트되면서 openDropdown이 자동 초기화됨 */}
          <NavMenu key={pathname} navItems={navItems} onAnalyticsClick={handleAnalyticsClick} />
        </div>

        {/* 오른쪽 영역 */}
        <div className="flex items-center gap-3">
          {/* 데스크톱: 로그인/로그아웃 버튼 */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthed ? (
              <>
                <span className="text-sm text-slate-600">
                  {(session?.user as User)?.name ?? "사용자"}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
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
            <Link
              href="/membership"
              className="px-4 py-2 text-sm font-medium text-foreground hover:bg-slate-50 rounded-lg transition-colors"
            >
              멤버십
            </Link>
          </div>

          {/* 모바일: 햄버거 메뉴 버튼 */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="메뉴 열기"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 */}
      <MobileMenu
        navItems={navItems}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        isAuthed={isAuthed}
        userName={(session?.user as User)?.name}
        onLogout={handleLogout}
        onAnalyticsClick={handleAnalyticsClick}
      />
    </nav>
  );
}
