import Image from "next/image";
import { User, Phone, Mail, Globe } from "lucide-react";
import { ProfileValue } from "@/app/(main)/links/design/types/profile";
import { SNS_PLATFORMS } from "@/app/(main)/links/design/libs/constants/profile";

type ProfilePreviewProps = {
  profile: ProfileValue;
};

export default function ProfilePreview({ profile }: ProfilePreviewProps) {
  return (
    <div className="bg-white border-b border-slate-100">
      <div className="px-4 py-4">
        <div className="flex items-start gap-3">
          {profile.imageUrl ? (
            <div className="relative w-12 h-12 overflow-hidden rounded-md border border-slate-200 bg-slate-100 shrink-0">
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
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900">
              {profile.name || "페이지명"}
            </p>
            {profile.bio && (
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                {profile.bio}
              </p>
            )}
          </div>
        </div>
        {/* SNS 아이콘들 */}
        {profile.snsUrls && Object.keys(profile.snsUrls).length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3 justify-center">
            {Object.entries(profile.snsUrls).map(([platformKey, url]) => {
              if (!url) return null;
              const platform = SNS_PLATFORMS.find(
                (p) => p.key === platformKey
              );
              if (!platform) return null;
              
              const handleClick = () => {
                if (platformKey === "phone") {
                  window.open(`tel:${url}`, "_self");
                } else if (platformKey === "email") {
                  window.open(`mailto:${url}`, "_self");
                } else {
                  window.open(url, "_blank");
                }
              };

              return (
                <button
                  key={platformKey}
                  onClick={handleClick}
                  className="h-6 w-6 hover:opacity-70 transition-opacity flex items-center justify-center shrink-0"
                >
                  {platform.isPhone ? (
                    <Phone className="h-3 w-3 text-slate-600" />
                  ) : platform.isEmail ? (
                    <Mail className="h-3 w-3 text-slate-600" />
                  ) : platform.isHomepage ? (
                    <Globe className="h-3 w-3 text-slate-600" />
                  ) : platform.icon ? (
                    <div className="relative h-3 w-3">
                      <Image
                        src={platform.icon}
                        alt={platform.label}
                        fill
                        sizes="20px"
                        className="object-contain"
                      />
                    </div>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
