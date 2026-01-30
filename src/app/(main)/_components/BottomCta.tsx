// components/sections/CtaSection.tsx
"use client";

import Link from "next/link";
import { Send } from "lucide-react";

type CtaSectionProps = {
    title?: string;
    subtitle?: string;
    buttonLabel?: string;
    href?: string;
};

export default function CtaSection({
    title = "작은 상상을, 커다란 파장으로.",
    subtitle = "당신의 꿈을 응원합니다!",
    buttonLabel = "지금 바로 함께하기",
    href = "/membership",
}: CtaSectionProps) {
    return (
        <section
            className="relative w-full bg-cover bg-center bg-no-repeat py-8 sm:py-14"
            style={{ backgroundImage: "url(/cover.png)" }}
        >
            {/* 어두운 오버레이로 텍스트 가독성 확보 */}
            <div className="absolute inset-0 bg-black/50" aria-hidden />
            <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 text-center sm:py-24 md:py-36">
                <h2 className="text-[28px] font-semibold tracking-[-0.08em] leading-[0.95] mb-4 text-white sm:text-[44px] sm:mb-6 md:text-[52px] lg:text-[58px]">
                    {title}
                </h2>

                <p className="mt-2 text-[18px] text-white/90 sm:mt-3 sm:text-[24px] md:text-[32px]">
                    {subtitle}
                </p>

                <div className="mt-6 sm:mt-8">
                    <Link
                        href={href}
                        className="
              inline-flex items-center justify-center gap-2
              rounded-full bg-secondary
              px-6 py-4 text-[14px] font-bold text-white shadow-sm
              transition hover:-translate-y-1 hover:bg-primary active:scale-[0.99]
              sm:px-10 sm:py-6 sm:text-[18px]
              focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
            "
                    >
                        {buttonLabel}
                        <Send className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden />
                    </Link>
                </div>
            </div>
        </section>
    );
}
