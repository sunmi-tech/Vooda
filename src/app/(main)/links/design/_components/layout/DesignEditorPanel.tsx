import { useState } from "react";
import { Smartphone, Save } from "lucide-react";
import Domain from "../blocks/domain/Domain";
import Profile from "../blocks/profile/Profile";
import BlockItem from "../blocks/BlockItem";
import AddBlockButton from "../ui/AddBlockButton";
import { BlockType } from "../blocks/BlockSelectModal";
import { ProfileValue } from "../../types/profile";
import { BlockConfig } from "../../types/block";

type DesignEditorPanelProps = {
  linkId: string;
  profile: ProfileValue;
  blocks: BlockType[];
  blockConfigs: Record<number, BlockConfig>;
  onProfileChange: (profile: ProfileValue) => void;
  onBlockConfigChange: (index: number, config: BlockConfig) => void;
  onDeleteBlock: (index: number) => void;
  onReorderBlocks: (fromIndex: number, toIndex: number) => void;
  onAddBlock: () => void;
  onLinkIdChange: (linkId: string) => void;
  onOpenPreview?: () => void;
  onSave?: () => void;
  /** 블록별 예약 노출(시계 버튼) 사용 가능 여부 */
  canUseScheduleFeature?: boolean;
  /** 예약 기능 잠긴 상태에서 시계 버튼 클릭 시 호출 */
  onScheduleLockedClick?: () => void;
};

export default function DesignEditorPanel({
  linkId,
  profile,
  blocks,
  blockConfigs,
  onProfileChange,
  onBlockConfigChange,
  onDeleteBlock,
  onReorderBlocks,
  onAddBlock,
  onLinkIdChange,
  onOpenPreview,
  onSave,
  canUseScheduleFeature = true,
  onScheduleLockedClick,
}: DesignEditorPanelProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragOver = (index: number) => {
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (toIndex: number) => {
    if (draggedIndex !== null && draggedIndex !== toIndex) {
      onReorderBlocks(draggedIndex, toIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };
  return (
    <div className="absolute left-0 top-0 w-full md:w-1/2 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="relative flex flex-col items-center justify-start px-2 md:px-20 pt-4 md:pt-24 gap-2 md:gap-4 pb-8 md:pb-32">
        {/* 도메인 공유 */}
        <Domain linkId={linkId} onLinkIdChange={onLinkIdChange} />

        {/* 프로필 설정 */}
        <Profile value={profile} onSave={onProfileChange} />

        {/* 블록 리스트 */}
        {blocks.map((blockId, index) => (
          <BlockItem
            key={`${blockId}-${index}`}
            blockId={blockId}
            index={index}
            config={blockConfigs[index]}
            onConfigChange={(config) => onBlockConfigChange(index, config)}
            onDelete={() => onDeleteBlock(index)}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            isDragging={draggedIndex === index}
            isDragOver={dragOverIndex === index}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            canUseScheduleFeature={canUseScheduleFeature}
            onScheduleLockedClick={onScheduleLockedClick}
          />
        ))}

        {/* 플로팅 액션 버튼 - 블록 추가 */}
        <AddBlockButton onClick={onAddBlock} />

        {/* 모바일 저장 버튼 */}
        {onSave && (
          <button
            onClick={onSave}
            className="md:hidden w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium mt-4"
            aria-label="저장"
          >
            <Save className="h-4 w-4" />
            <span className="text-sm">저장</span>
          </button>
        )}

        {/* 모바일 미리보기 버튼 */}
        {onOpenPreview && (
          <button
            onClick={onOpenPreview}
            className="md:hidden w-full flex items-center justify-center gap-2 px-4 py-3 bg-white rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
            aria-label="미리보기"
          >
            <Smartphone className="h-4 w-4 text-slate-700" />
            <span className="text-sm font-medium text-slate-700">미리보기</span>
          </button>
        )}
      </div>
    </div>
  );
}
