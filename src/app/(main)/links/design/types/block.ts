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
    // 선·여백 설정
    lineStyle?: "solid" | "dashed" | "dotted" | "none"; // 선 스타일
    lineColor?: string; // 선 색상
    lineWidth?: number; // 선 두께 (px)
    spacing?: number; // 여백 크기 (px)
};