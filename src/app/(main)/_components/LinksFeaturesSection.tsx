"use client";

import Image from "next/image";
import FeatureCard from "./FeatureCard";

export default function LinksFeaturesSection() {
  return (
    <section className="mx-auto w-full px-4 sm:px-6 py-12 sm:py-24 bg-transparent text-inherit">
      <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1fr,1.5fr] max-w-6xl mx-auto">
        {/* Left intro */}
        <div className="pt-2">
          <p className="text-base sm:text-lg text-primary">
            성장을 연결하는 방법
          </p>
          <h3 className="mt-2 sm:mt-3 text-2xl sm:text-4xl font-medium tracking-tight leading-normal text-slate-900">
            하나의 링크로
            <br />
            모든 것을 연결하세요.
          </h3>
        </div>

        {/* Cards area */}
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-3">
          <FeatureCard
            tone="lightGray"
            title="링크 꾸미기"
            desc="나만의 스타일로 링크 페이지를 디자인하고 원하는 링크를 추가해보세요"
            cta="꾸미기"
            href="/links/design"
            mock={
              <div className="relative w-full mt-5">
                <Image
                  src="/link.png"
                  alt="링크 페이지 화면"
                  width={600}
                  height={400}
                  className="w-full h-auto rounded-2xl"
                />
              </div>
            }
          />

          <FeatureCard
            tone="lightGray"
            title="링크 예약"
            desc="추가한 링크를 예약 기능을 통해 원하는 시간에 링크를 공개할 수 있어요."
            cta="관리하기"
            href="/links/manage"
            mock={
              <div className="relative w-full mt-5">
                <Image
                  src="/link2.png"
                  alt="링크 관리 화면"
                  width={600}
                  height={400}
                  className="w-full h-auto rounded-2xl"
                />
              </div>
            }
          />

          <FeatureCard
            tone="lightGray"
            title="통계 확인"
            desc="링크 클릭 수, 방문자 분석 등 상세한 통계를 확인하세요"
            cta="통계보기"
            href="/links/manage"
            mock={
              <div className="relative w-full">
                <Image
                  src="/link5.png"
                  alt="통계 확인 화면"
                  width={600}
                  height={400}
                  className="w-full h-auto rounded-2xl"
                />
              </div>
            }
          />
        </div>
      </div>
    </section>
  );
}
