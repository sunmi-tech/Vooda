import { RotateCcw } from "lucide-react";

type ResetButtonProps = {
  onClick: () => void;
};

export default function ResetButton({ onClick }: ResetButtonProps) {
  return (
    <div className="absolute top-6 right-6 z-10">
      <button
        onClick={onClick}
        aria-label="전체 초기화"
        className="p-2 rounded-lg border border-slate-200 shadow-sm text-slate-500 transition-colors hover:text-red-600 hover:bg-red-50 hover:border-red-200"
      >
        <RotateCcw className="w-5 h-5" />
      </button>
    </div>
  );
}
