import Image from "next/image";
import { Phone, Mail, Globe } from "lucide-react";
import { SNSPlatform } from "@/app/(main)/links/design/types/profile";

type SNSIconProps = {
  platform: {
    key: SNSPlatform;
    icon?: string;
    label: string;
    isPhone?: boolean;
    isEmail?: boolean;
    isHomepage?: boolean;
  };
  size?: "sm" | "md" | "lg";
};

const sizeMap = {
  sm: { container: "h-6 w-6", icon: "h-3 w-3", sizes: "24px" },
  md: { container: "h-10 w-10", icon: "h-6 w-6", sizes: "40px" },
  lg: { container: "h-12 w-12", icon: "h-6 w-6", sizes: "48px" },
};

export default function SNSIcon({ platform, size = "md" }: SNSIconProps) {
  const { container, icon: iconSize, sizes: imageSizes } = sizeMap[size];

  return (
    <div className={`relative ${container} flex items-center justify-center`}>
      {platform.isPhone ? (
        <Phone className={iconSize + " text-slate-600"} />
      ) : platform.isEmail ? (
        <Mail className={iconSize + " text-slate-600"} />
      ) : platform.isHomepage ? (
        <Globe className={iconSize + " text-slate-600"} />
      ) : platform.icon ? (
        <Image
          src={platform.icon}
          alt={platform.label}
          fill
          sizes={imageSizes}
          className="object-contain p-2"
        />
      ) : null}
    </div>
  );
}
