"use client";

import Lottie from "lottie-react";
import { ArrowRight } from "lucide-react";
import Content from "@/assets/lottie/Content.json";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative mx-auto h-[420px] sm:h-[550px] md:h-[620px] lg:h-[700px]">
      {/* 로띠 애니메이션 */}
      <div className="pointer-events-none absolute right-[550px] top-[50px] z-10 hidden w-[200px] 2xl:block">
        <Lottie animationData={Content} loop autoplay />
      </div>

      <div className="flex h-full flex-col items-center justify-center text-center px-2 sm:px-0">
        <div className="space-y-1 sm:space-y-2">
          <h1 className="text-[42px] font-medium tracking-[-0.08em] leading-[0.95] mb-6 sm:text-[44px] md:text-[52px] lg:text-[58px]">
            크리에이터 POOL
          </h1>
          <h2 className="text-[24px] font-bold tracking-[-0.08em] leading-[0.95] mb-5 sm:text-[52px] md:text-[62px] lg:text-[70px]">
            모으고, 관리하고, 연결하다.
          </h2>
          <p className="mx-auto max-w-2xl text-xs font-medium text-slate-500 leading-relaxed sm:text-base lg:text-lg pt-1 italic">
            Global Influencer Management Platform
          </p>
        </div>
        <div className="mt-6 sm:mt-10">
          <Link href="/videos">
            <button className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-10 py-6 text-[16px] font-bold text-white shadow-sm transition hover:-translate-y-1 hover:bg-secondary active:scale-[0.99] sm:px-10 sm:py-6 sm:text-[18px]">
              무료 체험하기
              <ArrowRight className="h-5 w-5 sm:h-5 sm:w-5" />
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
