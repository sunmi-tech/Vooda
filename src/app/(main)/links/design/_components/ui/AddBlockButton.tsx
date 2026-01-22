type AddBlockButtonProps = {
  onClick: () => void;
};

export default function AddBlockButton({ onClick }: AddBlockButtonProps) {
  return (
    <button
      onClick={onClick}
      className="sticky bottom-5 self-end mr-3 h-14 w-14 rounded-full bg-slate-900 text-white shadow-lg hover:bg-slate-800 transition-colors flex items-center justify-center text-2xl font-light z-50"
      aria-label="블록 추가"
    >
      +
    </button>
  );
}
