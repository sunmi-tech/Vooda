import Image from "next/image";
import { User } from "lucide-react";

type AvatarProps = {
  imageUrl?: string | null;
};

export default function Avatar({ imageUrl }: AvatarProps) {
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
