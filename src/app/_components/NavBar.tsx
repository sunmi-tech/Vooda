"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";

export default function NavBar() {
  const pathnameFromHook = usePathname();
  const [pathname, setPathname] = useState<string | null>(null);
  const { status, data: session } = useSession();
  const provider = (session?.user as any)?.provider;
  
  useEffect(() => {
    setPathname(pathnameFromHook);
  }, [pathnameFromHook]);

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { label: "영상찾기", href: "/videos" },
    { label: "채널찾기", href: "/channels" },
    { label: "API 키 발급", href: "/api-key" },
  ];

  const isAuthed = status === "authenticated";

  return (
    <nav className="flex items-center justify-between gap-20 px-6 py-6 border-b border-primary z-1000">
      <div className="flex items-center gap-20">
        <Link href="/">
          <Image src="/logo.png" alt="logo" width={100} height={100} />
        </Link>

        <ul className="flex gap-10">
          {navItems.map((item) => (
            <li
              key={item.href}
              className="hover:text-gray-background transition-colors"
            >
              <Link
                className={isActive(item.href) ? "text-primary" : ""}
                href={item.href}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* 오른쪽 영역 */}
      <div className="flex items-center gap-3">
        {isAuthed ? (
          <>
            {/* (선택) 사용자 표시 */}
            <span className="text-sm text-slate-600">
              {(session?.user as any)?.name ?? "사용자"}
            </span>

            <button
              type="button"
              onClick={async () => {
                // 1) 우리 서비스 로그아웃
                await signOut({ redirect: false });

                // 2) 카카오 로그인 유저만 카카오 로그아웃
                if (provider === "kakao") {
                  window.location.href = "/api/auth/kakao-logout";
                } else {
                  // 구글 등 기타 provider
                  window.location.href = "/";
                }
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
    </nav>
  );
}
