"use client";

import { Instagram } from "lucide-react";

export default function InstagramConnectRequired() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <p className="text-slate-900 text-lg font-semibold mb-2">
          인스타그램 연동이 필요합니다
        </p>
        <p className="text-sm text-slate-500 mb-6">
          인스타그램을 연동하여 링크를 관리하세요
        </p>
        <button
          className="
            flex items-center gap-2 mx-auto
            rounded-lg px-6 py-3 text-sm font-medium text-white
            bg-gradient-to-r
            from-[#833AB4] via-[#E1306C] to-[#F77737]
            hover:opacity-90 transition cursor-pointer
          "
        >
          <Instagram className="h-4 w-4" />
          <span>인스타그램 연동하기</span>
        </button>
      </div>
    </div>
  );
}
