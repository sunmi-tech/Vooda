import { BlockColor, BlockConfig } from "@/app/(main)/links/design/types/block";
import { getColorValue } from "@/app/(main)/links/design/libs/utils/color";
import { normalizeUrl } from "@/app/(main)/links/design/libs/utils/url";

type LinkPreviewProps = {
  config?: BlockConfig;
};

export default function LinkPreview({ config }: LinkPreviewProps) {
  const linkName = config?.linkName || "링크 버튼";
  const linkUrl = config?.linkUrl || "";

  const bgColor = getColorValue(config?.linkButtonBgColor as BlockColor | string | undefined, "#3b82f6");
  const borderColor = getColorValue(config?.linkButtonBorderColor as BlockColor | string | undefined, "#3b82f6");
  const textColor = getColorValue(config?.linkButtonTextColor as BlockColor | string | undefined, "#ffffff");

  const buttonContent = (
    <div
      className="w-full h-12 rounded-lg flex items-center justify-center font-medium text-sm transition-opacity hover:opacity-90"
      style={{
        backgroundColor: bgColor,
        borderColor: borderColor,
        borderWidth: "1px",
        borderStyle: "solid",
        color: textColor,
      } as React.CSSProperties}
    >
      {linkName}
    </div>
  );

  if (linkUrl) {
    const normalizedUrl = normalizeUrl(linkUrl);
    return (
      <div className="px-4 py-2" data-searchable="true">
        <a
          href={normalizedUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full"
          onClick={(e) => {
            if (linkUrl.startsWith("/")) {
              e.preventDefault();
              window.open(linkUrl, "_blank", "noopener,noreferrer");
            }
          }}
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
