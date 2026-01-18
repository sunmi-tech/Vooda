"use client";

import YoutubeEmbed from "./_components/Youtube";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";

type FaqCategory = "youtube" | "link";

type FaqItem = {
  category: FaqCategory;
  q: string;
  a: string;
};

const CATEGORY_META: Record<
  FaqCategory,
  { title: string; desc: string }
> = {
  youtube: {
    title: "YouTube / API",
    desc: "영상·채널 검색 및 API 키 관련",
  },
  link: {
    title: "링크 페이지",
    desc: "링크 모음/공유/노출 관련",
  },
};

export default function FaqPage() {
  const faqs: FaqItem[] = useMemo(
    () => [
      // ------------------------
      // YouTube / API
      // ------------------------
      {
        category: "youtube",
        q: "YouTube API 키는 왜 필요한가요?",
        a: "Vooda는 YouTube Data API를 사용해 영상/채널 데이터를 조회합니다. Google 정책상 API 키 없이는 데이터를 가져올 수 없습니다.",
      },
      {
        category: "youtube",
        q: "API 키 발급은 무료인가요?",
        a: "네, 무료입니다. 기본 제공 쿼터 내에서는 비용 없이 사용 가능합니다.",
      },
      {
        category: "youtube",
        q: "API 키를 입력해도 데이터가 안 나와요.",
        a: "YouTube Data API v3 활성화 여부, 키 제한(HTTP referrer), 쿼터 소진 여부를 확인해 주세요.",
      },
      {
        category: "youtube",
        q: "API 키를 다른 사람과 공유해도 되나요?",
        a: "권장하지 않습니다. 쿼터 소진 및 보안 이슈가 있을 수 있어 개인 키 사용을 권장합니다.",
      },

      // ------------------------
      // Link page (인포크링크 유사)
      // ------------------------
      {
        category: "link",
        q: "링크 페이지는 어떤 용도로 쓰나요?",
        a: "여러 개의 링크(영상, 상품, SNS, 후원, 예약 등)를 한 페이지에 모아 공유하는 용도입니다. 하나의 URL만 공유해도 다양한 채널로 유입을 받을 수 있습니다.",
      },
      {
        category: "link",
        q: "링크를 몇 개까지 추가할 수 있나요?",
        a: "기본적으로 여러 개를 추가할 수 있으며, 서비스 정책에 따라 상한이 있을 수 있습니다. 너무 많은 링크는 전환율이 떨어질 수 있어 핵심 링크 위주로 구성하는 것을 권장합니다.",
      },
      {
        category: "link",
        q: "링크 클릭 수(통계)는 볼 수 있나요?",
        a: "일반적으로 링크별 클릭 수, 기간별 추이, 상위 링크 등을 제공합니다. (추후 기능 확장 시 UTM 자동 생성/유입 소스별 분석까지 연동할 수 있습니다.)",
      },
      {
        category: "link",
        q: "링크 순서는 어떻게 바꾸나요?",
        a: "링크는 드래그 앤 드롭 또는 ‘위/아래’ 이동으로 순서를 조정하는 방식이 일반적입니다. 자주 클릭되는 링크를 상단에 두면 전환율이 올라갑니다.",
      },
      {
        category: "link",
        q: "커버 이미지/프로필/버튼 스타일을 꾸밀 수 있나요?",
        a: "대부분 커버 이미지, 프로필 이미지, 버튼 색/라벨, 섹션 구분 등을 지원합니다. 브랜드 톤에 맞게 통일하면 신뢰도와 클릭률이 좋아집니다.",
      },
      {
        category: "link",
        q: "외부 링크에 악성/피싱 링크가 들어갈 수 있지 않나요?",
        a: "안전한 운영을 위해 URL 유효성 검사, 신고/차단, 도메인 블록리스트, 미리보기(OG) 검증 같은 안전장치를 두는 것이 일반적입니다.",
      },
      {
        category: "link",
        q: "내 링크 페이지가 검색엔진(SEO)에 노출되나요?",
        a: "설정에 따라 가능합니다. 검색 노출을 원하면 공개/인덱싱 허용을 켜고, 제목/설명(메타)을 채우는 것이 좋습니다. 반대로 비공개가 필요하면 인덱싱 차단을 지원하는 형태가 일반적입니다.",
      },
      {
        category: "link",
        q: "링크를 삭제하면 바로 반영되나요?",
        a: "보통 즉시 반영됩니다. 다만 캐싱/배포 환경에 따라 몇 분 정도 지연될 수 있습니다.",
      },
    ],
    []
  );

  const [activeCategory, setActiveCategory] =
    useState<FaqCategory>("youtube");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const filteredFaqs = useMemo(() => {
    return faqs.filter((f) => f.category === activeCategory);
  }, [faqs, activeCategory]);

  // 카테고리 바뀔 때 openIndex 초기화
  const onChangeCategory = (c: FaqCategory) => {
    setActiveCategory(c);
    setOpenIndex(0);
  };

  return (
    <>
      {/* 상단 설명 + 영상 */}
      <div className="mx-auto w-full max-w-[1000px] px-4 py-8">
        <h1 className="text-2xl font-bold">도움말 / FAQ</h1>
        <p className="mb-4 text-sm text-gray-500">
          YouTube API 키 및 링크 페이지 사용 방법을 안내합니다.
        </p>

        {/* 필요하면 activeCategory에 따라 영상도 바꿀 수 있음 */}
        <YoutubeEmbed videoId="A648_dZBuV8" />
      </div>

      {/* Sidebar + FAQ */}
      <section className="mx-auto w-full max-w-[1000px] px-4 pb-16 mt-8">
        <div className="grid gap-8 md:grid-cols-[260px_1fr]">
          {/* Sidebar */}
          <aside className="md:sticky md:top-6 h-fit">
            <div className="p-2">
              {(Object.keys(CATEGORY_META) as FaqCategory[]).map((c) => {
                const active = activeCategory === c;

                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChangeCategory(c)}
                    className={[
                      "w-full rounded-lg px-4 py-3 text-left transition",
                      active
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-slate-50 text-slate-700",
                    ].join(" ")}
                  >
                    <p className="text-sm font-semibold">
                      {CATEGORY_META[c].title}
                    </p>
                    <p className="mt-1 text-xs opacity-80">
                      {CATEGORY_META[c].desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Content */}
          <div className="rounded-xl">
            <div className="px-6 py-5 border-b border-slate-200">
              <p className="text-xs font-semibold tracking-[0.22em] text-primary">
                FAQ
              </p>
              <h2 className="mt-2 text-xl font-bold text-slate-900">
                {CATEGORY_META[activeCategory].title}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {CATEGORY_META[activeCategory].desc}
              </p>
            </div>

            <div className="px-6">
              {filteredFaqs.map((item, idx) => {
                const isOpen = openIndex === idx;

                return (
                  <div
                    key={`${item.category}-${idx}`}
                    className={`border-b border-slate-100 ${
                      isOpen ? "bg-slate-50/40" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between py-5 text-left"
                    >
                      <span className="text-[16px] font-semibold text-slate-800">
                        {item.q}
                      </span>

                      <ChevronDown
                        className={`h-5 w-5 transition-transform ${
                          isOpen ? "rotate-180 text-primary" : "text-slate-400"
                        }`}
                      />
                    </button>

                    <div
                      className={`grid transition-all duration-200 ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="pb-5 pr-8 text-[15px] leading-6 text-slate-600">
                          {item.a}
                        </div>
                      </div>
                    </div>

                    {isOpen ? (
                      <div className="h-px w-full bg-primary/40" />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
