"use client";

import { useMemo, useState, useRef } from "react";
import Image from "next/image";
import { ChevronDown, User } from "lucide-react";

type ProfileValue = {
  name: string;
  bio?: string;
  imageUrl?: string | null; // 실제 사용자 프로필 이미지 URL
  email?: string;
};

type Props = {
  value: ProfileValue;
  onSave?: (next: ProfileValue) => Promise<void> | void;
};

export default function Profile({ value, onSave }: Props) {
  const [open, setOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 편집용 draft
  const [draft, setDraft] = useState<ProfileValue>(value);

  // value가 바뀌면 draft도 동기화(로그인 유저 변경 등)
  useMemo(() => {
    setDraft(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.name, value.bio, value.imageUrl, value.email]);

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
            <div className="grid gap-4">
              {/* 프로필 이미지 업로드 */}
              <Field label="프로필 이미지">
                <button
                  type="button"
                  onClick={handleImageClick}
                  className="w-full rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-sm text-slate-600 hover:border-slate-400 hover:bg-slate-100 transition cursor-pointer"
                >
                  {draft.imageUrl ? "이미지 변경하기" : "이미지 업로드하기"}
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
                <textarea
                  value={draft.bio ?? ""}
                  onChange={(e) => {
                    setDraft((p) => ({ ...p, bio: e.target.value }));
                    onSave?.({ ...draft, bio: e.target.value });
                  }}
                  placeholder="소개글을 입력하세요"
                  rows={3}
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
                />
              </Field>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-slate-600">{label}</p>
      {children}
    </div>
  );
}

function Avatar({ imageUrl }: { imageUrl?: string | null }) {
  // 실제 이미지가 없으면 User 아이콘 표시
  if (!imageUrl) {
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-100 border border-slate-200">
        <User className="h-4 w-4 text-slate-600" />
      </div>
    );
  }

  return (
    <div className="relative h-8 w-8 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
      <Image
        src={imageUrl}
        alt="profile"
        fill
        sizes="32px"
        className="object-cover"
      />
    </div>
  );
}
