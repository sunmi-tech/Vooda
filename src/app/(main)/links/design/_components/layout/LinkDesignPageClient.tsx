"use client";

import { useSearchParams } from "next/navigation";
import BlockSelectModal from "../blocks/BlockSelectModal";
import DesignLayout from "./DesignLayout";
import DesignEditorPanel from "./DesignEditorPanel";
import DesignPreviewPanel from "./DesignPreviewPanel";
import { useLinkDesign } from "../../libs/hooks/useLinkDesign";
import { useSubscription } from "@/hooks/useSubscription";
import { useToast } from "@/app/_components/ui/toast";

/** 블록별 예약 노출(시계 버튼) 사용 가능 플랜 */
const SCHEDULE_FEATURE_PLAN_IDS = ["business_all", "pro_links"] as const;

export default function LinkDesignPageClient() {
  const searchParams = useSearchParams();
  const linkId = searchParams.get("id") || "";
  const linkDesign = useLinkDesign(linkId);
  const { toast } = useToast();
  const { data: subscription } = useSubscription();
  const canUseScheduleFeature =
    (subscription?.status === "active" || subscription?.status === "trialing") &&
    subscription?.plan_id != null &&
    SCHEDULE_FEATURE_PLAN_IDS.includes(subscription.plan_id as (typeof SCHEDULE_FEATURE_PLAN_IDS)[number]);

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
        canUseScheduleFeature={canUseScheduleFeature}
        onScheduleLockedClick={() =>
          toast({
            message: "링크 예약 기능은 Business 또는 Pro Links 구독 회원만 사용할 수 있습니다.",
            variant: "error",
          })
        }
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
