import { useState } from "react";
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
    <div className="absolute left-0 top-0 w-1/2 h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      <div className="relative flex flex-col items-center justify-start px-20 pt-24 gap-4 pb-32">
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
          />
        ))}

        {/* 플로팅 액션 버튼 - 블록 추가 */}
        <AddBlockButton onClick={onAddBlock} />
      </div>
    </div>
  );
}
