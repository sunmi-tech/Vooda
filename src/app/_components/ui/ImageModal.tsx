"use client";

import { useEffect } from "react";
import Image from "next/image";

type ImageModalProps = {
  open: boolean;
  imageUrl: string;
  alt?: string;
  onClose: () => void;
};

export default function ImageModal({
  open,
  imageUrl,
  alt = "",
  onClose,
}: ImageModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="
          relative z-10
          w-[min(96vw,1100px)]
          h-[min(92vh,720px)]
          overflow-hidden
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button (inside) */}
        <button
          onClick={onClose}
          className="
            absolute right-0 top-0 z-20
            inline-flex h-10 w-10 items-center justify-center
            rounded-full bg-black/50 text-white
            ring-1 ring-white/10
            transition hover:bg-black/70
          "
          aria-label="닫기"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Image area */}
        <div className="relative h-full w-full">
          <Image
            src={imageUrl}
            alt={alt}
            fill
            className="object-contain"
            priority
            unoptimized
            sizes="(max-width: 768px) 96vw, 1100px"
          />
        </div>
      </div>
    </div>
  );
}
