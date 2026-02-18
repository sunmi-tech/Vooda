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
  // 이미지 블록 설정
  images?: Array<{ imageUrl: string; title?: string; linkUrl?: string }>; // 이미지 배열
  imageType?: "default" | "slide" | "more"; // 이미지 유형 (기본형, 슬라이드형, 더보기형)
  imageGridCols?: 1 | 2 | 3; // 이미지 그리드 열 수 (기본형, 슬라이드형, 더보기형 공통)
  // 텍스트 블록 설정
  heading?: string; // 제목
  content?: string; // 본문
  // 선·여백 설정
  lineStyle?: "solid" | "dashed" | "dotted" | "none"; // 선 스타일
  lineColor?: string; // 선 색상
  lineWidth?: number; // 선 두께 (px)
  spacing?: number; // 여백 크기 (px)
  // 기존 호환성을 위한 필드
  linkUrl?: string; // 링크 URL
  // 동영상 블록 설정
  videoUrl?: string; // 동영상 URL (유튜브, 틱톡)
  // 구매 링크 블록 설정
  purchaseItems?: Array<{
    imageUrl: string;
    title?: string;
    price?: string;
    discountPrice?: string;
    linkUrl?: string;
  }>; // 구매 링크 아이템 배열 (최대 2개)
  // 링크 블록 설정
  linkName?: string; // 링크 이름
  linkButtonBgColor?: string; // 버튼 배경색
  linkButtonBorderColor?: string; // border 색상
  linkButtonTextColor?: string; // 글자색
  linkButtonImage?: string; // 버튼 이미지 (base64 또는 URL)
  // 스케줄 블록 설정
  scheduleItems?: Array<{
    openDateTime?: string; // 오픈일시 (ISO 8601 형식)
    closeDateTime?: string; // 종료일시 (ISO 8601 형식)
    name?: string; // 일정이름
    linkUrl?: string; // 링크
  }>; // 스케줄 아이템 배열 (최대 3개)
  // FAQ 블록 설정
  faqItems?: Array<{
    q: string; // 질문
    a: string; // 답변
  }>; // FAQ 아이템 배열
  // 지도 블록 설정
  mapTitle?: string; // 타이틀
  mapDescription?: string; // 설명
  mapAddress?: string; // 주소
  mapLat?: number; // 위도
  mapLng?: number; // 경도
  // 블록 노출 설정
  visible?: boolean; // 블록 노출 여부 (기본값: true)
  // 예약 노출 설정
  schedule?: {
    showDate: string; // yyyy-mm-dd
    showHour: string; // "00" ~ "23"
    showMin: string; // "00" ~ "59"
    hideDate: string;
    hideHour: string;
    hideMin: string;
  };
};