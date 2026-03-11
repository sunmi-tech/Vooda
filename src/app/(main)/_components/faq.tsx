// components/FaqSectionPlain.tsx
"use client";

import React, { useMemo, useState } from "react";

type FaqItem = { q: string; a: React.ReactNode };

export default function FaqSectionPlain() {
    const faqs: FaqItem[] = useMemo(
        () => [
            {
                q: "Vooda는 어떤 서비스 인가요?",
                a: (
                    <p>
                        Vooda는 크리에이터와 마케터 등을 위한 데이터 기반 콘텐츠 분석 및 멀티링크 
                        페이지 제작 플랫폼 입니다.<br />
                        유튜브 채널과 영상 데이터를 분석하여 트랜드와 성과를 확인할 수 있으며, 동시에 다양한 링크(
                        이미지, 영상, 지도, 일정)를 자유롭게 구성할 수 있는 멀티 링크 페이지를 제작할 수 있습니다.
                    </p>
                ),
            },
            {
                q: "Vooda는 누구에게 적합한 서비스 인가요?", a: (
                    <p>
                        Vooda는 크리에이터, 인플루언서, 브랜드, 온라인 판매자 등 여러 콘텐츠를 분석하거나, 링크를 한 곳에 
                        정리해 방문자에게 전달하고 싶은 사용자에게 적합합니다. <br />
                        특히 멀티링크 기능은 SNS 프로필이나 마케팅 페이지 등 에서 활용할 수 있습니다.
                    </p>
                )
            },
            {
                q: "Vooda는 무료로 이용할 수 있나요?", a: (
                    <p>
                        네, vooda는 가입만 해도 대부분의 기본 기능을 무료로 사용할 수 있습니다. <br />
                        다만 조금 더 전문적인 분석이나 기능이 필요하다면, 맴버십에 따라 확장이 가능합니다.
                    </p>
                )
            },
            {
                q: "링크 페이지는 어디에 활용할 수 있나요?", a: (
                    <p>
                        SNS 프로필 링크, 콘텐츠 모음 페이지, 상품 구매 링크 페이지, 이벤트 안내 페이지 등 다양한 용도로
                        활용 가능합니다.
                    </p>
                )
            },
            {
                q: "페이지 방문자 통계를 확인할 수 있나요?", a: (
                    <p>
                        네, vooda의 맴버십 중, 프로(멀티링크)와 비즈니스(ALL-IN-ONE)을 구독하시면 
                        페이지 방문 수, 링크 클릭 수 등 기본적인 방문 데이터를 확인 할 수 있어
                        콘텐츠 성과를 분석하고 페이지 운영에 활용할 수 있습니다.
                    </p>
                )
            },
        ],
        []
    );

    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section className="w-full bg-white">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 sm:py-16">
                <h2 className="text-2xl sm:text-3xl font-medium tracking-tight text-slate-900">FAQ</h2>
                <div className="mt-6 sm:mt-8 h-px w-full bg-slate-200" />

                <ul className="w-full">
                    {faqs.map((item, idx) => {
                        const isOpen = openIndex === idx;
                        return (
                            <li key={idx} className="border-b border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                                    className="flex w-full items-center justify-between gap-3 sm:gap-6 py-4 sm:py-6 text-left cursor-pointer"
                                >
                                    <span className="text-base sm:text-lg font-semibold text-slate-900">{item.q}</span>

                                    {/* chevron */}
                                    <svg
                                        viewBox="0 0 24 24"
                                        className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${isOpen ? "rotate-180" : ""}`}
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M6 9l6 6 6-6" />
                                    </svg>
                                </button>

                                <div
                                    className={`grid transition-[grid-template-rows] duration-200 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                                        }`}
                                >
                                    <div className="overflow-hidden">
                                        <div className="pb-4 sm:pb-6 pt-0 text-sm sm:text-base leading-6 text-slate-500">{item.a}</div>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
