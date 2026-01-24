import MobilePreview from "../blocks/MobilePreview";
import ResetButton from "../ui/ResetButton";
import SaveButton from "../ui/SaveButton";
import DeleteButton from "../ui/DeleteButton";
import { BlockType } from "../blocks/BlockSelectModal";
import { ProfileValue } from "../../types/profile";
import { BlockConfig } from "../../types/block";

type DesignPreviewPanelProps = {
  blocks: BlockType[];
  profile: ProfileValue;
  blockConfigs: Record<number, BlockConfig>;
  onReset: () => void;
  onSave: () => void;
  onDelete: () => void;
};

export default function DesignPreviewPanel({
  blocks,
  profile,
  blockConfigs,
  onReset,
  onSave,
  onDelete,
}: DesignPreviewPanelProps) {
  return (
    <div className="absolute right-0 top-0 w-1/2 min-h-full bg-slate-50">
      {/* 저장 버튼 */}
      <SaveButton onClick={onSave} />
      {/* 전체 초기화 버튼 */}
      <ResetButton onClick={onReset} />
      {/* 링크 삭제 버튼 */}
      <DeleteButton onClick={onDelete} />


      {/* 모바일 프리뷰 */}
      <div className="flex items-center justify-center w-full h-full">
        <MobilePreview
          blocks={blocks}
          profile={profile}
          blockConfigs={blockConfigs}
        />
      </div>
    </div>
  );
}
