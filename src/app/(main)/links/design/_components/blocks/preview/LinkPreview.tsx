import Image from "next/image";
import { BlockColor, BlockConfig } from "@/app/(main)/links/design/types/block";
import { getColorValue } from "@/app/(main)/links/design/libs/utils/color";
import { normalizeUrl } from "@/app/(main)/links/design/libs/utils/url";

type LinkPreviewProps = {
  config?: BlockConfig;
  blockId?: string;
};

export default function LinkPreview({ config, blockId }: LinkPreviewProps) {
  const linkName = config?.linkName || "링크 버튼";
  const linkUrl = config?.linkUrl || "";

  const bgColor = getColorValue(config?.linkButtonBgColor as BlockColor | string | undefined, "#3b82f6");
  const borderColor = getColorValue(config?.linkButtonBorderColor as BlockColor | string | undefined, "#3b82f6");
  const textColor = getColorValue(config?.linkButtonTextColor as BlockColor | string | undefined, "#ffffff");

  const hasImage = !!config?.linkButtonImage;

  const buttonContent = (
    <div
      className={`w-full rounded-lg flex items-center font-medium text-sm transition-opacity hover:opacity-90 relative ${hasImage ? 'min-h-16 justify-start pl-4 py-2' : 'h-12 justify-center'}`}
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor,
        borderWidth: "1px",
        borderStyle: "solid",
        color: textColor,
      } as React.CSSProperties}
    >
      {hasImage && (
        <div className="relative shrink-0 flex items-center">
          <img
            src={config.linkButtonImage!}
            alt=""
            style={{ 
              display: 'block',
              maxHeight: '80px',
              maxWidth: '80px',
              height: 'auto',
              width: 'auto',
              objectFit: 'contain'
            }}
          />
        </div>
      )}
      {hasImage ? (
        <span className="absolute left-1/2 -translate-x-1/2">{linkName}</span>
      ) : (
        <span>{linkName}</span>
      )}
    </div>
  );

  if (linkUrl && blockId) {
    return (
      <div className="px-4" data-searchable="true">
        <a
          href={`/go/${blockId}`}
          className="block w-full"
        >
          {buttonContent}
        </a>
      </div>
    );
  }

  return (
    <div className="px-4 py-2" data-searchable="true">
      {buttonContent}
    </div>
  );
}
