"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";

export default function Share() {
    const [visible, setVisible] = useState(true);

    if (!visible) return null;

    return (
        <div className="relative flex flex-col items-center justify-center gap-4 cursor-pointer">
            <button
                type="button"
                onClick={() => setVisible(false)}
                className="absolute -right-4 -top-4 flex items-center justify-center text-black focus:outline-none z-10"
                aria-label="닫기"
            >
                <X className="h-5 w-5 cursor-pointer" />
            </button>
            <span className="share-sway inline-block origin-bottom">
                <Image src="/gift.png" alt="share" width={100} height={100} />
            </span>
            <p className="px-8 py-4 rounded-full bg-gradient-to-r from-rose-400 to-pink-500 text-white text-[14px] font-semibold shadow-sm">
                공유만 하면 1달 무료
            </p>
        </div>
    );
}