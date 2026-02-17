"use client";

import { useEffect, useState, useRef } from "react";
import { ChevronDown, X, Plus } from "lucide-react";
import { ProfileProps, ProfileValue, ProfileType, SNSPlatform } from "../../../types/profile";
import { SNS_PLATFORMS } from "@/app/(main)/links/design/libs/constants/profile";
import { uploadImage } from "@/app/(main)/links/design/libs/utils/upload";
import Avatar from "./Avatar";
import Field from "./Field";
import SNSIcon from "./SNSIcon";
import SNSModal from "./SNSModal";

export default function Profile({ value, onSave }: ProfileProps) {
  const [open, setOpen] = useState(false);
  const [isSNSModalOpen, setIsSNSModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // 편집용 draft
  const [draft, setDraft] = useState<ProfileValue>({
    ...value,
    profileType: value.profileType || "default",
  });

  // SNS 순서를 배열로 관리
  const snsEntries = draft.snsUrls
    ? Object.entries(draft.snsUrls).filter(([_, url]) => url) as [SNSPlatform, string][]
    : [];

  // value가 바뀌면 draft도 동기화(로그인 유저 변경 등)
  useEffect(() => {
    setDraft({
      ...value,
      profileType: value.profileType || "default",
    });
  }, [value.name, value.bio, value.imageUrl, value.email, value.snsUrls, value.profileType]);

  const handleToggle = () => setOpen((v) => !v);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);

    try {
      const result = await uploadImage(file);
      
      if ("error" in result) {
        alert(result.error);
        return;
      }

      const updatedDraft = { ...draft, imageUrl: result.url };
      setDraft(updatedDraft);
      onSave?.(updatedDraft);
    } catch (error) {
      console.error("이미지 업로드 오류:", error);
      alert("이미지 업로드에 실패했습니다.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, toIndex: number) => {
    e.preventDefault();
    if (draggedIndex !== null && draggedIndex !== toIndex) {
      const newEntries = [...snsEntries];
      const [removed] = newEntries.splice(draggedIndex, 1);
      newEntries.splice(toIndex, 0, removed);

      const reorderedSnsUrls = Object.fromEntries(newEntries) as Partial<Record<SNSPlatform, string>>;
      const updatedDraft = { ...draft, snsUrls: reorderedSnsUrls };
      setDraft(updatedDraft);
      onSave?.(updatedDraft);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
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
          className={`h-4 w-4 transition-all group-hover:text-primary group-active:text-primary ${open ? "rotate-180 text-primary" : "text-slate-500"
            }`}
        />
      </button>

      {/* 아래로 펼쳐지는 “프로필 설정 UI” (모달 아님) */}
      <div
        className={`grid transition-[grid-template-rows] duration-200 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
      >
        <div className="overflow-hidden">
          <div className="px-5 pb-5 pt-5">
            <div className="grid gap-6">
              {/* 프로필 유형 선택 탭 */}
              <Field label="프로필 유형">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const updatedDraft: ProfileValue = { ...draft, profileType: "default" as ProfileType };
                      setDraft(updatedDraft);
                      onSave?.(updatedDraft);
                    }}
                    className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      draft.profileType === "default"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    기본형
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const updatedDraft: ProfileValue = { ...draft, profileType: "image" as ProfileType };
                      setDraft(updatedDraft);
                      onSave?.(updatedDraft);
                    }}
                    className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      draft.profileType === "image"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    이미지형
                  </button>
                </div>
              </Field>

              {/* 프로필 이미지 업로드 */}
              <Field label="프로필 이미지">
                <button
                  type="button"
                  onClick={handleImageClick}
                  disabled={isUploading}
                  className={`w-[100px] rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-600 hover:border-slate-400 hover:bg-slate-100 transition ${isUploading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  {isUploading ? "업로드 중..." : draft.imageUrl ? "이미지 변경" : "이미지 업로드"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={isUploading}
                />
              </Field>

              <Field label="페이지명">
                <input
                  value={draft.name}
                  onChange={(e) => {
                    const updatedDraft = { ...draft, name: e.target.value };
                    setDraft(updatedDraft);
                    onSave?.(updatedDraft);
                  }}
                  placeholder="페이지명을 입력하세요"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                />
              </Field>

              <Field label="소개글">
                <div className="w-full">
                  <textarea
                    value={draft.bio ?? ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value.length <= 50) {
                        const updatedDraft = { ...draft, bio: value };
                        setDraft(updatedDraft);
                        onSave?.(updatedDraft);
                      }
                    }}
                    placeholder="소개글을 입력하세요"
                    rows={4}
                    maxLength={50}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400 resize-none"
                  />
                  <div className="mt-1 text-right text-xs text-slate-500">
                    {(draft.bio?.length ?? 0)} / 50
                  </div>
                </div>
              </Field>

              {/* SNS 링크 */}
              <Field label="SNS 링크">
                <div className="flex flex-wrap gap-4">
                  {/* 등록된 SNS 아이콘들 */}
                  {snsEntries.map(([platformKey, url], index) => {
                    const platform = SNS_PLATFORMS.find(
                      (p) => p.key === platformKey
                    );
                    if (!platform) return null;
                    return (
                      <div
                        key={platformKey}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragEnd={handleDragEnd}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDrop={(e) => handleDrop(e, index)}
                        className={`relative group cursor-move ${draggedIndex === index ? 'opacity-50' : ''} ${dragOverIndex === index ? 'ring-2 ring-primary' : ''}`}
                      >
                        <div className="relative h-12 w-12 rounded-full border-2 border-slate-200 bg-white overflow-hidden hover:border-slate-300 transition-colors flex items-center justify-center">
                          <SNSIcon platform={platform} size="lg" />
                        </div>
                        <button
                          onClick={() => {
                            const updatedSnsUrls = { ...draft.snsUrls };
                            delete updatedSnsUrls[platformKey];
                            const updatedDraft = { ...draft, snsUrls: updatedSnsUrls };
                            setDraft(updatedDraft);
                            onSave?.(updatedDraft);
                          }}
                          className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10"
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
          existingSnsUrls={draft.snsUrls}
          onClose={() => setIsSNSModalOpen(false)}
          onAdd={(platform, url) => {
            const updatedSnsUrls = {
              ...draft.snsUrls,
              [platform]: url,
            };
            const updatedDraft = { ...draft, snsUrls: updatedSnsUrls };
            setDraft(updatedDraft);
            onSave?.(updatedDraft);
            setIsSNSModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
