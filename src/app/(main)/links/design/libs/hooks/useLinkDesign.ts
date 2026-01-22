import { useState } from "react";
import { useRouter } from "next/navigation";
import { BlockType } from "../../_components/blocks/BlockSelectModal";
import { ProfileValue } from "../../types/profile";
import { BlockConfig } from "../../types/block";
import { getDefaultBlockConfig } from "../constants/block";
import { reorderBlockConfigs } from "../utils/blockConfig";

export function useLinkDesign(initialLinkId: string) {
  const router = useRouter();
  const [linkId, setLinkId] = useState(initialLinkId);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedBlocks, setSelectedBlocks] = useState<BlockType[]>([]);
  const [blockConfigs, setBlockConfigs] = useState<Record<number, BlockConfig>>({});
  const [profile, setProfile] = useState<ProfileValue>({
    name: "",
    bio: "",
    imageUrl: null,
  });

  const handleDeleteBlock = (index: number) => {
    setSelectedBlocks((prev) => prev.filter((_, i) => i !== index));
    setBlockConfigs((prev) => reorderBlockConfigs(prev, index));
  };

  const handleResetAll = () => {
    setSelectedBlocks([]);
    setBlockConfigs({});
    setProfile({
      name: "",
      bio: "",
      imageUrl: null,
    });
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

  const handleBlockConfigChange = (index: number, config: BlockConfig) => {
    setBlockConfigs((prev) => ({ ...prev, [index]: config }));
  };

  const handleReorderBlocks = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;

    setSelectedBlocks((prev) => {
      const newBlocks = [...prev];
      const [moved] = newBlocks.splice(fromIndex, 1);
      newBlocks.splice(toIndex, 0, moved);
      return newBlocks;
    });

    setBlockConfigs((prev) => {
      const newConfigs: Record<number, BlockConfig> = {};
      const configArray = Object.keys(prev)
        .map(Number)
        .sort((a, b) => a - b)
        .map((idx) => prev[idx]);

      // 순서 변경
      const [movedConfig] = configArray.splice(fromIndex, 1);
      configArray.splice(toIndex, 0, movedConfig);

      // 새로운 인덱스로 재할당
      configArray.forEach((config, idx) => {
        if (config) {
          newConfigs[idx] = config;
        }
      });

      return newConfigs;
    });
  };

  const openBlockModal = () => setIsModalOpen(true);
  const closeBlockModal = () => setIsModalOpen(false);

  const handleSave = () => {
    // TODO: 실제 저장 로직 구현 (API 호출 등)
    console.log("저장:", {
      linkId,
      profile,
      blocks: selectedBlocks,
      blockConfigs,
    });
    alert("저장되었습니다.");
    router.push(`/links/${linkId}`);
  };

  const handleLinkIdChange = (newLinkId: string) => {
    setLinkId(newLinkId);
  };

  return {
    linkId,
    setLinkId: handleLinkIdChange,
    profile,
    setProfile,
    selectedBlocks,
    blockConfigs,
    isModalOpen,
    handleDeleteBlock,
    handleResetAll,
    handleSelectBlock,
    handleBlockConfigChange,
    handleReorderBlocks,
    handleSave,
    openBlockModal,
    closeBlockModal,
  };
}
