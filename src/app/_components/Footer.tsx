import Link from "next/link";

export default function Footer() {
  return (
    <footer className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-4 sm:py-6 border-t border-border bg-gray-background text-muted text-xs gap-4 sm:gap-0">
      <p className="text-center sm:text-left">
        Copyright 2025 Vooda. All rights reserved.
      </p>
      <ul className="flex flex-col sm:flex-row items-center gap-3 sm:gap-6">
        <li>
          <Link
            href="/terms"
            className="hover:text-foreground transition-colors"
          >
            이용약관
          </Link>
        </li>
        <li className="font-bold">
          <Link
            href="/privacy"
            className="hover:text-foreground transition-colors"
          >
            개인정보처리방침
          </Link>
        </li>
      </ul>
    </footer>
  );
}
