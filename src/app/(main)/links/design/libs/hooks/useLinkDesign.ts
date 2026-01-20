import { useState } from "react";
import { BlockType } from "../../_components/blocks/BlockSelectModal";
import { ProfileValue } from "../../types/profile";
import { BlockConfig } from "../../types/block";
import { getDefaultBlockConfig } from "../constants/block";
import { reorderBlockConfigs } from "../utils/blockConfig";

export function useLinkDesign(linkId: string = "1234567890") {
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

  const openBlockModal = () => setIsModalOpen(true);
  const closeBlockModal = () => setIsModalOpen(false);

  return {
    linkId,
    profile,
    setProfile,
    selectedBlocks,
    blockConfigs,
    isModalOpen,
    handleDeleteBlock,
    handleResetAll,
    handleSelectBlock,
    handleBlockConfigChange,
    openBlockModal,
    closeBlockModal,
  };
}
