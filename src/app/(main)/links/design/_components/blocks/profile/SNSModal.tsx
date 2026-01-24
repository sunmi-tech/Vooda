"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { SNSPlatform } from "@/app/(main)/links/design/types/profile";
import { SNS_PLATFORMS } from "@/app/(main)/links/design/libs/constants/profile";
import SNSIcon from "./SNSIcon";
import { normalizeUrl } from "@/utils/normalizeUrl";

type SNSModalProps = {
  existingPlatforms: SNSPlatform[];
  onClose: () => void;
  onAdd: (platform: SNSPlatform, url: string) => void;
};

export default function SNSModal({
  existingPlatforms,
  onClose,
  onAdd,
}: SNSModalProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<SNSPlatform | null>(
    null
  );
  const [url, setUrl] = useState("");

  const availablePlatforms = SNS_PLATFORMS.filter(
    (p) => !existingPlatforms.includes(p.key)
  );

  const getInputLabel = (platform: SNSPlatform): string => {
    if (platform === "phone") return "전화번호";
    if (platform === "email") return "이메일";
    if (platform === "homepage") return "홈페이지 URL";
    return "URL";
  };

  const getInputType = (platform: SNSPlatform): string => {
    if (platform === "phone") return "tel";
    if (platform === "email") return "email";
    // URL은 text로 설정하여 브라우저 검증 비활성화 (https:// 자동 추가를 위해)
    return "text";
  };

  const getPlaceholder = (platform: SNSPlatform): string => {
    if (platform === "phone") return "전화번호 입력";
    if (platform === "email") return "이메일 입력";
    return "URL 입력";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPlatform && url.trim()) {
      const normalizedUrl = normalizeUrl(url, selectedPlatform);
      onAdd(selectedPlatform, normalizedUrl);
      setSelectedPlatform(null);
      setUrl("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* modal */}
      <div className="relative z-10 w-full max-w-md rounded-xl bg-white shadow-xl">
        {/* header */}
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">SNS 추가</h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-slate-500 hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* body */}
        <form onSubmit={handleSubmit} className="px-5 pb-5 space-y-4" noValidate>
          {/* SNS 플랫폼 선택 */}
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-600">
              SNS 선택
            </label>
            <div className="grid grid-cols-3 gap-3">
              {availablePlatforms.map((platform) => (
                <button
                  key={platform.key}
                  type="button"
                  onClick={() => setSelectedPlatform(platform.key)}
                  className={`flex flex-col items-center gap-2 rounded-lg border-2 p-3 transition-colors ${
                    selectedPlatform === platform.key
                      ? "border-primary bg-primary/5"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <SNSIcon platform={platform} size="md" />
                  <span className="text-xs font-medium text-slate-700">
                    {platform.label}
                  </span>
                </button>
              ))}
            </div>
            {availablePlatforms.length === 0 && (
              <p className="text-sm text-slate-500 text-center py-4">
                추가할 수 있는 SNS가 없습니다.
              </p>
            )}
          </div>

          {/* URL/전화번호/이메일 입력 */}
          {selectedPlatform && (
            <div>
              <label className="mb-2 block text-xs font-medium text-slate-600">
                {getInputLabel(selectedPlatform)}
              </label>
              <input
                type={getInputType(selectedPlatform)}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={getPlaceholder(selectedPlatform)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                autoFocus
              />
            </div>
          )}

          {/* 저장 버튼 */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={!selectedPlatform || !url.trim()}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              추가
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
