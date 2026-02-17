import { BlockType, BlockConfig } from "../../types/block";

/**
 * 블록 타입별 기본 설정을 반환합니다.
 * @param blockId 블록 타입
 * @returns 기본 설정 또는 undefined
 */
export function getDefaultBlockConfig(
  blockId: BlockType
): BlockConfig | undefined {
  const configs: Record<BlockType, BlockConfig | undefined> = {
    "ribbon-banner": {
      color: "blue",
      text: "",
      icon: "Megaphone",
    },
    divider: {
      lineStyle: "solid",
      lineColor: "#e2e8f0",
      lineWidth: 1,
      spacing: 16,
    },
    // 나머지 블록들은 기본 설정이 없으면 undefined 반환
    "event-banner": undefined,
    text: undefined,
    image: undefined,
    video: undefined,
    search: undefined,
    link: undefined,
    "purchase-link": undefined,
    icon: undefined,
    schedule: undefined,
    map: undefined,
  };

  return configs[blockId];
}
