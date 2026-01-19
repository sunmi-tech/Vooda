/* 아이콘 버튼 컴포넌트 */
export default function ActionButton({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={[
        "flex h-9 w-9 items-center justify-center rounded-md transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-offset-2",
        "text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus:ring-slate-300",
      ].join(" ")}
    >
      <span className="flex items-center justify-center h-4 w-4">
        {children}
      </span>
    </button>
  );
}
  