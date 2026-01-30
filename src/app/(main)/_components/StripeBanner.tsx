// components/StripBanner.tsx
"use client";

import Link from "next/link";
import clsx from "clsx";

type StripBannerProps = {
  href?: string;
  pillText?: string;
  text?: string;
  /** 이 문자열만 굵게 표시 (예: "무료 체험") */
  boldFragment?: string;
  className?: string;
  onClick?: () => void;
};

function renderTextWithBold(text: string, boldFragment?: string) {
  if (!boldFragment || !text.includes(boldFragment)) {
    return text;
  }
  const [before, after] = text.split(boldFragment);
  return (
    <>
      {before}
      <span className="font-bold">{boldFragment}</span>
      {after}
    </>
  );
}

export default function StripBanner({
  href = "/membership",
  pillText = "2주 무료 체험",
  text = "지금 시작하고, 무료 체험 혜택 받자!",
  boldFragment = "무료 체험",
  className,
  onClick,
}: StripBannerProps) {
  const content = (
    <div
      className={clsx(
        "relative w-full",
        // primary(#0035aa)와 같은 톤의 연한 블루 그라데이션
        "bg-gradient-to-r from-[#eff6ff] via-[#dbeafe] to-[#bfdbfe]",
        "text-[var(--primary)]",
        className
      )}
      role="banner"
    >
      <div className="mx-auto flex h-12 max-w-6xl items-center justify-center px-3 sm:h-[72px] sm:px-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <span
            className="
              hidden items-center justify-center
              rounded-full
              bg-[var(--primary)]/15
              px-3 py-1
              text-[14px] font-semibold
              text-[var(--primary)]
              ring-1 ring-[var(--primary)]/20
              sm:inline-flex
            "
          >
            {pillText}
          </span>

          <p className="text-[14px] font-normal tracking-tight text-[var(--primary)] sm:text-[18px]">
            {renderTextWithBold(text, boldFragment)}
          </p>
        </div>
      </div>

      {/* hover 시 전체 클릭 느낌 */}
      <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
    </div>
  );

  if (!href) {
    return (
      <button type="button" onClick={onClick} className="block w-full text-left">
        {content}
      </button>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className="group block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/40"
      aria-label={text}
    >
      {content}
    </Link>
  );
}
