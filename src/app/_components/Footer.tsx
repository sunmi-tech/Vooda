import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-gray-background text-muted text-xs">
      {/* 상단 영역 */}
      <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-4 sm:py-6 gap-4 sm:gap-0">
        <p className="text-center sm:text-left">
          © 2025 Vooda. All rights reserved.
        </p>

        <ul className="flex items-center gap-4">
          <li>
            <Link
              href="/terms"
              className="hover:text-foreground transition-colors"
            >
              이용약관
            </Link>
          </li>
          <li className="font-semibold">
            <Link
              href="/privacy"
              className="hover:text-foreground transition-colors"
            >
              개인정보처리방침
            </Link>
          </li>
        </ul>
      </div>

      {/* 하단 사업자 정보 */}
      <div className="px-4 sm:px-6 pb-5 text-[11px] leading-relaxed text-muted-foreground">
        <p className="break-words">
          VoodaLabs | 사업자등록번호: 516-29-02009 | 대표: 안선미
        </p>
        <p className="mt-1 break-words">
          개인정보관리책임자: 안선미 | 서울시 금천구 금하로 23가길 11 302호 | 문의: aseonmi220@gmail.com
        </p>
      </div>
    </footer>
  );
}
