"use client";
import VerticalDivider from "@/app/_components/ui/VerticalDivider";
import BlockSelectModal, { BlockType } from "@/app/(main)/links/design/_components/blocks/BlockSelectModal";
import Domain from "@/app/(main)/links/design/_components/blocks/domain/Domain";
import Profile from "@/app/(main)/links/design/_components/blocks/profile/Profile";
import MobilePreview from "@/app/(main)/links/design/_components/blocks/preview/MobilePreview";
import BlockItem from "@/app/(main)/links/design/_components/blocks/BlockItem";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { ProfileValue } from "@/app/(main)/links/design/types/profile";
import { BlockConfig } from "@/app/(main)/links/design/types/block";
import { getDefaultBlockConfig } from "@/app/(main)/links/design/libs/constants/block";
import { reorderBlockConfigs } from "@/app/(main)/links/design/libs/utils/blockConfig";

export default function LinkDesignPageClient() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBlocks, setSelectedBlocks] = useState<BlockType[]>([]);
  const [blockConfigs, setBlockConfigs] = useState<Record<number, BlockConfig>>({});
  const [profile, setProfile] = useState<ProfileValue>({
    name: "",
    bio: "",
    imageUrl: null,
  });
  const linkId = "1234567890";

  const handleDeleteBlock = (index: number) => {
    setSelectedBlocks((prev) => prev.filter((_, i) => i !== index));
    setBlockConfigs((prev) => reorderBlockConfigs(prev, index));
  };

  const handleResetAll = () => {
    setSelectedBlocks([]);
    setBlockConfigs({});
  };

  const handleSelectBlock = (blockId: BlockType) => {
    const newIndex = selectedBlocks.length;
    setSelectedBlocks((prev) => [...prev, blockId]);
    // 기본 설정이 있으면 추가
    const defaultConfig = getDefaultBlockConfig(blockId);
    if (defaultConfig) {
      setBlockConfigs((prev) => ({
        ...prev,
        [newIndex]: defaultConfig,
      }));
    }
  };

  return (
    <>
      <div className="relative w-full min-h-screen bg-white">
        <VerticalDivider />
        {/* 왼쪽 영역 */}
        <div className="absolute left-0 top-0 w-1/2 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <div className="relative flex flex-col items-center justify-start px-20 pt-24 gap-4 pb-32">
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
                onDelete={() => handleDeleteBlock(index)}
              />
            ))}

            {/* 플로팅 액션 버튼 - 블록 추가 (왼쪽 영역 내 오른쪽 하단) */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="sticky bottom-6 self-end mr-6 h-14 w-14 rounded-full bg-slate-900 text-white shadow-lg hover:bg-slate-800 transition-colors flex items-center justify-center text-2xl font-light z-50"
            >
              +
            </button>
          </div>
        </div>

        {/* 오른쪽 - 모바일 미리보기 */}
        <div className="absolute right-0 top-0 w-1/2 min-h-full bg-slate-50">
          {/* 전체 초기화 버튼 */}
          <div className="absolute top-6 right-6 z-10">
            <button
              onClick={handleResetAll}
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
        onSelectBlock={handleSelectBlock}
      />
    </>
  );
}
