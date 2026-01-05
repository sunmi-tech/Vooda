"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavBar() {
  const pathname = usePathname();
  const isActive = (path: string) => pathname === path;

  const navItems = [
    { label: "영상찾기", href: "/videos" },
    { label: "채널찾기", href: "/channels" },
    { label: "API 키 발급", href: "/api-key" },
  ];

  return (
    <>
      <nav className="flex items-center gap-20 px-6 py-6 border-b border-primary z-1000">
        <Link href="/videos">
          <Image src="/logo.png" alt="logo" width={100} height={100} />
        </Link>
        <ul className="flex gap-10">
          {navItems.map((item) => {
            // const isChannelSearch = item.label === "채널찾기";
            return (
              <li
                key={item.href}
                className="hover:text-gray-background transition-colors"
              >
                <Link
                  className={isActive(item.href) ? "text-primary" : ""}
                  href={item.href}
                  // onClick={(e) => {
                  //   if (isChannelSearch) {
                  //     e.preventDefault();
                  //     alert("서비스 준비중입니다");
                  //   }
                  // }}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
