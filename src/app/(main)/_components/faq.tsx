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
                        Vooda는 영상과 채널 데이터를 기반으로 트렌드와 성과를 분석하고, <br />
                        이를 연결과 관리로 확장하는 서비스입니다. <br />
                        조회 흐름을 파악하는 것부터 링크 정리까지, 콘텐츠 운영에 필요한 과정을 단순화합니다.
                    </p>
                ),
            },
            {
                q: "분석 기능과 멀티링크는 함께 사용해야 하나요?", a: (
                    <p>
                        아닙니다. <br />
                        필요한 기능만 선택해 사용할 수 있으며, 상황에 따라 단계적으로 확장할 수 있습니다.
                    </p>
                )
            },
            {
                q: "초보자도 사용할 수 있나요?", a: (
                    <p>
                        별도의 복잡한 설정 없이 바로 사용할 수 있도록 설계되어 있습니다.<br />
                        영상 및 채널 조회 기능에 필요한 API 키 발급 과정도 서비스 내 안내에 따라 쉽게 진행할 수 있어, <br />
                        처음 이용하시는 경우에도 부담 없이 시작할 수 있습니다.
                    </p>
                )
            },
            {
                q: "하나의 계정으로 여러 링크 페이지를 만들 수 있나요?", a: (
                    <p>
                        아니요, 현재 하나의 계정으로는 하나의 링크 페이지를 만들 수 있습니다.<br />
                        하지만, 여러 계정을 생성하여 여러 링크 페이지를 만들 수 있도록 추후 기능 확장이 예정되어 있습니다.
                    </p>
                )
            },
            {
                q: "유료 플랜은 언제든지 변경할 수 있나요?", a: (
                    <p>
                        네, 유료 플랜은 언제든지 변경할 수 있습니다.<br />
                        플랜을 상위로 변경하는 경우에는 즉시 적용되며, 변경 시점부터 새 플랜의 기능을 바로 이용할 수 있습니다.<br />
                        하위 플랜으로 변경하는 경우에는 현재 이용 중인 결제 기간이 종료된 후 변경된 플랜이 적용됩니다.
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
