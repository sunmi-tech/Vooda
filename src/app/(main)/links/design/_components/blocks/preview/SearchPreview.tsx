import { Search } from "lucide-react";

export default function SearchPreview() {
  return (
    <div className="px-4 py-2">
      <div className="relative">
        <input
          type="text"
          placeholder="검색어를 입력하세요"
          className="w-full h-12 rounded-lg border border-slate-200 bg-white px-4 pl-11 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
          readOnly
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
      </div>
    </div>
  );
}
