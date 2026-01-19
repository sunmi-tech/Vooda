"use client";
import VerticalDivider from "@/app/_components/ui/VerticalDivider";
import BlockSelectModal, { BlockType } from "./_component/BlockSelectModal";
import Domain from "./_component/Domain";
import Profile from "./_component/Profile";
import MobilePreview from "./_component/MobilePreview";
import BlockItem from "./_component/BlockItem";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { BlockColor } from "./_component/BlockSelectModal";

type ProfileValue = {
  name: string;
  bio?: string;
  imageUrl?: string | null;
  email?: string;
  snsUrls?: Partial<Record<"blog" | "facebook" | "insta" | "ticktock" | "x" | "yotube" | "phone" | "email" | "homepage", string>>;
};

type BlockConfig = {
  color?: BlockColor;
  text?: string;
  icon?: string;
};

export default function LinkDesignPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBlocks, setSelectedBlocks] = useState<BlockType[]>([]);
  const [blockConfigs, setBlockConfigs] = useState<Record<number, BlockConfig>>({});
  const [profile, setProfile] = useState<ProfileValue>({
    name: "",
    bio: "",
    imageUrl: null,
  });
  const linkId = "1234567890";
  return (
    <>
      <div className="relative w-full min-h-screen bg-white">
        <VerticalDivider />
        {/* 왼쪽 영역 */}
        <div className="absolute left-0 top-0 w-1/2 min-h-full flex flex-col items-center justify-start px-20 pt-24 gap-4 pb-24">
          <div className="relative w-full flex-1 flex flex-col items-center justify-start gap-4">
            {/* 새창으로 보기 및 도메인 공유 */}
            <Domain linkId={linkId} />
            {/* Profile */}
            <Profile value={profile} onSave={(next) => setProfile(next)} />
            {/* 블록 리스트 */}
            {selectedBlocks.map((blockId, index) => (
              <BlockItem
                key={`${blockId}-${index}`}
                blockId={blockId}
                index={index}
                config={blockConfigs[index]}
                onConfigChange={(config) => {
                  setBlockConfigs((prev) => ({ ...prev, [index]: config }));
                }}
                onDelete={() => {
                  setSelectedBlocks((prev) =>
                    prev.filter((_, i) => i !== index)
                  );
                  setBlockConfigs((prev) => {
                    const newConfigs = { ...prev };
                    delete newConfigs[index];
                    // 인덱스 재정렬
                    const reordered: Record<number, BlockConfig> = {};
                    Object.keys(newConfigs).forEach((key) => {
                      const oldIndex = Number(key);
                      if (oldIndex > index) {
                        reordered[oldIndex - 1] = newConfigs[oldIndex];
                      } else if (oldIndex < index) {
                        reordered[oldIndex] = newConfigs[oldIndex];
                      }
                    });
                    return reordered;
                  });
                }}
              />
            ))}
          </div>

          {/* 플로팅 액션 버튼 - 블록 추가 (왼쪽 영역 내 오른쪽 하단) */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="absolute bottom-24 right-6 h-14 w-14 rounded-full bg-slate-900 text-white shadow-lg hover:bg-slate-800 transition-colors flex items-center justify-center text-2xl font-light z-50"
          >
            +
          </button>
        </div>

        {/* 오른쪽 - 모바일 미리보기 */}
        <div className="absolute right-0 top-0 w-1/2 min-h-full bg-slate-50">
          {/* 전체 초기화 버튼 */}
          <div className="absolute top-6 right-6 z-10">
            <button
              onClick={() => setSelectedBlocks([])}
              aria-label="전체 초기화"
              className="
                p-2 rounded-lg border border-slate-200 shadow-sm
                text-slate-500 transition-colors
                hover:text-red-600 hover:bg-red-50 hover:border-red-200
              "
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </div>
          {/* 모바일 프리뷰 */}
          <div className="flex items-center justify-center w-full h-full">
            <MobilePreview
              blocks={selectedBlocks}
              profile={profile}
              blockConfigs={blockConfigs}
            />
          </div>
        </div>
      </div>

      {/* 블록 선택 모달 */}
      <BlockSelectModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelectBlock={(blockId) => {
          const newIndex = selectedBlocks.length;
          setSelectedBlocks((prev) => [...prev, blockId]);
          // 띠배너의 경우 기본 설정 추가
          if (blockId === "ribbon-banner") {
            setBlockConfigs((prev) => ({
              ...prev,
              [newIndex]: { color: "blue", text: "", icon: "Megaphone" },
            }));
          }
          // 선·여백의 경우 기본 설정 추가
          if (blockId === "divider") {
            setBlockConfigs((prev) => ({
              ...prev,
              [newIndex]: {
                lineStyle: "solid",
                lineColor: "#e2e8f0",
                lineWidth: 1,
                spacing: 16,
              },
            }));
          }
        }}
      />
    </>
  );
}
