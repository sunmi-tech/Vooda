import * as React from "react";

export function FilterMenuItem({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm",
        active ? "bg-primary/10" : "hover:bg-muted/60",
        "focus:outline-none focus:ring-2 focus:ring-primary/30",
      ].join(" ")}
    >
      <span>{children}</span>
      {active ? (
        <span className="text-xs font-semibold text-primary">선택</span>
      ) : null}
    </button>
  );
}
