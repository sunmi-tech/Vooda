"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function NavBar() {
  const pathnameFromHook = usePathname();
  const [pathname, setPathname] = useState<string | null>(null);

  useEffect(() => {
    setPathname(pathnameFromHook);
  }, [pathnameFromHook]);

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { label: "영상찾기", href: "/videos" },
    { label: "채널찾기", href: "/channels" },
    { label: "API 키 발급", href: "/api-key" },
  ];

  return (
    <>
      <nav className="flex items-center justify-between gap-20 px-6 py-6 border-b border-primary z-1000">
        <div className="flex items-center gap-20">
          <Link href="/">
            <Image src="/logo.png" alt="logo" width={100} height={100} />
          </Link>
          <ul className="flex gap-10">
            {navItems.map((item) => {
              return (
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
              );
            })}
          </ul>
        </div>
        {/* <Link
          href="/login"
          className="px-4 py-2 text-sm font-semibold text-primary hover:text-primary-hover transition-colors"
        >
          로그인
        </Link> */}
      </nav>
    </>
  );
}
