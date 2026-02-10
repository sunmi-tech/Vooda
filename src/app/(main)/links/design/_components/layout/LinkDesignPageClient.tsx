"use client";
import { useSearchParams } from "next/navigation";
import BlockSelectModal from "../blocks/BlockSelectModal";
import DesignLayout from "./DesignLayout";
import DesignEditorPanel from "./DesignEditorPanel";
import DesignPreviewPanel from "./DesignPreviewPanel";
import { useLinkDesign } from "../../libs/hooks/useLinkDesign";

export default function LinkDesignPageClient() {
  const searchParams = useSearchParams();
  const linkId = searchParams.get("id") || ""; // 쿼리 파라미터에서 id 가져오기, 없으면 기본값
  const linkDesign = useLinkDesign(linkId);

  return (
    <DesignLayout>
      <DesignEditorPanel
        linkId={linkDesign.linkId}
        profile={linkDesign.profile}
        blocks={linkDesign.selectedBlocks}
        blockConfigs={linkDesign.blockConfigs}
        onProfileChange={linkDesign.setProfile}
        onBlockConfigChange={linkDesign.handleBlockConfigChange}
        onDeleteBlock={linkDesign.handleDeleteBlock}
        onReorderBlocks={linkDesign.handleReorderBlocks}
        onAddBlock={linkDesign.openBlockModal}
        onLinkIdChange={linkDesign.setLinkId}
        onOpenPreview={linkDesign.openPreviewModal}
        onSave={linkDesign.handleSave}
      />

      <DesignPreviewPanel
        blocks={linkDesign.selectedBlocks}
        profile={linkDesign.profile}
        blockConfigs={linkDesign.blockConfigs}
        linkId={linkDesign.linkId}
        onReset={linkDesign.handleResetAll}
        onSave={linkDesign.handleSave}
        onDelete={linkDesign.handleDelete}
        isModalOpen={linkDesign.isPreviewModalOpen}
        onCloseModal={linkDesign.closePreviewModal}
      />

      <BlockSelectModal
        open={linkDesign.isModalOpen}
        onClose={linkDesign.closeBlockModal}
        onSelectBlock={linkDesign.handleSelectBlock}
      />
    </DesignLayout>
  );
}
