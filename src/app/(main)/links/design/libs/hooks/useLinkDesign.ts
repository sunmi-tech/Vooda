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

  // 초기 로드 시 저장된 데이터 불러오기
  useEffect(() => {
    const loadLinkData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/page/me", {
          credentials: "include",
        });

        if (!response.ok) {
          // 인증 오류 등은 무시 (새로 만드는 경우)
          if (response.status === 401) {
            return;
          }
          throw new Error("데이터 불러오기 실패");
        }

        const data = await response.json();

        // page가 없으면 새로 만드는 경우
        if (!data.page) {
          return;
        }

        // linkId 설정
        if (data.page.handle) {
          setLinkId(data.page.handle);
        }

        // profile 변환
        if (data.profile) {
          const profileValue: ProfileValue = {
            name: data.profile.page_name || "",
            bio: data.profile.bio || "",
            imageUrl: data.profile.profile_image_url || null,
          };

          // social을 snsUrls로 변환
          if (data.social && Array.isArray(data.social)) {
            const snsUrls: ProfileValue["snsUrls"] = {};
            data.social.forEach((item: any) => {
              if (item.type && item.value && item.is_active) {
                // DB의 type을 ProfileValue의 snsUrls 키로 매핑
                const typeMap: Record<string, keyof NonNullable<ProfileValue["snsUrls"]>> = {
                  blog: "blog",
                  facebook: "facebook",
                  instagram: "insta",
                  tiktok: "ticktock",
                  x: "x",
                  youtube: "yotube",
                  phone: "phone",
                  email: "email",
                  website: "homepage",
                };
                const mappedType = typeMap[item.type];
                if (mappedType) {
                  snsUrls[mappedType] = item.value;
                }
              }
            });
            if (Object.keys(snsUrls).length > 0) {
              profileValue.snsUrls = snsUrls;
            }
          }

          setProfile(profileValue);
        }

        // blocks 변환
        if (data.blocks && Array.isArray(data.blocks)) {
          const activeBlocks = data.blocks.filter((b: any) => b.is_active);
          const blocksArray: BlockType[] = [];
          const configs: Record<number, BlockConfig> = {};

          activeBlocks.forEach((block: any, index: number) => {
            blocksArray.push(block.type as BlockType);
            // data는 JSONB이므로 BlockConfig로 파싱
            if (block.data) {
              try {
                const config = typeof block.data === "string" ? JSON.parse(block.data) : block.data;
                configs[index] = config as BlockConfig;
              } catch {
                // 파싱 실패 시 빈 객체
                configs[index] = {};
              }
            }
          });

          setSelectedBlocks(blocksArray);
          setBlockConfigs(configs);
        }
      } catch (error) {
        console.error("링크 데이터 불러오기 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLinkData();
  }, []); // 초기 로드 시 한 번만 실행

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
