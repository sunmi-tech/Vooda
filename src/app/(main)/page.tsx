"use client";
import Image from "next/image";
import Link from "next/link";
import Lottie from "lottie-react";
import youtube from "@/assets/lottie/youtube.json";
import present from "../../../public/present.png";
import Hero from "./_components/Hero";
import FeatureCard from "./_components/FeatureCard";
import MockPanel from "./_components/MockPanel";
import BottomCta from "./_components/BottomCta";

export default function Home() {
  return (
    <main className="bg-white">
      {/* Hero Section */}
      <Hero />
      {/* beta기간 배너 */}
      <section className="w-full bg-gradient-to-r from-[#061a3a] to-[#081f4d] mb-12 sm:mb-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 flex flex-col md:flex-row items-center justify-between gap-8 md:gap-12">
          {/* 왼쪽 텍스트 영역 */}
          <div className="max-w-xl text-center md:text-left">
            {/* 뱃지 */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-1 text-sm font-semibold text-emerald-400">
              🚀 베타 오픈
            </div>

            {/* 메인 카피 */}
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight text-white">
              베타 기간 동안 <br />
              모든 기능을 무료로 이용하세요
            </h2>

            {/* 서브 카피 */}
            <p className="mt-4 text-base sm:text-lg text-slate-300">
              지금 가입하면 유료 전환 전까지 <br />
              모든 기능을 제한 없이 사용할 수 있습니다.
            </p>

            {/* CTA 버튼 */}
            <Link href="/channels">
              <button className="cursor-pointer mt-6 sm:mt-8 inline-flex items-center justify-center rounded-full bg-yellow-400 px-6 py-3 sm:px-8 sm:py-4 text-sm sm:text-base font-bold text-slate-900 hover:bg-yellow-300 transition">
                무료로 시작하기
              </button>
            </Link>
          </div>

          {/* 오른쪽 일러스트 영역 */}
          <div className="relative hidden md:block shrink-0">
            <Image
              src={present}
              alt="present"
              width={500}
              height={500}
              className="w-full h-auto"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      {/* FEATURES (요청한 UI 스타일 섹션) */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-8 lg:grid-cols-[1fr,1.5fr]">
          {/* Left intro */}
          <div className="pt-2">
            <p className="text-sm font-semibold text-slate-500">유튜브</p>
            <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              유튜브를 더 빠르게,
              <br />더 정확하게 찾는 방법
            </h3>
            <p className="mt-4 max-w-md text-base font-medium leading-relaxed text-slate-500">
              영상 조회수 검색, 채널 검색, API 키 발급 가이드까지.
              <br />
              필요한 것만 빠르게.
            </p>
          </div>

          {/* Cards area (2열 느낌) */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Card 1: Video search (왼쪽 큰 카드 느낌) */}
            <FeatureCard
              tone="indigo"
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
              tone="blue"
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
              tone="slate"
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

      {/* Links Features Section */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-8 lg:grid-cols-[1fr,1.5fr]">
          {/* Left intro */}
          <div className="pt-2">
            <p className="text-sm font-semibold text-slate-500">링크</p>
            <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              하나의 링크로
              <br />
              모든 것을 연결하세요
            </h3>
            <p className="mt-4 max-w-md text-base font-medium leading-relaxed text-slate-500">
              원하는 링크를 추가하고, 통계를 확인하며
              <br />
              나만의 링크 페이지를 만들어보세요.
            </p>
          </div>

          {/* Cards area (2열 느낌) */}
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Card 1: Link design (왼쪽 큰 카드 느낌) */}
            <FeatureCard
              tone="purple"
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
              tone="emerald"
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
              tone="amber"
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
