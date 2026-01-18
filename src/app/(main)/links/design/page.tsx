"use client";
import VerticalDivider from "@/app/_components/ui/VerticalDivider";
import BlockSelectModal from "./_component/BlockSelectModal";
import Domain from "./_component/Domain";
import Profile from "./_component/Profile";
import { useState } from "react";

export default function LinkDesignPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="relative w-full min-h-screen bg-white">
        <VerticalDivider />
        {/* 왼쪽 영역 */}
        <div className="absolute left-0 top-0 w-1/2 min-h-full flex flex-col items-center justify-start px-20 pt-24 gap-4 pb-24">
          <div className="relative w-full flex-1 flex flex-col items-center justify-start gap-4">
            {/* 새창으로 보기 및 도메인 공유 */}
            <Domain />
            {/* Profile */}
            <Profile value={{ name: "" }} />
          </div>

          {/* 플로팅 액션 버튼 - 블록 추가 (왼쪽 영역 내 오른쪽 하단) */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="absolute bottom-24 right-6 h-14 w-14 rounded-full bg-slate-900 text-white shadow-lg hover:bg-slate-800 transition-colors flex items-center justify-center text-2xl font-light z-50"
          >
            +
          </button>
        </div>

        {/* 오른쪽 */}
        <div className="absolute right-0 top-0 w-1/2 min-h-full flex items-center justify-center">
          오른쪽 영역
        </div>
      </div>

      {/* 블록 선택 모달 */}
      <BlockSelectModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
