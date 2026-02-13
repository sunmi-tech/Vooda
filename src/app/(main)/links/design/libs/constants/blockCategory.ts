"use client";
import { BlockCategory } from "@/app/(main)/links/design/_components/blocks/BlockSelectModal";
import { Search } from "lucide-react";
import { RectangleHorizontal } from "lucide-react";
import { Megaphone } from "lucide-react";
import { Link } from "lucide-react";
import { Minus } from "lucide-react";

// SVG 아이콘 사용 방법:
// 1. JSX로 직접 사용:
//    icon: (
//       <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
//         <path d="..." />
//       </svg>
//     )
//
// 2. 컴포넌트로 만들어서 사용:
//    const MyIcon = () => (
//       <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
//         <path d="..." />
//       </svg>
//     );
//    icon: <MyIcon />

export const BLOCK_CATEGORIES: BlockCategory[] = [
  {
    id: "basic",
    label: "기본 블록",
    blocks: [
      {
        id: "text",
        title: "텍스트",
        desc: "제목과 내용으로 구성된 문단 영역을 추가합니다.",
        icon: "/block/text.png",
        color: "slate",
      },
      {
        id: "image",
        title: "이미지",
        desc: "1장 또는 여러 장으로 구성된 갤러리를 추가합니다.",
        icon: "/block/image.png",
        color: "purple",
      },
      {
        id: "video",
        title: "동영상",
        desc: "유튜브, 틱톡 영상을 추가합니다.",
        icon: "/block/video.png",
        color: "red",
      },
      {
        id: "search",
        title: "검색창",
        desc: "페이지 내 검색이 가능한 블록을 추가합니다.",
        icon: "/block/search.png",
        color: "indigo",
      },
    ],
  },
  {
    id: "banner",
    label: "배너 블록",
    blocks: [
      {
        id: "ribbon-banner",
        title: "띠배너",
        desc: "페이지 상단 또는 하단에 고정되는 띠 형태의 배너를 추가합니다.",
        icon: "/block/pin.png",
        color: "blue",
      },
      {
        id: "event-banner",
        title: "이벤트 배너",
        desc: "이벤트나 프로모션을 알리는 배너를 추가합니다.",
        icon: "/block/rocket.png",
        color: "orange",
      },
    ],
  },
  {
    id: "etc",
    label: "기타",
    blocks: [
      {
        id: "link",
        title: "링크",
        desc: "클릭 이미지로 구성된 링크 버튼을 추가합니다.",
        icon: "/block/share.png",
        color: "blue",
      },
      {
        id: "purchase-link",
        title: "구매 링크",
        desc: "상품페이지 URL을 통해 상품 정보를 포함한 구매 링크를 생성합니다.",
        icon: "/block/cart.png",
        color: "orange",
      },
      {
        id: "divider",
        title: "선·여백",
        desc: "블록 사이를 구분하는 선과 여백을 추가합니다.",
        icon: "/block/paint-brush.png",
        color: "gray",
      },
      {
        id: "schedule",
        title: "스케줄",
        desc: "공구·행사 일정 안내 및 신청 메시지를 받을 수 있습니다.",
        icon: "/block/calendar.png",
        color: "amber",
      },
      {
        id: "faq",
        title: "FAQ",
        desc: "자주 묻는 질문과 답변을 추가합니다.",
        icon: "/block/info.png",
        color: "gray",
      },
      {
        id: "map",
        title: "지도",
        desc: "주소를 기반으로 지도를 표시합니다.",
        icon: "/block/map-pin.png",
        color: "gray",
      },
    ],
  },
];
