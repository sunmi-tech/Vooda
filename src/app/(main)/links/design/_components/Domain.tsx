"use client";

import { ExternalLink, Copy, Link2 } from "lucide-react";

export default function DomainActionBar({ linkId }: { linkId: string }) {
  const domain = `https://vooda.co.kr/links/${linkId}`;

  const handleOpenNewTab = () => {
    window.open(domain, "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(domain);
    alert("링크가 복사되었습니다!");
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3 w-full">
      {/* 도메인 영역 */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100">
          <Link2 className="h-4 w-4 text-slate-600" />
        </div>

        <span className="truncate text-sm font-medium text-slate-800">
          {domain}
        </span>
      </div>

      {/* 액션 버튼 */}
      <div className="flex items-center gap-1 shrink-0">
        <ActionButton onClick={handleCopy} label="복사">
          <Copy />
        </ActionButton>

        <ActionButton onClick={handleOpenNewTab} label="새 창">
          <ExternalLink />
        </ActionButton>
      </div>
    </div>
  );
}

/* 아이콘 버튼 컴포넌트 */
function ActionButton({
  children,
  onClick,
  label,
  primary,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={[
        "flex h-9 w-9 items-center justify-center rounded-md transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-offset-2",
        primary
          ? "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-500"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-300",
      ].join(" ")}
    >
      <span className="flex items-center justify-center h-4 w-4">
        {children}
      </span>
    </button>
  );
}
