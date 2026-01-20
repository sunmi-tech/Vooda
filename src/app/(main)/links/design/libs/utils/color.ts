import { BlockColor } from "../../types/block";

/**
 * BlockColor를 hex 색상 코드로 변환합니다.
 * @param color BlockColor 또는 hex 색상 문자열
 * @param defaultColor 기본 색상 (hex 코드)
 * @returns hex 색상 코드
 */
export function getColorValue(
  color: BlockColor | string | undefined,
  defaultColor: string = "#3b82f6"
): string {
  if (!color) return defaultColor;
  if (color.startsWith("#")) return color; // 이미 hex 색상인 경우

  const hexMap: Record<BlockColor, string> = {
    blue: "#3b82f6",
    orange: "#f97316",
    slate: "#64748b",
    purple: "#a855f7",
    emerald: "#10b981",
    red: "#ef4444",
    gray: "#6b7280",
    indigo: "#6366f1",
    amber: "#f59e0b",
  };

  return hexMap[color as BlockColor] || defaultColor;
}

/**
 * 사용 가능한 모든 BlockColor 배열
 */
export const BLOCK_COLORS: BlockColor[] = [
  "blue",
  "orange",
  "slate",
  "purple",
  "emerald",
  "red",
  "gray",
  "indigo",
  "amber",
];
