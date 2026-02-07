"use client";

import { useRef } from "react";
import { X } from "lucide-react";
import Image from "next/image";
import { BlockColor, BlockConfig } from "@/app/(main)/links/design/types/block";
import { getColorValue } from "@/app/(main)/links/design/libs/utils/color";
import ColorPicker from "./ColorPicker";

type LinkEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function LinkEditor({ config, onChange }: LinkEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const imageUrl = reader.result as string;
        onChange({ ...config, linkButtonImage: imageUrl });
      };
      reader.readAsDataURL(file);
    }
    // 같은 파일을 다시 선택할 수 있도록 input value 초기화
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = () => {
    onChange({ ...config, linkButtonImage: undefined });
  };

  return (
    <div className="space-y-4">
      {/* 링크 이름 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          링크 이름
        </label>
        <input
          type="text"
          value={config.linkName || ""}
          onChange={(e) => onChange({ ...config, linkName: e.target.value })}
          placeholder="링크 버튼 텍스트를 입력하세요"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
      </div>

      {/* 링크 URL */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          링크 URL
        </label>
        <input
          type="url"
          value={config.linkUrl || ""}
          onChange={(e) => onChange({ ...config, linkUrl: e.target.value })}
          placeholder="URL 입력"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-slate-400"
        />
      </div>

      {/* 버튼 배경색 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          버튼 배경색
        </label>
        <ColorPicker
          color={config.linkButtonBgColor as BlockColor | string}
          defaultColor="#3b82f6"
          onChange={(color) => onChange({ ...config, linkButtonBgColor: color })}
        />
      </div>

      {/* border 색상 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          Border 색상
        </label>
        <ColorPicker
          color={config.linkButtonBorderColor as BlockColor | string}
          defaultColor="#3b82f6"
          onChange={(color) => onChange({ ...config, linkButtonBorderColor: color })}
        />
      </div>

      {/* 글자색 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          글자색
        </label>
        <ColorPicker
          color={config.linkButtonTextColor as BlockColor | string}
          defaultColor="#ffffff"
          onChange={(color) => onChange({ ...config, linkButtonTextColor: color })}
        />
      </div>

      {/* 버튼 이미지 */}
      <div>
        <label className="mb-2 block text-xs font-medium text-slate-600">
          버튼 이미지
        </label>
        {config.linkButtonImage ? (
          <div className="relative group w-32">
            <div className="relative w-full h-24 rounded-lg border border-slate-200 overflow-hidden bg-slate-50">
              <Image
                src={config.linkButtonImage}
                alt="버튼 이미지"
                fill
                className="object-contain"
              />
            </div>
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10"
              aria-label="이미지 제거"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleImageClick}
            className="w-32 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm text-slate-600 hover:border-slate-400 hover:bg-slate-100 transition cursor-pointer"
          >
            이미지 업로드
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden"
        />
      </div>
    </div>
  );
}
