export type BlockColor =
    | "blue"
    | "orange"
    | "slate"
    | "purple"
    | "emerald"
    | "red"
    | "gray"
    | "indigo"
    | "amber";

export type BlockType = string;

export type BlockConfig = {
  // 띠배너 설정
  color?: BlockColor | string; // BlockColor 또는 hex 색상
  text?: string;
  icon?: string;
  // 이벤트 배너 설정
  imageUrl?: string; // 이미지 URL
  title?: string; // 제목
  description?: string; // 설명
  badges?: Array<{ text: string; color: BlockColor | string }>; // 뱃지 배열
  // 텍스트 블록 설정
  heading?: string; // 제목
  content?: string; // 본문
  // 선·여백 설정
  lineStyle?: "solid" | "dashed" | "dotted" | "none"; // 선 스타일
  lineColor?: string; // 선 색상
  lineWidth?: number; // 선 두께 (px)
  spacing?: number; // 여백 크기 (px)
};