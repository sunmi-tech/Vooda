import { BlockConfig } from "../../types/block";

/**
 * 블록 삭제 후 blockConfigs의 인덱스를 재정렬합니다.
 * @param configs 현재 blockConfigs
 * @param deletedIndex 삭제된 블록의 인덱스
 * @returns 재정렬된 blockConfigs
 */
export function reorderBlockConfigs(
  configs: Record<number, BlockConfig>,
  deletedIndex: number
): Record<number, BlockConfig> {
  const newConfigs = { ...configs };
  delete newConfigs[deletedIndex];

  // 인덱스 재정렬
  const reordered: Record<number, BlockConfig> = {};
  Object.keys(newConfigs).forEach((key) => {
    const oldIndex = Number(key);
    if (oldIndex > deletedIndex) {
      reordered[oldIndex - 1] = newConfigs[oldIndex];
    } else if (oldIndex < deletedIndex) {
      reordered[oldIndex] = newConfigs[oldIndex];
    }
  });

  return reordered;
}
