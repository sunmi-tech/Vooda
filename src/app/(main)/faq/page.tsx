"use client";

import YoutubeEmbed from "./_components/Youtube";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";

type FaqItem = {
  q: string;
  a: string;
};

export default function FaqPage() {
  const faqs: FaqItem[] = useMemo(
    () => [
      {
        q: "YouTube API 키는 왜 필요한가요?",
        a: "Vooda는 YouTube Data API를 사용해 영상/채널 데이터를 조회합니다. Google 정책상 API 키 없이는 데이터를 가져올 수 없습니다.",
      },
      {
        q: "API 키 발급은 무료인가요?",
        a: "네, 무료입니다. 기본 제공 쿼터 내에서는 비용 없이 사용 가능합니다.",
      },
      {
        q: "API 키를 입력해도 데이터가 안 나와요.",
        a: "YouTube Data API v3 활성화 여부, 키 제한(HTTP referrer), 쿼터 소진 여부를 확인해 주세요.",
      },
      {
        q: "API 키를 다른 사람과 공유해도 되나요?",
        a: "권장하지 않습니다. 쿼터 소진 및 보안 이슈가 있을 수 있어 개인 키 사용을 권장합니다.",
      },
    ],
    []
  );

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      {/* 상단 설명 + 영상 */}
      <div className="mx-auto w-full max-w-[1000px] px-4 py-8">
        <h1 className="text-2xl font-bold">API 키 발급 받는 방법</h1>
        <p className="mb-4 text-sm text-gray-500">
          YouTube API 키 발급 받는 방법을 알려드립니다.
        </p>
        <YoutubeEmbed videoId="A648_dZBuV8" />
      </div>

      {/* FAQ (스크린샷 스타일) */}
      <section className="mx-auto w-full max-w-[1000px] px-4 pb-16 mt-10">
        <div className="mx-auto w-full">
          {/* Title */}
          <div className="text-center">
            <p className="text-3xl font-extrabold tracking-[0.18em] text-primary">
              FAQ
            </p>
          </div>

          {/* List */}
          <div className="mt-6">
            {faqs.map((item, idx) => {
              const isOpen = openIndex === idx;

              return (
                <div
                  key={idx}
                  className={`${
                    isOpen ? "border-b border-primary" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between py-6 text-left"
                  >
                    <span className="text-lg font-semibold text-gray-700 cursor-pointer">
                      {item.q}
                    </span>

                    <ChevronDown
                      className={`h-5 w-5 text-gray-400 transition-transform ${
                        isOpen ? "rotate-180 text-blue-500" : ""
                      }`}
                    />
                  </button>

                  {/* Answer */}
                  <div
                    className={`grid transition-all duration-200 ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pt-4 pb-4 pr-8 text-md leading-6 text-gray-500">
                        {item.a}
                      </div>
                    </div>
                  </div>

                  {/* open일 때 상단에 얇은 파란 라인 느낌(스크린샷 느낌 보강) */}
                  {isOpen ? (
                    <div className="h-px w-full bg-blue-400" />
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
