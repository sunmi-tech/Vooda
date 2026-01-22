import { Save } from "lucide-react";

type SaveButtonProps = {
  onClick: () => void;
};

export default function SaveButton({ onClick }: SaveButtonProps) {
  return (
    <div className="absolute top-6 right-20 z-10">
      <button
        onClick={onClick}
        aria-label="저장"
        className="p-2 text-slate-500 transition-colors hover:text-blue-600 hover:bg-blue-50 hover:border-blue-200"
      >
        <Save className="w-5 h-5" />
      </button>
    </div>
  );
}
