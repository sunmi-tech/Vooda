"use client";
import Image from "next/image";
import Link from "next/link";
import Lottie from "lottie-react";
import coin from "@/assets/lottie/coin.json";
import Content from "@/assets/lottie/Content.json";
import youtube from "@/assets/lottie/youtube.json";
import present from "../../../public/present.png";
import KakaoAdfit from "../_components/KaKaoAdFilt";

export default function Home() {
  return (
    <main className="bg-white">
      {/* Hero Section */}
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
          <Link href="/videos">
            <button className="rounded-full bg-primary px-10 py-4 text-base font-bold text-white shadow-sm transition hover:bg-secondary active:scale-[0.99]">
              지금 바로 검색하기
            </button>
          </Link>
        </div>
      </section>
      {/* beta기간 배너 */}
      <section className="w-full bg-gradient-to-r from-[#061a3a] to-[#081f4d] mb-20">
        <div className="mx-auto max-w-7xl px-8 flex items-center justify-between">
          {/* 왼쪽 텍스트 영역 */}
          <div className="max-w-xl">
            {/* 뱃지 */}
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-1 text-sm font-semibold text-emerald-400">
              🚀 베타 오픈
            </div>

            {/* 메인 카피 */}
            <h2 className="text-4xl font-extrabold leading-tight text-white">
              베타 기간 동안 <br />
              모든 기능을 무료로 이용하세요
            </h2>

            {/* 서브 카피 */}
            <p className="mt-4 text-lg text-slate-300">
              지금 가입하면 유료 전환 전까지 <br />
              모든 기능을 제한 없이 사용할 수 있습니다.
            </p>

            {/* CTA 버튼 */}
            <Link href="/channels">
              <button className="mt-8 inline-flex items-center justify-center rounded-full bg-yellow-400 px-8 py-4 text-base font-bold text-slate-900 hover:bg-yellow-300 transition">
                무료로 시작하기
              </button>
            </Link>
          </div>

          {/* 오른쪽 일러스트 영역 */}
          <div className="relative hidden md:block">
            <Image src={present} alt="present" width={500} height={500} />
          </div>
        </div>
      </section>
      <KakaoAdfit />
      {/* Features Section */}
      {/* FEATURES (요청한 UI 스타일 섹션) */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-8 lg:grid-cols-[1fr,1.5fr]">
          {/* Left intro */}
          <div className="pt-2">
            <p className="text-sm font-semibold text-slate-500">기능</p>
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
              href="/api-key"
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
    </main>
  );
}

function FeatureCard({
  tone,
  title,
  desc,
  cta,
  href,
  mock,
  className = "",
  isFirst = false,
}: {
  tone: "indigo" | "blue" | "slate";
  title: string;
  desc: string;
  cta: string;
  href: string;
  mock: React.ReactNode;
  className?: string;
  isFirst?: boolean;
}) {
  const toneMap: Record<typeof tone, string> = {
    indigo: "bg-indigo-100",
    blue: "bg-blue-100",
    slate: "bg-slate-100",
  };

  return (
    <Link
      href={href}
      aria-label={`${cta} 이동`}
      className={[
        "relative overflow-hidden rounded-[28px] p-6 sm:p-7 transition hover:scale-[1.02] cursor-pointer",
        isFirst ? "flex flex-col" : "block",
        toneMap[tone],
        className,
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="text-lg font-extrabold text-slate-900">{title}</h4>
          <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600">
            {desc}
          </p>
        </div>

        {/* Arrow button (이미지 느낌) */}
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/70 shadow-sm ring-1 ring-black/5">
          <span className="text-xl leading-none text-slate-700">→</span>
        </div>
      </div>

      <div className={isFirst ? "mt-auto" : "mt-6"}>{mock}</div>
    </Link>
  );
}

function MockPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-black/5">
      {children}
    </div>
  );
}
