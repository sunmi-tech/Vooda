import { X, Save, Trash2, RotateCcw } from "lucide-react";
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
  linkId?: string;
  onReset: () => void;
  onSave: () => void;
  onDelete: () => void;
  isModalOpen?: boolean;
  onCloseModal?: () => void;
};

export default function DesignPreviewPanel({
  blocks,
  profile,
  blockConfigs,
  linkId,
  onReset,
  onSave,
  onDelete,
  isModalOpen = false,
  onCloseModal,
}: DesignPreviewPanelProps) {
  const content = (
    <div className="relative w-full h-full overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      {/* 저장 버튼 */}
      <SaveButton onClick={onSave} />
      {/* 전체 초기화 버튼 */}
      <ResetButton onClick={onReset} />
      {/* 링크 삭제 버튼 */}
      <DeleteButton onClick={onDelete} />

      {/* 모바일 프리뷰 */}
      <div className="flex items-center justify-center w-full min-h-[calc(100%-200px)] py-4">
        <MobilePreview
          blocks={blocks}
          profile={profile}
          blockConfigs={blockConfigs}
          linkId={linkId}
        />
      </div>
    </div>
  );

  // 모바일 모달 모드
  if (isModalOpen && onCloseModal) {
    return (
      <div className="fixed inset-0 z-50 md:hidden">
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/50"
          onClick={onCloseModal}
        />
        {/* Modal */}
        <div className="absolute inset-0 bg-slate-50 overflow-y-auto">
          {/* 헤더 */}
          <div className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200">
            <h2 className="text-lg font-semibold text-slate-900">미리보기</h2>
            <div className="flex items-center gap-2">
              {/* 저장 버튼 */}
              <button
                onClick={onSave}
                aria-label="저장"
                className="rounded-lg p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
              >
                <Save className="h-5 w-5" />
              </button>
              {/* 전체 초기화 버튼 */}
              <button
                onClick={onReset}
                aria-label="전체 초기화"
                className="rounded-lg p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
              {/* 링크 삭제 버튼 */}
              <button
                onClick={onDelete}
                aria-label="링크 삭제"
                className="rounded-lg p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <Trash2 className="h-5 w-5" />
              </button>
              {/* 닫기 버튼 */}
              <button
                onClick={onCloseModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 transition-colors"
                aria-label="닫기"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
          {/* 콘텐츠 */}
          <div className="relative min-h-full">
            {/* 모바일 프리뷰 */}
            <div className="flex items-center justify-center w-full h-full">
              <MobilePreview
                blocks={blocks}
                profile={profile}
                blockConfigs={blockConfigs}
                linkId={linkId}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 데스크톱 일반 모드
  return (
    <div className="hidden md:block absolute right-0 top-0 w-1/2 h-full bg-slate-50">
      {content}
    </div>
  );
}
