import { Trash2 } from "lucide-react";

type DeleteButtonProps = {
  onClick: () => void;
};

export default function DeleteButton({ onClick }: DeleteButtonProps) {
  return (
    <div className="absolute top-6 right-8 z-10">
      <button
        onClick={onClick}
        aria-label="링크 삭제"
        className="p-2 text-slate-500 transition-colors hover:text-red-600 hover:bg-red-50 hover:border-red-200 rounded"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  );
}
