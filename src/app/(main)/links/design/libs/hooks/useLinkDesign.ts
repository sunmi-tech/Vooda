import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { BlockType } from "../../_components/blocks/BlockSelectModal";
import { ProfileValue } from "../../types/profile";
import { BlockConfig } from "../../types/block";
import { getDefaultBlockConfig } from "../constants/block";
import { reorderBlockConfigs } from "../utils/blockConfig";

export function useLinkDesign(initialLinkId: string) {
  const router = useRouter();
  const [linkId, setLinkId] = useState(initialLinkId);
  const [pageId, setPageId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [selectedBlocks, setSelectedBlocks] = useState<BlockType[]>([]);
  const [blockConfigs, setBlockConfigs] = useState<Record<number, BlockConfig>>({});
  const selectedBlocksRef = useRef<BlockType[]>([]);
  const blockConfigsRef = useRef<Record<number, BlockConfig>>({});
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
          // 인증 오류인 경우 무조건 로그인 페이지로 리다이렉트
          if (response.status === 401) {
            if (typeof window !== "undefined") {
              window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
            }
            return;
          }
          throw new Error("데이터 불러오기 실패");
        }

        const data = await response.json();

        // page가 없으면 새로 만드는 경우
        if (!data.page) {
          return;
        }

        // pageId 저장
        if (data.page.id) {
          setPageId(data.page.id);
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
            profileType: (data.profile.profile_type as "default" | "image") || "default",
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
          selectedBlocksRef.current = blocksArray;
          blockConfigsRef.current = configs;
        }
      } catch (error) {
        console.error("링크 데이터 불러오기 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadLinkData();
  }, []); // 초기 로드 시 한 번만 실행

  // selectedBlocks와 blockConfigs 변경 시 ref 동기화
  useEffect(() => {
    selectedBlocksRef.current = selectedBlocks;
  }, [selectedBlocks]);

  useEffect(() => {
    blockConfigsRef.current = blockConfigs;
  }, [blockConfigs]);

  // 드래그 앤 드롭으로 순서 변경 시 blockConfigs 재정렬
  const [pendingReorder, setPendingReorder] = useState<{ fromIndex: number; toIndex: number } | null>(null);

  useEffect(() => {
    if (pendingReorder) {
      const { fromIndex, toIndex } = pendingReorder;
      setBlockConfigs((prevConfigs) => {
        const newConfigs: Record<number, BlockConfig> = {};

        // 현재 selectedBlocks의 순서대로 config 배열 생성
        const configArray = selectedBlocks.map((_, idx) => prevConfigs[idx] || {});

        // configs도 같은 순서로 재정렬
        const [movedConfig] = configArray.splice(fromIndex, 1);
        configArray.splice(toIndex, 0, movedConfig);

        // 새로운 인덱스로 재할당
        configArray.forEach((config, idx) => {
          newConfigs[idx] = config;
        });

        return newConfigs;
      });
      setPendingReorder(null);
    }
  }, [selectedBlocks, pendingReorder]);

  const handleDeleteBlock = (index: number) => {
    setSelectedBlocks((prev) => {
      const newBlocks = prev.filter((_, i) => i !== index);
      selectedBlocksRef.current = newBlocks;
      return newBlocks;
    });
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
    setSelectedBlocks((prev) => {
      const newBlocks = [...prev, blockId];
      selectedBlocksRef.current = newBlocks;
      return newBlocks;
    });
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
    setBlockConfigs((prev) => {
      const newConfigs = { ...prev, [index]: config };
      blockConfigsRef.current = newConfigs;
      return newConfigs;
    });
  };

  const handleReorderBlocks = useCallback((fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;

    // selectedBlocks 먼저 업데이트
    setSelectedBlocks((prevBlocks) => {
      const newBlocks = [...prevBlocks];
      const [movedBlock] = newBlocks.splice(fromIndex, 1);
      newBlocks.splice(toIndex, 0, movedBlock);
      return newBlocks;
    });

    // blockConfigs는 useEffect에서 재정렬
    setPendingReorder({ fromIndex, toIndex });
  }, []);

  const openBlockModal = () => setIsModalOpen(true);
  const closeBlockModal = () => setIsModalOpen(false);
  const openPreviewModal = () => setIsPreviewModalOpen(true);
  const closePreviewModal = () => setIsPreviewModalOpen(false);

  const handleSave = async () => {
    try {
      setIsLoading(true);

      // pageId가 없으면 먼저 가져오기
      let currentPageId = pageId;
      if (!currentPageId) {
        const meResponse = await fetch("/api/page/me", {
          credentials: "include",
        });
        if (!meResponse.ok) {
          throw new Error("페이지 정보를 가져올 수 없습니다.");
        }
        const meData = await meResponse.json();
        if (!meData.page?.id) {
          throw new Error("페이지가 생성되지 않았습니다. 먼저 URL을 설정해주세요.");
        }
        currentPageId = meData.page.id;
        setPageId(currentPageId);
      }

      // profile 변환
      const profileData = {
        page_name: profile.name || "",
        bio: profile.bio || null,
        profile_image_url: profile.imageUrl || null,
        profile_type: profile.profileType || "default",
      };

      // social 변환 (snsUrls -> social 배열)
      const socialArray: Array<{
        type: string;
        value: string;
        label: string | null;
        sort_order: number;
        is_active: boolean;
      }> = [];

      if (profile.snsUrls) {
        // 프론트엔드 key -> DB type 매핑
        const typeMap: Record<string, string> = {
          blog: "blog",
          facebook: "facebook",
          insta: "instagram",
          ticktock: "tiktok",
          x: "x",
          yotube: "youtube",
          phone: "phone",
          email: "email",
          homepage: "website",
        };

        Object.entries(profile.snsUrls).forEach(([key, url], index) => {
          if (url && typeMap[key]) {
            socialArray.push({
              type: typeMap[key],
              value: url,
              label: null,
              sort_order: index,
              is_active: true,
            });
          }
        });
      }

      // blocks 변환 (모든 블록 타입)
      const blocksArray: Array<{
        type: string;
        data: BlockConfig;
        sort_order: number;
        is_active: boolean;
        // text 블록의 경우 호환성을 위해 title, content도 포함
        title?: string;
        content?: string;
      }> = [];

      selectedBlocks.forEach((blockType, index) => {
        const config = blockConfigs[index] || {};
        // visible이 false가 아니면 true (기본값: true)
        const isActive = config.visible !== false;

        // schedule 값이 있으면 publish_start_at과 publish_end_at 계산
        let publishStartAt: string | undefined;
        let publishEndAt: string | undefined;

        if (config.schedule) {
          const { showDate, showHour, showMin, hideDate, hideHour, hideMin } = config.schedule;

          // publish_start_at 계산 (showDate, showHour, showMin 조합) - KST 오프셋 포함
          if (showDate && showHour && showMin) {
            publishStartAt = `${showDate}T${showHour}:${showMin}:00+09:00`;
          }

          // publish_end_at 계산 (hideDate, hideHour, hideMin 조합) - KST 오프셋 포함
          if (hideDate && hideHour && hideMin) {
            publishEndAt = `${hideDate}T${hideHour}:${hideMin}:00+09:00`;
          }
        }

        // text 블록은 기존 API 형식 유지 (title, content)
        if (blockType === "text") {
          blocksArray.push({
            type: "text",
            title: config.heading || "",
            content: config.content || "",
            data: config,
            sort_order: index,
            is_active: isActive,
            ...(publishStartAt && { publish_start_at: publishStartAt }),
            ...(publishEndAt && { publish_end_at: publishEndAt }),
          });
        } else {
          // 다른 블록 타입은 data (JSONB)로 저장
          blocksArray.push({
            type: blockType,
            data: config,
            sort_order: index,
            is_active: isActive,
            ...(publishStartAt && { publish_start_at: publishStartAt }),
            ...(publishEndAt && { publish_end_at: publishEndAt }),
          });
        }
      });

      // API 호출
      const response = await fetch("/api/page/content", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          pageId: currentPageId,
          profile: profileData,
          social: socialArray,
          blocks: blocksArray,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || "저장 실패";

        if (response.status === 400 && errorMessage === "PAGE_NAME_REQUIRED") {
          throw new Error("페이지명을 입력해주세요.");
        } else if (response.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
          }
          return;
        } else if (response.status === 403 && (errorData.code === "PLAN_REQUIRED" || errorData.error === "PLAN_REQUIRED")) {
          throw new Error(errorData.message ?? "링크 예약 기능은 Business 또는 Pro Links 구독 회원만 사용할 수 있습니다.");
        } else if (response.status === 403) {
          throw new Error("권한이 없습니다.");
        } else {
          throw new Error(errorMessage);
        }
      }

      alert("저장되었습니다.");
    } catch (error) {
      console.error("저장 실패:", error);
      const errorMessage = error instanceof Error ? error.message : "저장 중 오류가 발생했습니다.";
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkIdChange = (newLinkId: string) => {
    setLinkId(newLinkId);
  };

  const handleDelete = async () => {
    if (!confirm("정말로 이 링크를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch("/api/page/me", {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || "삭제 실패";

        if (response.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
          }
          return;
        } else if (response.status === 404) {
          throw new Error("삭제할 링크를 찾을 수 없습니다.");
        } else {
          throw new Error(errorMessage);
        }
      }

      // 삭제 성공 후 초기화 및 리다이렉트
      setSelectedBlocks([]);
      setBlockConfigs({});
      setProfile({
        name: "",
        bio: "",
        imageUrl: null,
      });
      setPageId(null);
      setLinkId("");

      alert("링크가 삭제되었습니다.");
      router.push("/links/design");
    } catch (error) {
      console.error("삭제 실패:", error);
      const errorMessage = error instanceof Error ? error.message : "삭제 중 오류가 발생했습니다.";
      alert(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    linkId,
    setLinkId: handleLinkIdChange,
    profile,
    setProfile,
    selectedBlocks,
    blockConfigs,
    isModalOpen,
    isPreviewModalOpen,
    isLoading,
    handleDeleteBlock,
    handleResetAll,
    handleSelectBlock,
    handleBlockConfigChange,
    handleReorderBlocks,
    handleSave,
    handleDelete,
    openBlockModal,
    closeBlockModal,
    openPreviewModal,
    closePreviewModal,
  };
}
