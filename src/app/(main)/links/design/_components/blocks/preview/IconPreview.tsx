export default function IconPreview() {
  return (
    <div className="px-4 py-2">
      <div className="flex gap-3 justify-center">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center"
          >
            <span className="text-emerald-600 text-xs">SNS</span>
          </div>
        ))}
      </div>
    </div>
  );
}
