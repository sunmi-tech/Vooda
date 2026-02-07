"use client";

import { useState } from "react";
import { BlockConfig } from "@/app/(main)/links/design/types/block";

type FaqPreviewProps = {
  config?: BlockConfig;
};

export default function FaqPreview({ config }: FaqPreviewProps) {
  const items = config?.faqItems || [];
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (items.length === 0) {
    return (
      <div className="px-4 py-2">
        <div className="border border-slate-200 rounded-lg p-4">
          <p className="text-sm text-slate-400 text-center">FAQ 항목이 없습니다.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-2" data-searchable="true">
      <div className="w-full bg-white">
        <h2 className="text-xl sm:text-2xl font-medium tracking-tight text-slate-900 px-4 py-3">
          FAQ
        </h2>
        <div className="h-px w-full bg-slate-200" />

        <ul className="w-full">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <li key={idx} className="border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 sm:gap-6 py-4 sm:py-6 text-left cursor-pointer px-4"
                >
                  <span className="text-sm sm:text-base font-semibold text-slate-900">
                    {item.q || "질문을 입력하세요"}
                  </span>

                  {/* chevron */}
                  <svg
                    viewBox="0 0 24 24"
                    className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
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
                  className={`grid transition-[grid-template-rows] duration-200 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pb-4 sm:pb-6 pt-0 text-sm sm:text-base leading-6 text-slate-500 px-4 whitespace-pre-wrap">
                      {item.a || "답변을 입력하세요"}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
