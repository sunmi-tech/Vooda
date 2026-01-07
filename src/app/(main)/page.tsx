"use client";
import Lottie from "lottie-react";
import coin from "@/assets/lottie/coin.json";
import Content from "@/assets/lottie/Content.json";

export default function Home() {
  return (
    <main className="bg-white">
      <section className="mx-auto flex h-[780px] max-w-6xl flex-col items-center justify-center px-6 text-center">
        {/* 로띠 애니메이션 */}
        <div className="pointer-events-none absolute left-1/4 top-1/3 w-[60px] -translate-y-1/2 sm:w-[100px] lg:w-[200px]">
          <Lottie animationData={coin} loop autoplay />
        </div>
        <div className="pointer-events-none absolute right-1/4 top-2/4 w-[60px] -translate-y-1/2 sm:w-[100px] lg:w-[200px]">
          <Lottie animationData={Content} loop autoplay />
        </div>
        {/* Title */}
        <div className="space-y-6">
          <h1 className="text-[44px] font-bold tracking-tight leading-[1.06] sm:text-[64px] lg:text-[86px] text-slate-900">
            하루 500원으로
          </h1>

          <h2 className="inline-flex items-center justify-center gap-4 text-[44px] font-extrabold tracking-tight leading-[1.06] sm:text-[64px] lg:text-[86px] text-slate-900">
            남들보다 먼저
          </h2>

          <p className="mx-auto max-w-2xl text-base font-medium text-slate-500 leading-relaxed sm:text-lg">
            조회수 · 채널 · 영상 데이터를 한 번에 검색해 보세요
          </p>
        </div>

        {/* CTA */}
        <div className="mt-10">
          <button className="rounded-full bg-primary px-10 py-4 text-base font-bold text-white shadow-sm transition hover:bg-secondary active:scale-[0.99]">
            지금 바로 검색하기
          </button>
        </div>
      </section>
    </main>
  );
}
