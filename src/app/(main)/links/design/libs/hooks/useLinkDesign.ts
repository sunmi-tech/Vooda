import { useState, useEffect } from "react";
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
  const [isLoading, setIsLoading] = useState(false);

  // linkId가 변경되거나 초기 로드 시 저장된 데이터 불러오기
  useEffect(() => {
    const loadLinkData = async () => {
      // linkId가 없거나 "-"인 경우는 새로 만드는 경우이므로 데이터 불러오기 스킵
      if (!linkId || linkId === "-") {
        return;
      }

      setIsLoading(true);
      try {
        // TODO: 실제 API 엔드포인트로 변경
        // const response = await fetch(`/api/links/${linkId}`);
        // const data = await response.json();
        // 
        // if (response.ok && data) {
        //   setProfile(data.profile || { name: "", bio: "", imageUrl: null });
        //   setSelectedBlocks(data.blocks || []);
        //   setBlockConfigs(data.blockConfigs || {});
        // }
        
        // 임시: 로컬 스토리지에서 불러오기 (개발용)
        const savedData = localStorage.getItem(`link_${linkId}`);
        if (savedData) {
          const parsed = JSON.parse(savedData);
          setProfile(parsed.profile || { name: "", bio: "", imageUrl: null });
          setSelectedBlocks(parsed.blocks || []);
          setBlockConfigs(parsed.blockConfigs || {});
        }
      } catch (error) {
        console.error("링크 데이터 불러오기 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLinkData();
  }, [linkId]);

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

  const handleSave = async () => {
    try {
      setIsLoading(true);
      
      // TODO: 실제 API 엔드포인트로 변경
      // const response = await fetch(`/api/links/${linkId}`, {
      //   method: "PUT", // 또는 POST
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify({
      //     linkId,
      //     profile,
      //     blocks: selectedBlocks,
      //     blockConfigs,
      //   }),
      // });
      // 
      // if (!response.ok) {
      //   throw new Error("저장 실패");
      // }

      // 임시: 로컬 스토리지에 저장 (개발용)
      localStorage.setItem(
        `link_${linkId}`,
        JSON.stringify({
          linkId,
          profile,
          blocks: selectedBlocks,
          blockConfigs,
        })
      );

      alert("저장되었습니다.");
      
      // 저장 후에도 현재 페이지에 머물기 (편집 페이지 유지)
      // router.push(`/links/${linkId}`); // 이 줄은 제거하거나 주석 처리
    } catch (error) {
      console.error("저장 실패:", error);
      alert("저장 중 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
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
    isLoading,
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
