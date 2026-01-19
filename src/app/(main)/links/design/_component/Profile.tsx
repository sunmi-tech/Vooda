"use client";

import { useMemo, useState, useRef } from "react";
import Image from "next/image";
import { ChevronDown, User, X, Plus, Phone, Mail, Globe } from "lucide-react";

const SNS_PLATFORMS: Array<{
  key: SNSPlatform;
  icon?: string;
  label: string;
  isPhone?: boolean;
  isEmail?: boolean;
  isHomepage?: boolean;
}> = [
  { key: "blog", icon: "/sns/blog.png", label: "블로그" },
  { key: "facebook", icon: "/sns/facebook.png", label: "페이스북" },
  { key: "insta", icon: "/sns/insta.png", label: "인스타그램" },
  { key: "ticktock", icon: "/sns/ticktock.png", label: "틱톡" },
  { key: "x", icon: "/sns/x.png", label: "X (트위터)" },
  { key: "yotube", icon: "/sns/yotube.png", label: "유튜브" },
  { key: "phone", label: "전화번호", isPhone: true },
  { key: "email", label: "이메일", isEmail: true },
  { key: "homepage", label: "홈페이지", isHomepage: true },
];

type SNSPlatform = "blog" | "facebook" | "insta" | "ticktock" | "x" | "yotube" | "phone" | "email" | "homepage";

type ProfileValue = {
  name: string;
  bio?: string;
  imageUrl?: string | null; // 실제 사용자 프로필 이미지 URL
  email?: string;
  snsUrls?: Partial<Record<SNSPlatform, string>>;
};

type Props = {
  value: ProfileValue;
  onSave?: (next: ProfileValue) => Promise<void> | void;
};

export default function Profile({ value, onSave }: Props) {
  const [open, setOpen] = useState(false);
  const [isSNSModalOpen, setIsSNSModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 편집용 draft
  const [draft, setDraft] = useState<ProfileValue>(value);

  // value가 바뀌면 draft도 동기화(로그인 유저 변경 등)
  useMemo(() => {
    setDraft(value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
                            {platform.isPhone ? (
                              <Phone className="h-6 w-6 text-slate-600" />
                            ) : platform.isEmail ? (
                              <Mail className="h-6 w-6 text-slate-600" />
                            ) : platform.isHomepage ? (
                              <Globe className="h-6 w-6 text-slate-600" />
                            ) : platform.icon ? (
                              <Image
                                src={platform.icon}
                                alt={platform.label}
                                fill
                                sizes="48px"
                                className="object-contain p-2"
                              />
                            ) : null}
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

function SNSModal({
  existingPlatforms,
  onClose,
  onAdd,
}: {
  existingPlatforms: SNSPlatform[];
  onClose: () => void;
  onAdd: (platform: SNSPlatform, url: string) => void;
}) {
  const [selectedPlatform, setSelectedPlatform] = useState<SNSPlatform | null>(
    null
  );
  const [url, setUrl] = useState("");

  const availablePlatforms = SNS_PLATFORMS.filter(
    (p) => !existingPlatforms.includes(p.key)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedPlatform && url.trim()) {
      onAdd(selectedPlatform, url.trim());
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
        <form onSubmit={handleSubmit} className="px-5 pb-5 space-y-4">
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
                  <div className="relative h-10 w-10 flex items-center justify-center">
                    {platform.isPhone ? (
                      <Phone className="h-6 w-6 text-slate-600" />
                    ) : platform.isEmail ? (
                      <Mail className="h-6 w-6 text-slate-600" />
                    ) : platform.isHomepage ? (
                      <Globe className="h-6 w-6 text-slate-600" />
                    ) : platform.icon ? (
                      <Image
                        src={platform.icon}
                        alt={platform.label}
                        fill
                        sizes="40px"
                        className="object-contain"
                      />
                    ) : null}
                  </div>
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
                {selectedPlatform === "phone"
                  ? "전화번호"
                  : selectedPlatform === "email"
                  ? "이메일"
                  : selectedPlatform === "homepage"
                  ? "홈페이지 URL"
                  : "URL"}
              </label>
              <input
                type={
                  selectedPlatform === "phone"
                    ? "tel"
                    : selectedPlatform === "email"
                    ? "email"
                    : "url"
                }
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={
                  selectedPlatform === "phone"
                    ? "010-1234-5678"
                    : selectedPlatform === "email"
                    ? "example@email.com"
                    : "https://..."
                }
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
