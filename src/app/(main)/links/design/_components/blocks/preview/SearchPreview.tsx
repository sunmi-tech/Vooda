"use client";

import { useState, FormEvent } from "react";
import { Search } from "lucide-react";

export default function SearchPreview() {
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // 페이지 내 모든 검색 가능한 요소 찾기
    const searchableElements = document.querySelectorAll<HTMLElement>(
      '[data-searchable="true"]'
    );

    // 검색어와 일치하는 요소 찾기
    let foundElement: HTMLElement | null = null;
    const query = searchQuery.toLowerCase().trim();

    searchableElements.forEach((element) => {
      const text = element.textContent?.toLowerCase() || "";
      if (text.includes(query)) {
        if (!foundElement) {
          foundElement = element;
        }
      }
    });

    // 찾은 요소로 스크롤
    if (foundElement instanceof HTMLElement) {
      foundElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      // 하이라이트 효과 (선택사항)
      foundElement.classList.add("ring-2", "ring-blue-400", "ring-offset-2");
      setTimeout(() => {
        if (foundElement instanceof HTMLElement) {
          foundElement.classList.remove("ring-2", "ring-blue-400", "ring-offset-2");
        }
      }, 2000);
    }
  };

  return (
    <div className="px-4 py-2">
      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="검색어를 입력하세요"
          className="w-full h-12 rounded-lg border border-slate-200 bg-white px-4 pl-11 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
      </form>
    </div>
  );
}
