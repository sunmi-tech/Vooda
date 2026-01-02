import * as React from "react";
import { ChevronDown } from "lucide-react";

export function FilterField({
  title,
  value,
  active,
  onClick,
}: {
  title: string;
  value: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group flex min-w-0 flex-1 items-center justify-between px-6 py-3 text-left",
        "transition",
        active ? "bg-muted/60" : "hover:bg-muted/60",
        "focus:outline-none focus:ring-2 focus:ring-primary/30",
      ].join(" ")}
      aria-expanded={active}
      aria-label={`${title} 선택`}
    >
      <div className="min-w-0">
        <div className="text-xs font-semibold text-foreground/70">{title}</div>
        <div className="mt-0.5 truncate text-sm text-foreground">{value}</div>
      </div>
      <ChevronDown
        className={[
          "ml-3 h-4 w-4 shrink-0 text-foreground/60 transition",
          active ? "rotate-180" : "group-hover:text-foreground/70",
        ].join(" ")}
      />
    </button>
  );
}
