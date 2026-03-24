"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import HoverSwapText from "./ui/HoverSwapText";
import RollingButton from "./ui/RollingButton";
import { NavItem } from "@/types/nav";
import { User } from "next-auth";

function NavMenu({ navItems, onAnalyticsClick, isOverDark }: { navItems: NavItem[]; onAnalyticsClick?: () => void; isOverDark?: boolean }) {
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
                target={item.href.startsWith("http") ? "_blank" : undefined}
                rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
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
                <div className={`h-px ${isOverDark ? "bg-white/20" : "bg-slate-200"}`} />
                <div className="min-w-[120px] rounded-2xl shadow-sm bg-white overflow-hidden text-slate-900">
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
  avatarUrl,
  onLogout,
  onAnalyticsClick,
}: {
  navItems: NavItem[];
  isOpen: boolean;
  onClose: () => void;
  isAuthed: boolean;
  userName: string | null | undefined;
  avatarUrl: string | null | undefined;
  onLogout: () => void;
  onAnalyticsClick?: () => void;
}) {
  if (!isOpen) return null;

  return (
    <>
      {/* 모바일 메뉴 */}
      <div className="fixed inset-0 bg-white z-50 md:hidden overflow-y-auto">
        <div className="flex flex-col h-full">
          {/* 헤더 */}
          <div className="flex items-center justify-between p-4">
            <Link href="/" onClick={onClose} className="shrink-0 cursor-pointer">
              <Image src="/logo.png" alt="logo" width={80} height={80} />
            </Link>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              aria-label="메뉴 닫기"
            >
              <Image src="/icon/close.svg" alt="닫기" width={20} height={20} />
            </button>
          </div>

          {/* 네비게이션 항목 */}
          <nav className="flex-1 py-4">
            {navItems.map((item) => {
              const hasChildren = !!item.children?.length;

              return (
                <div key={item.label} className="mb-3">
                  {item.href ? (
                    <Link
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      onClick={onClose}
                      className="block px-6 py-3 text-2xl font-bold text-slate-900 hover:bg-slate-50 transition-colors"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <>
                      {hasChildren && (
                        <div>
                          {item.children!.map((c) => {
                            const isAnalytics = c.href === "/links/anaylitics";
                            return isAnalytics ? (
                              <button
                                key={c.href}
                                onClick={() => {
                                  onClose();
                                  onAnalyticsClick?.();
                                }}
                                className="w-full text-left px-6 py-3 text-2xl font-bold text-slate-900 hover:bg-slate-50 transition-colors"
                              >
                                {c.label}
                              </button>
                            ) : (
                              <Link
                                key={c.href}
                                href={c.href}
                                onClick={onClose}
                                className="block px-6 py-3 text-2xl font-bold text-slate-900 hover:bg-slate-50 transition-colors"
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
          <div className="p-4 space-y-2">
            {isAuthed ? (
              <>
                <Link
                  href="/mypage"
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt="프로필"
                      width={40}
                      height={40}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                      <span className="text-sm text-slate-500">
                        {userName?.[0]?.toUpperCase() ?? "U"}
                      </span>
                    </div>
                  )}
                  <span className="text-base font-medium text-slate-900">
                    {userName ?? "사용자"}
                  </span>
                </Link>
                <button
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="w-full px-4 py-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
                >
                  로그아웃
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={onClose}
                className="block w-full px-4 py-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors text-center"
              >
                로그인
              </Link>
            )}
            <Link
              href="/membership"
              onClick={onClose}
              className="block w-full px-4 py-2 text-sm font-medium text-foreground hover:bg-slate-50 transition-colors text-center"
            >
              멤버십
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

type NavBarProps = { bannerVisible?: boolean };

export default function NavBar({ bannerVisible = true }: NavBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { status, data: session } = useSession();
  // provider는 auth-options에서 session에 추가한 커스텀 필드
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const provider = (session?.user as any)?.provider;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [subscriptionInfo, setSubscriptionInfo] = useState<{
    status: string | null;
    plan_name: string | null;
  } | null>(null);

  const isAuthed = status === "authenticated";

  // 구독 정보 가져오기 (로그인 시 + 페이지 이동 시 갱신 - 결제 후 반영)
  useEffect(() => {
    if (!isAuthed) {
      setSubscriptionInfo(null);
      return;
    }

    const fetchSubscription = async () => {
      try {
        const response = await fetch("/api/membership/subscription", {
          credentials: "include",
        });
        if (response.ok) {
          const data = await response.json();
          setSubscriptionInfo({
            status: data.status,
            plan_name: data.plan_name,
          });
        }
      } catch (error) {
        console.error("Failed to fetch subscription:", error);
      }
    };

    fetchSubscription();
  }, [isAuthed, pathname]);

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
        { label: "채널 모으기", href: "/channels/collect" },
      ],
    },
    {
      label: "멀티링크",
      // href: "/links",
      children: [
        { label: "링크 꾸미기", href: "/links/design" },
        { label: "링크 관리", href: "/links/anaylitics" },
      ],
    },
    {
      label: "고객지원",
      href: "https://vooda.gitbook.io/vooda-docs/",
    },
  ];

  const handleLogout = async () => {
    await signOut({ redirect: false });
    if (provider === "kakao") window.location.href = "/api/auth/kakao-logout";
    else window.location.href = "/";
  };

  // pathname 변경 시 모바일 메뉴 및 프로필 드롭다운 닫기
  // Note: pathname 변경 시 메뉴를 자동으로 닫는 것은 일반적인 UX 패턴
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileDropdownOpen(false);
    // eslint-disable-next-line react-compiler/react-compiler
  }, [pathname]);

  // 외부 클릭 시 프로필 드롭다운 닫기
  useEffect(() => {
    if (!isProfileDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-profile-dropdown]')) {
        setIsProfileDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isProfileDropdownOpen]);

  // 메인 페이지: 스크롤 위치에 따라 네비 스타일 전환 (Hero 검정 위 = 어두운 유리, 흰 배경 위 = 밝은 유리)
  const [isOverDark, setIsOverDark] = useState(false);
  useEffect(() => {
    if (pathname !== "/") {
      setIsOverDark(false);
      return;
    }
    const update = () => {
      const scrollY = window.scrollY;
      const sm = window.matchMedia("(min-width: 640px)").matches;
      // (main)/layout.tsx spacer와 동기: 배너 있음 모바일 108 / sm+ 132, 없음 64 / 72
      const spacerHeight = bannerVisible ? (sm ? 132 : 108) : sm ? 72 : 64;
      const navTop = bannerVisible ? (sm ? 72 : 48) : 0;
      const heroHeight = window.innerHeight * 1.1; // Hero 110vh
      const heroStart = Math.max(0, spacerHeight - navTop);
      const inHero = scrollY >= heroStart && scrollY < heroStart + heroHeight;
      setIsOverDark(inHero);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.matchMedia("(min-width: 640px)").addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.matchMedia("(min-width: 640px)").removeEventListener("change", update);
    };
  }, [pathname, bannerVisible]);

  return (
    <nav
      className={`fixed left-0 right-0 backdrop-blur-xl border-b z-30 transition-all duration-300 ${bannerVisible ? "top-12 sm:top-[72px]" : "top-0"
        } ${isOverDark
          ? "bg-black/20 border-white/10"
          : "bg-white/80 border-slate-200/50"
        }`}
    >
      <div className={`flex items-center justify-between px-4 sm:px-6 py-3 [&_.text-foreground]:text-inherit ${isOverDark ? "text-slate-100" : "text-slate-900"}`}>
        <div className="flex items-center gap-4 sm:gap-16">
          <Link href="/" className="shrink-0 cursor-pointer">
            <Image src="/logo.png" alt="logo" width={56} height={56} className={isOverDark ? "brightness-0 invert" : ""} />
          </Link>

          {/* 데스크톱 메뉴 - pathname이 바뀌면 NavMenu가 리마운트되면서 openDropdown이 자동 초기화됨 */}
          <NavMenu key={pathname} navItems={navItems} onAnalyticsClick={handleAnalyticsClick} isOverDark={isOverDark} />
        </div>

        {/* 오른쪽 영역 */}
        <div className="flex items-center gap-3">
          {/* 데스크톱: 로그인/로그아웃 버튼 */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthed ? (
              <>
                {/* 프로필 드롭다운 */}
                <div className="relative" data-profile-dropdown>
                  <button
                    type="button"
                    onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                    className={`flex items-center gap-2 hover:opacity-80 transition-opacity rounded-lg p-1 ${isOverDark ? "hover:bg-white/10" : "hover:bg-slate-100"}`}
                    aria-haspopup="true"
                    aria-expanded={isProfileDropdownOpen}
                  >
                    {(session?.user as any)?.avatarUrl ? (
                      <Image
                        src={(session?.user as any).avatarUrl}
                        alt="프로필"
                        width={32}
                        height={32}
                        className="rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                        <span className="text-xs text-slate-200">
                          {(session?.user as User)?.name?.[0]?.toUpperCase() ?? "U"}
                        </span>
                      </div>
                    )}
                    <span className={`text-sm ${isOverDark ? "text-slate-200" : "text-slate-600"}`}>
                      {(session?.user as User)?.name ?? "사용자"}
                    </span>
                  </button>

                  {/* 드롭다운 메뉴 */}
                  {isProfileDropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl shadow-lg bg-white overflow-hidden z-50">
                      {/* 프로필 정보 섹션 */}
                      <div className="px-4 py-4">
                        <div className="flex items-center gap-3 mb-3">
                          {(session?.user as any)?.avatarUrl ? (
                            <Image
                              src={(session?.user as any).avatarUrl}
                              alt="프로필"
                              width={48}
                              height={48}
                              className="rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                              <span className="text-base text-slate-500">
                                {(session?.user as User)?.name?.[0]?.toUpperCase() ?? "U"}
                              </span>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-slate-500 mb-1">안녕하세요</div>
                            <div className="text-base font-semibold text-slate-900 truncate">
                              {(session?.user as User)?.name ?? "사용자"}님
                            </div>
                            {(session?.user as User)?.email && (
                              <div className="text-xs text-slate-500 truncate mt-1">
                                {(session?.user as User).email}
                              </div>
                            )}
                          </div>
                        </div>
                        {/* 구독 정보 */}
                        {(subscriptionInfo?.status === "active" || subscriptionInfo?.status === "trialing") && subscriptionInfo.plan_name ? (
                          <div className="mt-3 pt-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-500">구독 정보</span>
                              <span className="text-xs font-medium text-slate-900">
                                {subscriptionInfo.plan_name}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-3 pt-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-slate-500">구독 정보</span>
                              <span className="text-xs font-medium text-slate-400">무료 플랜</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* 메뉴 항목 */}
                      <div className="py-1">
                        <Link
                          href="/mypage"
                          onClick={() => setIsProfileDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          <svg
                            className="w-4 h-4 text-slate-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                          </svg>
                          설정
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setIsProfileDropdownOpen(false);
                            handleLogout();
                          }}
                          className="w-full flex items-center gap-3 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left"
                        >
                          <svg
                            className="w-4 h-4 text-slate-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                            />
                          </svg>
                          로그아웃
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                href="/login"
                className={`px-4 py-2 text-sm font-semibold transition-colors ${isOverDark ? "text-white hover:text-slate-200" : "text-primary hover:text-primary-hover"}`}
              >
                로그인
              </Link>
            )}
            <RollingButton
              href="/membership"
              defaultText="2주 무료로 시작하기 →"
              hoverText="지금시작"
              textClassName="text-[12px]"
              hoverTextClassName="text-[13px] font-semibold"
              className="h-11! min-h-0! w-[168px]! min-w-0! max-w-[168px]! px-2.5!"
            />
          </div>

          {/* 모바일: 햄버거 메뉴 버튼 */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg transition-colors ${isOverDark ? "hover:bg-white/10" : "hover:bg-slate-100"}`}
            aria-label="메뉴 열기"
          >
            {isMobileMenuOpen ? (
              <Image src="/icon/close.svg" alt="닫기" width={24} height={24} className={isOverDark ? "invert" : ""} />
            ) : (
              <Image src="/icon/menu.svg" alt="메뉴" width={18} height={18} className={isOverDark ? "invert" : ""} />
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
        avatarUrl={(session?.user as any)?.avatarUrl}
        onLogout={handleLogout}
        onAnalyticsClick={handleAnalyticsClick}
      />
    </nav>
  );
}
