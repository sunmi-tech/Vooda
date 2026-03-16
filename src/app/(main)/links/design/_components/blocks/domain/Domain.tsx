"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { ExternalLink, Copy, Link2, Settings, Check, X, Loader2 } from "lucide-react";
import ActionButton from "../../ui/ActionButton";
import { BASE_DOMAIN } from "../../../libs/constants/domain";

type DomainProps = {
  linkId: string;
  onLinkIdChange: (linkId: string) => void;
};

type UpdateHandleResponse = {
  page: {
    id: string;
    handle: string;
    is_published: boolean;
  };
};

type UpdateHandleError = {
  error: string;
};

const getErrorMessage = (error: string): string => {
  const errorMap: Record<string, string> = {
    EMPTY: "링크 ID를 입력해주세요",
    TOO_SHORT: "링크 ID는 최소 3자 이상이어야 합니다",
    TOO_LONG: "링크 ID는 최대 20자까지 가능합니다",
    INVALID_CHARS: "영문, 숫자, 언더스코어(_), 하이픈(-)만 사용 가능합니다",
    TOO_MANY_SEPARATORS: "연속된 구분자(_, -)는 사용할 수 없습니다",
    RESERVED: "사용할 수 없는 예약어입니다",
    HANDLE_TAKEN: "이미 사용 중인 링크 ID입니다",
    UNAUTHORIZED: "로그인이 필요합니다",
  };
  return errorMap[error] || "링크 ID 변경에 실패했습니다";
};

// 클라이언트 사이드에서 현재 origin 사용 (개발 환경에서는 localhost)
const getLinkUrl = (linkId: string): string => {
  if (typeof window !== "undefined") {
    return `${window.location.origin}/links/${linkId}`;
  }
  return `${BASE_DOMAIN}/links/${linkId}`;
};

export default function Domain({ linkId, onLinkIdChange }: DomainProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(linkId);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasValidLinkId = linkId && linkId !== "";
  const domain = hasValidLinkId ? getLinkUrl(linkId) : "";
  
  // 표시용 base domain (현재 origin 사용)
  const displayBaseDomain = typeof window !== "undefined" 
    ? window.location.origin 
    : BASE_DOMAIN;

  // linkId가 변경되면 editValue도 업데이트
  useEffect(() => {
    setEditValue(linkId);
  }, [linkId]);

  const updateHandleMutation = useMutation<
    UpdateHandleResponse,
    UpdateHandleError,
    string
  >({
    mutationFn: async (handle: string) => {
      const response = await fetch("/api/page/url", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ handle }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
          }
          throw { error: "UNAUTHORIZED" };
        }
        const errorData = await response.json();
        throw errorData;
      }

      return response.json();
    },
    onSuccess: (data) => {
      onLinkIdChange(data.page.handle);
      setIsEditing(false);
      setErrorMessage(null);
    },
    onError: (error) => {
      setErrorMessage(getErrorMessage(error.error));
    },
  });

  const handleOpenNewTab = () => {
    if (hasValidLinkId) {
      window.open(domain, "_blank", "noopener,noreferrer");
    }
  };

  const handleCopy = async () => {
    if (hasValidLinkId) {
      await navigator.clipboard.writeText(domain);
      alert("링크가 복사되었습니다!");
    }
  };

  const handleEdit = () => {
    // 빈 문자열일 때는 빈 문자열로 설정
    setEditValue(linkId || "");
    setErrorMessage(null);
    setIsEditing(true);
  };

  const handleSave = () => {
    const trimmedValue = editValue.trim();
    if (!trimmedValue) {
      setErrorMessage("링크 ID를 입력해주세요");
      return;
    }

    if (trimmedValue === linkId) {
      setIsEditing(false);
      setErrorMessage(null);
      return;
    }

    updateHandleMutation.mutate(trimmedValue);
  };

  const handleCancel = () => {
    setEditValue(linkId || "");
    setErrorMessage(null);
    setIsEditing(false);
    updateHandleMutation.reset();
  };

  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-3 w-full">
      {/* 도메인 영역 */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 shrink-0">
          <Link2 className="h-4 w-4 text-slate-600" />
        </div>

        {isEditing ? (
          <div className="flex flex-col gap-2 min-w-0 flex-1">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-medium text-slate-600 shrink-0">
                {displayBaseDomain}/links/
              </span>
              <input
                type="text"
                value={editValue}
                onChange={(e) => {
                  setEditValue(e.target.value);
                  setErrorMessage(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                  if (e.key === "Escape") handleCancel();
                }}
                disabled={updateHandleMutation.isPending}
                className="flex-1 min-w-0 px-2 py-1 text-sm font-medium text-slate-800 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                autoFocus
              />
              <button
                onClick={handleSave}
                disabled={updateHandleMutation.isPending}
                className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="저장"
              >
                {updateHandleMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Check className="h-4 w-4" />
                )}
              </button>
              <button
                onClick={handleCancel}
                disabled={updateHandleMutation.isPending}
                className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="취소"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {errorMessage && (
              <div className="text-xs text-red-600 px-2">{errorMessage}</div>
            )}
          </div>
        ) : (
          <span className={`truncate text-sm font-medium ${hasValidLinkId ? "text-slate-800" : "text-slate-400"}`}>
            {hasValidLinkId ? domain : "링크 url을 설정해주세요"}
          </span>
        )}
      </div>

      {/* 액션 버튼 */}
      {!isEditing && (
        <div className="flex items-center gap-1 shrink-0">
          <ActionButton onClick={handleEdit} label="설정">
            <Settings />
          </ActionButton>

          {hasValidLinkId && (
            <>
              <ActionButton onClick={handleCopy} label="복사">
                <Copy />
              </ActionButton>

              <ActionButton onClick={handleOpenNewTab} label="새 창">
                <ExternalLink />
              </ActionButton>
            </>
          )}
        </div>
      )}
    </div>
  );
}

