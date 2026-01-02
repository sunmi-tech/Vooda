export function Badge({
  on,
  onText = "있음",
  offText = "없음",
}: {
  on: boolean;
  onText?: string;
  offText?: string;
}) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ring-1",
        on
          ? "bg-primary/10 text-primary ring-primary/20"
          : "bg-slate-50 text-slate-600 ring-slate-200",
      ].join(" ")}
    >
      {on ? onText : offText}
    </span>
  );
}

