"use client";

import FeatureCard from "./FeatureCard";
import MockPanel from "./MockPanel";

export default function LinksFeaturesSection() {
  return (
    <section className="mx-auto w-full px-6 py-24 bg-transparent text-inherit">
      <div className="grid gap-8 lg:grid-cols-[1fr,1.5fr] max-w-6xl mx-auto">
        {/* Left intro */}
        <div className="pt-2">
          <p className="text-sm font-semibold text-primary">
            링크
          </p>
          <h3 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl leading-normal text-slate-900">
            하나의 링크로
            <br />
            모든 것을 연결하세요
          </h3>
          <p className="mt-4 max-w-md text-base font-medium leading-relaxed text-slate-500">
            원하는 링크를 추가하고, 통계를 확인하며
          </p>
          <p className="pt-6 max-w-md text-base font-medium leading-relaxed text-slate-500">
            나만의 링크 페이지를 만들어보세요.
          </p>
        </div>

        {/* Cards area (2열 느낌) */}
        <div className="grid gap-6 sm:grid-cols-2">
          <FeatureCard
            tone="lightGray"
            title="링크 꾸미기"
            desc="나만의 스타일로 링크 페이지를 디자인하고 원하는 링크를 추가해보세요"
            cta="꾸미기"
            href="/links/design"
            className="sm:row-span-2"
            mock={
              <div className="relative w-full">
                <div className="bg-white/70 rounded-2xl p-6 shadow-sm ring-1 ring-black/5">
                  <div className="space-y-3">
                    <div className="h-12 bg-purple-200 rounded-lg"></div>
                    <div className="h-8 bg-slate-200 rounded-lg w-3/4"></div>
                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div className="h-20 bg-purple-100 rounded-lg"></div>
                      <div className="h-20 bg-emerald-100 rounded-lg"></div>
                    </div>
                  </div>
                </div>
              </div>
            }
          />

          <FeatureCard
            tone="lightGray"
            title="링크 관리"
            desc="추가한 링크를 수정, 삭제하고 순서를 변경할 수 있습니다"
            cta="관리하기"
            href="/links/manage"
            mock={
              <div className="relative w-full max-w-[200px] mx-auto">
                <div className="bg-white/70 rounded-2xl p-4 shadow-sm ring-1 ring-black/5 space-y-2">
                  <div className="h-4 bg-emerald-200 rounded w-full"></div>
                  <div className="h-4 bg-emerald-200 rounded w-5/6"></div>
                  <div className="h-4 bg-emerald-200 rounded w-4/6"></div>
                </div>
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
              <MockPanel>
                <div className="space-y-3 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">
                      오늘
                    </span>
                    <span className="text-xs font-bold text-amber-700">
                      124
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">
                      이번 주
                    </span>
                    <span className="text-xs font-bold text-amber-700">
                      892
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-600">
                      전체
                    </span>
                    <span className="text-xs font-bold text-amber-700">
                      3.2K
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-200">
                    <div className="h-2 bg-amber-200 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-500 rounded-full w-3/4"></div>
                    </div>
                  </div>
                </div>
              </MockPanel>
            }
          />
        </div>
      </div>
    </section>
  );
}
