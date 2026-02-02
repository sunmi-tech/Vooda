"use client";

import Image from "next/image";
import Lottie from "lottie-react";
import youtube from "@/assets/lottie/youtube.json";
import FeatureCard from "./FeatureCard";
import MockPanel from "./MockPanel";

export default function YoutubeFeaturesSection() {
  return (
    <section className="w-full py-12 sm:py-24 bg-transparent text-inherit">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 grid gap-6 sm:gap-8 lg:grid-cols-[1fr,1.5fr]">
        {/* Left intro */}
        <div className="pt-2">
          <p className="text-base sm:text-lg text-primary">
            다음 성장을 발견하는 방법
          </p>
          <h3 className="mt-2 sm:mt-3 text-2xl sm:text-4xl font-medium text-slate-900">
            초기 반응이 강한 콘텐츠를 분석해
          </h3>
          <h3 className="mt-2 sm:mt-3 text-2xl sm:text-4xl font-medium text-slate-900">
            제작을 더쉽게, 채널 기획을 더명확하게 해 보세요.
          </h3>
        </div>

        {/* Cards area */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-3 mt-4 sm:mt-6">
          <FeatureCard
            tone="lightGray"
            title="반응이 터지는 콘텐츠 탐색"
            desc="구독자 수는 적지만 조회수가 급상승 중인 콘텐츠를 빠르게 찾을 수 있어요."
            cta="영상찾기"
            href="/videos"
            mock={
              <div className="relative w-full">
                <Image
                  src="/search2.png"
                  alt="영상 검색 화면"
                  width={600}
                  height={400}
                  className="w-full h-auto rounded-2xl"
                />
              </div>
            }
            hoverContent={
              <div className="flex flex-col justify-center items-center h-full">
                <h4 className="text-2xl font-bold mb-4">반응이 터지는 콘텐츠 탐색</h4>
                <p className="text-base text-center text-slate-400">
                  채널찾기 페이지에서 조회수 및 구독자 수 필터를 적용해보세요.
                </p>
              </div>
            }
          />

          <FeatureCard
            tone="lightGray"
            title="기획이 쉬워지는 채널 인사이트"
            desc="성장 속도와 업로드 패턴을 분석해 콘텐츠 제작과 신규 채널 기획에 활용해보세요."
            cta="채널찾기"
            href="/channels"
            mock={
              <div className="relative w-full max-w-[200px] mx-auto">
                <Lottie animationData={youtube} loop autoplay />
              </div>
            }
            hoverContent={
              <div className="flex flex-col justify-center items-center h-full">
                <h4 className="text-2xl font-bold mb-4">기획이 쉬워지는 채널 인사이트</h4>
                <p className="text-base text-center text-slate-400">
                  콘텐츠 타입에 따른 업로드 빈도 필터를 사용해보세요.
                </p>
              </div>
            }
          />

          <FeatureCard
            tone="lightGray"
            title="YouTube API 키 발급 가이드"
            desc="딱 필요한 단계만 정리해서 5분 컷으로 발급"
            cta="발급방법"
            href="/faq"
            mock={
              <MockPanel>
                <ol className="space-y-2 text-left text-sm font-semibold text-slate-600">
                  <li className="flex gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                      1
                    </span>
                    Google Cloud 콘솔
                  </li>
                  <li className="flex gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                      2
                    </span>
                    YouTube Data API 활성화
                  </li>
                  <li className="flex gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                      3
                    </span>
                    API 키 생성/제한 설정
                  </li>
                </ol>
              </MockPanel>
            }
          />
        </div>
      </div>
    </section>
  );
}
