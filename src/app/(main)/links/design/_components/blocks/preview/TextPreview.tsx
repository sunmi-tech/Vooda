import { BlockConfig } from "@/app/(main)/links/design/types/block";

type TextPreviewProps = {
  config?: BlockConfig;
};

export default function TextPreview({ config }: TextPreviewProps) {
  const textHeading = config?.heading || "";
  const textContent = config?.content || "";

  return (
    <div className="px-4 py-2 space-y-3" data-searchable="true">
      {textHeading && (
        <h3 className="text-base font-semibold text-slate-900">
          {textHeading}
        </h3>
      )}
      {textContent ? (
        <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
          {textContent}
        </p>
      ) : (
        <div className="space-y-2">
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-5/6" />
          <div className="h-3 bg-slate-100 rounded w-4/5" />
        </div>
      )}
    </div>
  );
}
