// components/FaqSectionPlain.tsx
"use client";

import React, { useMemo, useState } from "react";

type FaqItem = { q: string; a: React.ReactNode };

export default function FaqSectionPlain() {
    const faqs: FaqItem[] = useMemo(
        () => [
            {
                q: "회사에서 사용 중인 ERP와 다우오피스를 연동할 수 있나요?",
                a: (
                    <>
                        네, 가능합니다. 다양한 ERP 연동을 지원하며, ERP 업체 협조 시 연동 개발 협의가 가능합니다.
                    </>
                ),
            },
            { q: "다우오피스의 보안은 믿을 수 있나요?", a: "접근 통제/암호화/로그 관리 등 보안 정책을 운영합니다." },
            { q: "ADT캡스·세콤 같은 보안시스템과도 연동되나요?", a: "출입/근태 등 연동 가능 여부는 환경에 따라 달라집니다." },
            { q: "다우오피스 기능을 모두 사용해야 하나요?", a: "필요한 기능만 선택해서 단계적으로 도입할 수 있습니다." },
            { q: "기존 그룹웨어 데이터를 이관할 수 있나요?", a: "메일/문서/조직도 등 이관 범위는 사전 점검 후 진행합니다." },
        ],
        []
    );

    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section className="w-full bg-white">
            <div className="mx-auto max-w-6xl px-6 py-16">
                <h2 className="text-3xl font-medium tracking-tight text-slate-900">FAQ</h2>
                <div className="mt-8 h-px w-full bg-slate-200" />

                <ul className="w-full">
                    {faqs.map((item, idx) => {
                        const isOpen = openIndex === idx;
                        return (
                            <li key={idx} className="border-b border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                                    className="flex w-full items-center justify-between gap-6 py-6 text-left cursor-pointer"
                                >
                                    <span className="text-[16px] font-semibold text-slate-900">{item.q}</span>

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
                                        <div className="pb-6 pt-0 text-[16px] leading-6 text-slate-500">{item.a}</div>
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
