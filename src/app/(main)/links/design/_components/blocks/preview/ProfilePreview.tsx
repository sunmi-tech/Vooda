"use client";

import Image from "next/image";
import { User, Share2 } from "lucide-react";
import { ProfileValue } from "@/app/(main)/links/design/types/profile";
import { SNS_PLATFORMS } from "@/app/(main)/links/design/libs/constants/profile";

type ProfilePreviewProps = {
  profile: ProfileValue;
};

export default function ProfilePreview({ profile }: ProfilePreviewProps) {
  const profileType = profile.profileType || "default";

  const handleCopyUrl = async () => {
    try {
      const currentUrl = window.location.href;
      await navigator.clipboard.writeText(currentUrl);
      alert("링크가 복사되었습니다!");
    } catch {
      const currentUrl = window.location.href;
      const textArea = document.createElement("textarea");
      textArea.value = currentUrl;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        alert("링크가 복사되었습니다!");
      } catch {
        alert("링크 복사에 실패했습니다.");
      }
      document.body.removeChild(textArea);
    }
  };

  const handleSNSClick = (platformKey: string, url: string) => {
    if (platformKey === "phone") {
      window.open(`tel:${url}`, "_self");
    } else if (platformKey === "email") {
      window.open(`mailto:${url}`, "_self");
    } else {
      window.open(url, "_blank");
    }
  };

  // 이미지형 레이아웃
  if (profileType === "image") {
    return (
      <div className="bg-white mb-4">
        {/* 이미지 영역 (전체 차지) */}
        {profile.imageUrl ? (
          <div className="relative w-full aspect-[4/3] overflow-hidden bg-slate-50">
            <Image
              src={profile.imageUrl}
              alt="profile"
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="relative w-full aspect-[4/3] bg-slate-100 flex items-center justify-center">
            <User className="h-16 w-16 text-slate-400" />
          </div>
        )}

        {/* 정보 영역 */}
        <div className="px-4 pt-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold text-slate-900">
                {profile.name}
              </p>
              {profile.bio && (
                <p className="text-sm text-slate-600 leading-relaxed mt-1 whitespace-pre-line">
                  {profile.bio}
                </p>
              )}
            </div>
            {/* 공유하기 버튼 */}
            <button
              onClick={handleCopyUrl}
              className="h-9 w-9 rounded-full bg-neutral-200/90 hover:bg-neutral-300/90 transition-colors flex items-center justify-center shrink-0"
              title="링크 복사"
            >
              <Share2 className="h-4 w-4 text-white" />
            </button>
          </div>

          {/* SNS 아이콘들 */}
          {profile.snsUrls && Object.keys(profile.snsUrls).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {Object.entries(profile.snsUrls).map(([platformKey, url]) => {
                if (!url) return null;
                const platform = SNS_PLATFORMS.find(
                  (p) => p.key === platformKey
                );
                if (!platform || !platform.icon) return null;

                return (
                  <button
                    key={platformKey}
                    onClick={() => handleSNSClick(platformKey, url)}
                    className="h-7 w-7 hover:opacity-70 transition-opacity flex items-center justify-center shrink-0"
                  >
                    <div className="relative h-6 w-6">
                      <Image
                        src={platform.icon}
                        alt={platform.label}
                        fill
                        sizes="20px"
                        className="object-contain"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 기본형 레이아웃 (기존 코드)
  return (
    <div className="bg-white mb-4">
      <div className="px-4">
        <div className="flex gap-3 items-center">
          {profile.imageUrl ? (
            <div className="relative w-16 h-16 overflow-hidden rounded-full bg-slate-50 shrink-0">
              <Image
                src={profile.imageUrl}
                alt="profile"
                fill
                sizes="48px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-slate-100 border border-slate-200 shrink-0">
              <User className="h-6 w-6 text-slate-600" />
            </div>
          )}
          <div className="min-w-0 flex-1 flex flex-col justify-center">
            <p className="text-base font-semibold text-slate-900">
              {profile.name}
            </p>
            {profile.bio && (
              <p className="text-sm text-slate-600 leading-relaxed mt-1 whitespace-pre-line">
                {profile.bio}
              </p>
            )}
          </div>
          {/* 공유하기 버튼 */}
          <button
            onClick={handleCopyUrl}
            className="h-9 w-9 rounded-full bg-neutral-200/90 hover:bg-neutral-300/90 transition-colors flex items-center justify-center shrink-0"
            title="링크 복사"
          >
            <Share2 className="h-4 w-4 text-white" />
          </button>
        </div>
        {/* SNS 아이콘들 */}
        {profile.snsUrls && Object.keys(profile.snsUrls).length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {Object.entries(profile.snsUrls).map(([platformKey, url]) => {
              if (!url) return null;
              const platform = SNS_PLATFORMS.find(
                (p) => p.key === platformKey
              );
              if (!platform) return null;

              if (!platform.icon) return null;

              return (
                <button
                  key={platformKey}
                  onClick={() => handleSNSClick(platformKey, url)}
                  className="h-7 w-7 hover:opacity-70 transition-opacity flex items-center justify-center shrink-0"
                >
                  <div className="relative h-6 w-6">
                    <Image
                      src={platform.icon}
                      alt={platform.label}
                      fill
                      sizes="20px"
                      className="object-contain"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
