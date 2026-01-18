"use client";

import {
  X,
  Link,
  ShoppingBag,
  FileText,
  Image as ImageIcon,
  Share2,
  Video,
  Minus,
  Search,
  Calendar,
  RectangleHorizontal,
  Megaphone,
} from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function BlockSelectModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* modal */}
      <div className="relative z-10 w-full max-w-md rounded-xl bg-white shadow-xl">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">블록 선택</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* body */}
        <div className="px-4 py-3 space-y-4 max-h-[600px] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {/* 기본 블록 */}
          <div>
            <p className="mb-2 px-1 text-xs font-medium text-slate-500">
              기본 블록
            </p>
            <div className="grid gap-2">
              <BlockItem
                icon={<FileText className="h-4 w-4" />}
                title="텍스트"
                desc="제목과 내용으로 구성된 문단 영역을 추가합니다."
                color="slate"
              />
              <BlockItem
                icon={<ImageIcon className="h-4 w-4" />}
                title="이미지"
                desc="1장 또는 여러 장으로 구성된 갤러리를 추가합니다."
                color="purple"
              />
              <BlockItem
                icon={<Video className="h-4 w-4" />}
                title="동영상"
                desc="유튜브, 틱톡, 비메오 영상을 추가합니다."
                color="red"
              />
              <BlockItem
                icon={<Search className="h-4 w-4" />}
                title="검색창"
                desc="페이지 내 검색이 가능한 블록을 추가합니다."
                color="indigo"
              />
            </div>
          </div>

          {/* 배너 블록 */}
          <div>
            <p className="mb-2 px-1 text-xs font-medium text-slate-500">
              배너 블록
            </p>
            <div className="grid gap-2">
              <BlockItem
                icon={<RectangleHorizontal className="h-4 w-4" />}
                title="띠배너"
                desc="페이지 상단 또는 하단에 고정되는 띠 형태의 배너를 추가합니다."
                color="blue"
              />
              <BlockItem
                icon={<Megaphone className="h-4 w-4" />}
                title="이벤트 배너"
                desc="이벤트나 프로모션을 알리는 배너를 추가합니다."
                color="orange"
              />
            </div>
          </div>

          {/* 기타 */}
          <div>
            <p className="mb-2 px-1 text-xs font-medium text-slate-500">기타</p>
            <div className="grid gap-2">
              <BlockItem
                icon={<Link className="h-4 w-4" />}
                title="링크"
                desc="클릭 이미지로 구성된 링크 버튼을 추가합니다."
                color="blue"
              />
              <BlockItem
                icon={<ShoppingBag className="h-4 w-4" />}
                title="구매 링크"
                desc="상품페이지 URL을 통해 상품 정보를 포함한 구매 링크를 생성합니다."
                color="orange"
              />
              <BlockItem
                icon={<Share2 className="h-4 w-4" />}
                title="아이콘"
                desc="SNS, 전화, 메일, 홈페이지 등 아이콘을 추가합니다."
                color="emerald"
              />
              <BlockItem
                icon={<Minus className="h-4 w-4" />}
                title="선·여백"
                desc="블록 사이를 구분하는 선과 여백을 추가합니다."
                color="gray"
              />
              <BlockItem
                icon={<Calendar className="h-4 w-4" />}
                title="스케줄"
                desc="공구·행사 일정 안내 및 신청 메시지를 받을 수 있습니다."
                color="amber"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 블록 아이템 */
function BlockItem({
  icon,
  title,
  desc,
  color = "slate",
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  color?:
    | "blue"
    | "orange"
    | "slate"
    | "purple"
    | "emerald"
    | "red"
    | "gray"
    | "indigo"
    | "amber";
}) {
  const colorMap = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    slate: "bg-slate-50 text-slate-600",
    purple: "bg-purple-50 text-purple-600",
    emerald: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
    gray: "bg-gray-50 text-gray-600",
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <button
      className="
        flex w-full items-start gap-3 rounded-lg border border-slate-200
        px-4 py-3 text-left transition-colors
        hover:border-slate-300 hover:bg-slate-50
      "
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${colorMap[color]}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
      </div>
    </button>
  );
}
