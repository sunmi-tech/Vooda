"use client";
import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Lottie from "lottie-react";
import youtube from "@/assets/lottie/youtube.json";
import Hero from "./_components/Hero";
import FeatureCard from "./_components/FeatureCard";
import MockPanel from "./_components/MockPanel";
import BottomCta from "./_components/BottomCta";

export default function Home() {
  const youtubeSectionRef = useRef<HTMLElement>(null);
  const linksSectionRef = useRef<HTMLElement>(null);
  const [isDarkSection, setIsDarkSection] = useState(false);

  useEffect(() => {
    const youtubeSection = youtubeSectionRef.current;
    const linksSection = linksSectionRef.current;
    if (!youtubeSection || !linksSection) return;

    const update = () => {
      const ytRect = youtubeSection.getBoundingClientRect();
      const linksRect = linksSection.getBoundingClientRect();
      const vh = window.innerHeight;
      const atTop = window.scrollY < 200;
      const pastLinksSection = linksRect.bottom < 0;
      const youtubeWellInView = ytRect.top <= vh * 0.5 && ytRect.bottom > 0;
      const inDarkZone = !atTop && !pastLinksSection && youtubeWellInView;
      setIsDarkSection(inDarkZone);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <Hero />

      {/* Features Section - 화면에 다 보이면 검은 bg, 지나가면(위/아래) 흰색 */}
      <section
        ref={youtubeSectionRef}
        className={`w-full py-24 transition-colors duration-700 ${
          isDarkSection ? "bg-section-dark text-white" : "bg-transparent text-inherit"
        }`}
      >
        <div className="mx-auto max-w-6xl px-6 grid gap-8 lg:grid-cols-[1fr,1.5fr]">
          {/* Left intro */}
          <div className="pt-2">
            <p
              className={`text-lg transition-colors duration-700 ${
                isDarkSection ? "text-white" : "text-primary"
              }`}
            >
              영상 탐색의 새로운 기준
            </p>
            <h3
              className={`mt-3 text-3xl font-semibold sm:text-4xl transition-colors duration-700 ${
                isDarkSection ? "text-white" : "text-slate-900"
              }`}
            >
              조회와 흐름을 기준으로
            </h3>
            <h3
              className={`mt-3 text-3xl font-semibold sm:text-4xl transition-colors duration-700 ${
                isDarkSection ? "text-white" : "text-slate-900"
              }`}
            >
              필요한 콘텐츠를 더 빠르게 찾으세요.
            </h3>
          </div>

          {/* Cards area (2열 느낌) */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Card 1: Video search (왼쪽 큰 카드 느낌) */}
            <FeatureCard
              tone="lightGray"
              title="영상 조회수 검색"
              desc="키워드/기간 기준으로 ‘이미 뜨는’ 영상을 바로 찾기"
              cta="영상찾기"
              href="/videos"
              className="sm:row-span-2"
              isFirst
              mock={
                <div className="relative w-full">
                  <Image
                    src="/search.png"
                    alt="영상 검색 화면"
                    width={600}
                    height={400}
                    className="w-full h-auto rounded-2xl"
                  />
                </div>
              }
            />

            {/* Card 2: Channel search */}
            <FeatureCard
              tone="lightGray"
              title="채널 검색"
              desc="채널 규모/성장/업로드 패턴을 빠르게 확인"
              cta="채널찾기"
              href="/channels"
              mock={
                <div className="relative w-full max-w-[200px] mx-auto">
                  <Lottie animationData={youtube} loop autoplay />
                </div>
              }
            />

            {/* Card 3: API key guide */}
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

      {/* Links Features Section - 이 섹션 지나가면 흰색으로 */}
      <section
        ref={linksSectionRef}
        className={`mx-auto w-full px-6 py-24 transition-colors duration-700 ${
          isDarkSection ? "bg-section-dark text-white" : "bg-transparent text-inherit"
        }`}
      >
        <div className="grid gap-8 lg:grid-cols-[1fr,1.5fr] max-w-6xl mx-auto">
          {/* Left intro */}
          <div className="pt-2">
            <p
              className={`text-sm font-semibold transition-colors duration-700 ${
                isDarkSection ? "text-slate-400" : "text-slate-500"
              }`}
            >
              링크
            </p>
            <h3
              className={`mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl leading-normal transition-colors duration-700 ${
                isDarkSection ? "text-white" : "text-slate-900"
              }`}
            >
              하나의 링크로
              <br />
              모든 것을 연결하세요
            </h3>
            <p
              className={`mt-4 max-w-md text-base font-medium leading-relaxed transition-colors duration-700 ${
                isDarkSection ? "text-slate-400" : "text-slate-500"
              }`}
            >
              원하는 링크를 추가하고, 통계를 확인하며
            </p>
            <p
              className={`pt-6 max-w-md text-base font-medium leading-relaxed transition-colors duration-700 ${
                isDarkSection ? "text-slate-400" : "text-slate-500"
              }`}
            >
              나만의 링크 페이지를 만들어보세요.
            </p>
          </div>

          {/* Cards area (2열 느낌) */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Card 1: Link design (왼쪽 큰 카드 느낌) */}
            <FeatureCard
              tone="lightGray"
              title="링크 꾸미기"
              desc="나만의 스타일로 링크 페이지를 디자인하고 원하는 링크를 추가해보세요"
              cta="꾸미기"
              href="/links/design"
              className="sm:row-span-2"
              isFirst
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

            {/* Card 2: Link management */}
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

            {/* Card 3: Statistics */}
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
      <BottomCta />
    </main>
  );
}
