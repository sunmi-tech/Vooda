"use client";

import { useState } from "react";
import { ExternalLink, Copy, Link2, Settings, Check, X } from "lucide-react";
import ActionButton from "../../ui/ActionButton";
import { getLinkUrl, BASE_DOMAIN } from "../../../libs/constants/domain";

type DomainProps = {
  linkId: string;
  onLinkIdChange: (linkId: string) => void;
};

export default function Domain({ linkId, onLinkIdChange }: DomainProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(linkId);
  const domain = getLinkUrl(linkId);

  const handleOpenNewTab = () => {
    window.open(domain, "_blank", "noopener,noreferrer");
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(domain);
    alert("링크가 복사되었습니다!");
  };

  const handleEdit = () => {
    setEditValue(linkId);
    setIsEditing(true);
  };

  const handleSave = () => {
    if (editValue.trim() && editValue !== linkId) {
      onLinkIdChange(editValue.trim());
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(linkId);
    setIsEditing(false);
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3 w-full">
      {/* 도메인 영역 */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 shrink-0">
          <Link2 className="h-4 w-4 text-slate-600" />
        </div>

        {isEditing ? (
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="text-sm font-medium text-slate-600 shrink-0">
              {BASE_DOMAIN}/links/
            </span>
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
                if (e.key === "Escape") handleCancel();
              }}
              className="flex-1 min-w-0 px-2 py-1 text-sm font-medium text-slate-800 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              autoFocus
            />
            <button
              onClick={handleSave}
              className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors shrink-0"
              aria-label="저장"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              onClick={handleCancel}
              className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors shrink-0"
              aria-label="취소"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <span className="truncate text-sm font-medium text-slate-800">
            {domain}
          </span>
        )}
      </div>

      {/* 액션 버튼 */}
      {!isEditing && (
        <div className="flex items-center gap-1 shrink-0">
          <ActionButton onClick={handleEdit} label="설정">
            <Settings />
          </ActionButton>

          <ActionButton onClick={handleCopy} label="복사">
            <Copy />
          </ActionButton>

          <ActionButton onClick={handleOpenNewTab} label="새 창">
            <ExternalLink />
          </ActionButton>
        </div>
      )}
    </div>
  );
}

