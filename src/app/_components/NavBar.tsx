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
  ];

  return (
    <>
      <nav className="flex items-center gap-20 px-6 py-6 border-b border-primary fixed top-0 left-0 w-full bg-background z-10">
        <Link href="/">
          <Image src="/logo.png" alt="logo" width={100} height={100} />
        </Link>
        <ul className="flex gap-10">
          {navItems.map((item) => {
            return (
              <li key={item.href} className="hover:text-primary transition-colors">
                <Link className={isActive(item.href) ? "text-primary" : ""} href={item.href}>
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
