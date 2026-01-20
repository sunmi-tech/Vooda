import { BlockConfig } from "@/app/(main)/links/design/types/block";

type DividerPreviewProps = {
  config?: BlockConfig;
};

export default function DividerPreview({ config }: DividerPreviewProps) {
  const lineStyle = config?.lineStyle || "solid";
  const lineColor = config?.lineColor || "#e2e8f0";
  const lineWidth = config?.lineWidth || 1;
  const spacing = config?.spacing || 16;
  
  const getBorderStyle = () => {
    if (lineStyle === "none") return "none";
    if (lineStyle === "dashed") return "dashed";
    if (lineStyle === "dotted") return "dotted";
    return "solid";
  };

  return (
    <div style={{ paddingTop: `${spacing}px`, paddingBottom: `${spacing}px` }}>
      <div className="px-4">
        {lineStyle !== "none" && (
          <div
            style={{
              height: `${lineWidth}px`,
              backgroundColor: lineColor,
              borderStyle: getBorderStyle(),
              borderWidth: lineStyle === "dashed" || lineStyle === "dotted" ? `0 0 ${lineWidth}px 0` : "0",
              borderColor: lineColor,
            }}
          />
        )}
      </div>
    </div>
  );
}
