"use client";

import { useState } from "react";
import Lottie from "lottie-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperType } from "swiper";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import coin from "@/assets/lottie/coin.json";
import Content from "@/assets/lottie/Content.json";
import Shop from "@/assets/lottie/Shop.json";
import Link from "next/link";

export default function Hero() {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // 슬라이드별 로띠 애니메이션 설정
  const lottieAnimations = [
    { left: coin, right: Content }, // 첫 번째 슬라이드
    { right: Shop }, // 두 번째 슬라이드
  ];

  const currentAnimations =
    lottieAnimations[activeSlideIndex] || lottieAnimations[0];
  return (
    <section className="relative mx-auto h-[600px] max-w-6xl px-4 sm:h-[700px] sm:px-6 lg:h-[780px]">
      {/* 로띠 애니메이션 */}
      <div className="pointer-events-none absolute left-5 top-2/8 z-10 w-[90px] sm:left-1/8 sm:top-1/8 md:w-[100px] lg:w-[200px]">
        <Lottie animationData={currentAnimations.left} loop autoplay />
      </div>
      <div
        className={`pointer-events-none absolute z-10 ${
          activeSlideIndex === 1
            ? "right-0 top-2/6 sm:right-1/10 sm:top-2/7 w-[130px] md:w-[150px] lg:w-[280px]"
            : "right-2 top-3/9 sm:right-1/10 sm:top-3/8 w-[90px] md:w-[100px] lg:w-[200px]"
        }`}
      >
        <Lottie animationData={currentAnimations.right} loop autoplay />
      </div>

      <Swiper
        modules={[Autoplay]}
        spaceBetween={30}
        slidesPerView={1}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        loop={true}
        className="h-full w-full"
        onSlideChange={(swiper: SwiperType) => {
          setActiveSlideIndex(swiper.realIndex);
        }}
      >
        <SwiperSlide>
          <div className="flex h-full flex-col items-center justify-center text-center px-2 sm:px-0">
            <div className="space-y-4 sm:space-y-6">
              <h1 className="text-[28px] font-bold tracking-tight leading-[1.1] sm:text-[44px] sm:leading-[1.06] lg:text-[64px] xl:text-[86px] text-slate-900">
                하루 500원으로
              </h1>
              <h2 className="inline-flex items-center justify-center gap-2 text-[32px] font-extrabold tracking-tight leading-[1.1] sm:gap-4 sm:text-[44px] sm:leading-[1.06] lg:text-[64px] xl:text-[86px] text-slate-900">
                남들보다 먼저
              </h2>
              <p className="mx-auto max-w-2xl text-sm font-medium text-slate-500 leading-relaxed sm:text-base lg:text-lg">
                조회수 · 채널 · 영상 데이터를 한 번에 검색해 보세요
              </p>
            </div>
            <div className="mt-6 sm:mt-10">
              <Link href="/videos">
                <button className="cursor-pointer rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-secondary active:scale-[0.99] sm:px-10 sm:py-4 sm:text-base">
                  지금 바로 검색하기
                </button>
              </Link>
            </div>
          </div>
        </SwiperSlide>

        <SwiperSlide>
          <div className="flex h-full flex-col items-center justify-center text-center px-2 sm:px-0">
            <div className="space-y-4 sm:space-y-6">
              <h1 className="text-[28px] font-bold tracking-tight leading-[1.1] sm:text-[44px] sm:leading-[1.06] lg:text-[64px] xl:text-[86px] text-slate-900">
                하나의 페이지로
              </h1>
              <h2 className="inline-flex items-center justify-center gap-2 text-[32px] font-extrabold tracking-tight leading-[1.1] sm:gap-4 sm:text-[44px] sm:leading-[1.06] lg:text-[64px] xl:text-[86px] text-slate-900">
                모든연결
              </h2>
              <p className="mx-auto max-w-2xl text-sm font-medium text-slate-500 leading-relaxed sm:text-base lg:text-lg">
                나를 설명하는 단 하나의 링크를 만들어 보세요
              </p>
            </div>
            <div className="mt-6 sm:mt-10">
              <Link href="/links/design">
                <button className="cursor-pointer rounded-full bg-primary px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-secondary active:scale-[0.99] sm:px-10 sm:py-4 sm:text-base">
                  지금 바로 만들기
                </button>
              </Link>
            </div>
          </div>
        </SwiperSlide>
      </Swiper>
    </section>
  );
}
