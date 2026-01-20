"use client";

import { useEffect, useState, useRef } from "react";
import { ChevronDown, X, Plus } from "lucide-react";
import { ProfileProps, ProfileValue, SNSPlatform } from "../../../types/profile";
import { SNS_PLATFORMS } from "@/app/(main)/links/design/libs/constants/profile";
import Avatar from "./Avatar";
import Field from "./Field";
import SNSIcon from "./SNSIcon";
import SNSModal from "./SNSModal";

export default function Profile({ value, onSave }: ProfileProps) {
  const [open, setOpen] = useState(false);
  const [isSNSModalOpen, setIsSNSModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 편집용 draft
  const [draft, setDraft] = useState<ProfileValue>(value);

  // value가 바뀌면 draft도 동기화(로그인 유저 변경 등)
  useEffect(() => {
    setDraft(value);
  }, [value.name, value.bio, value.imageUrl, value.email, value.snsUrls]);

  const handleToggle = () => setOpen((v) => !v);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageUrl = reader.result as string;
        setDraft((p) => ({ ...p, imageUrl }));
        onSave?.({ ...draft, imageUrl });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
      {/* 상단 바 */}
      <button
        type="button"
        onClick={handleToggle}
        className="group flex w-full items-center justify-between gap-4 px-5 py-4 transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Avatar imageUrl={draft.imageUrl} />
          <div className="min-w-0 text-left">
            <p className="truncate text-sm font-semibold text-slate-900">
              프로필 설정
            </p>
          </div>
        </div>

        <ChevronDown
          className={`h-4 w-4 transition-all group-hover:text-primary group-active:text-primary ${
            open ? "rotate-180 text-primary" : "text-slate-500"
          }`}
        />
      </button>

      {/* 아래로 펼쳐지는 “프로필 설정 UI” (모달 아님) */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-5">
            <div className="grid gap-6">
              {/* 프로필 이미지 업로드 */}
              <Field label="프로필 이미지">
                <button
                  type="button"
                  onClick={handleImageClick}
                  className="w-[100px] rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-600 hover:border-slate-400 hover:bg-slate-100 transition cursor-pointer"
                >
                  {draft.imageUrl ? "이미지 변경" : "이미지 업로드"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </Field>

              <Field label="페이지명">
                <input
                  value={draft.name}
                  onChange={(e) => {
                    setDraft((p) => ({ ...p, name: e.target.value }));
                    onSave?.({ ...draft, name: e.target.value });
                  }}
                  placeholder="페이지명을 입력하세요"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                />
              </Field>

              <Field label="소개글">
                <input
                  value={draft.bio ?? ""}
                  onChange={(e) => {
                    setDraft((p) => ({ ...p, bio: e.target.value }));
                    onSave?.({ ...draft, bio: e.target.value });
                  }}
                  placeholder="소개글을 입력하세요"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                />
              </Field>

              {/* SNS 링크 */}
              <Field label="SNS 링크">
                <div className="flex flex-wrap gap-4">
                  {/* 등록된 SNS 아이콘들 */}
                  {draft.snsUrls &&
                    Object.entries(draft.snsUrls).map(([platformKey, url]) => {
                      const platform = SNS_PLATFORMS.find(
                        (p) => p.key === platformKey
                      );
                      if (!platform || !url) return null;
                      return (
                        <div
                          key={platformKey}
                          className="relative group"
                        >
                          <div className="relative h-12 w-12 rounded-full border-2 border-slate-200 bg-white overflow-hidden hover:border-slate-300 transition-colors flex items-center justify-center">
                            <SNSIcon platform={platform} size="lg" />
                          </div>
                          <button
                            onClick={() => {
                              const updatedSnsUrls = { ...draft.snsUrls };
                              delete updatedSnsUrls[platformKey as SNSPlatform];
                              setDraft((p) => ({ ...p, snsUrls: updatedSnsUrls }));
                              onSave?.({ ...draft, snsUrls: updatedSnsUrls });
                            }}
                            className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                            aria-label={`${platform.label} 삭제`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  {/* 추가 버튼 */}
                  <button
                    onClick={() => setIsSNSModalOpen(true)}
                    className="h-12 w-12 rounded-full border-2 border-dashed border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100 transition-colors flex items-center justify-center"
                    aria-label="SNS 추가"
                  >
                    <Plus className="h-5 w-5 text-slate-600" />
                  </button>
                </div>
              </Field>
            </div>
          </div>
        </div>
      </div>

      {/* SNS 추가 모달 */}
      {isSNSModalOpen && (
        <SNSModal
          existingPlatforms={Object.keys(draft.snsUrls || {}) as SNSPlatform[]}
          onClose={() => setIsSNSModalOpen(false)}
          onAdd={(platform, url) => {
            const updatedSnsUrls = {
              ...draft.snsUrls,
              [platform]: url,
            };
            setDraft((p) => ({ ...p, snsUrls: updatedSnsUrls }));
            onSave?.({ ...draft, snsUrls: updatedSnsUrls });
            setIsSNSModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
