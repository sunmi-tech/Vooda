import { BlockConfig } from "@/app/(main)/links/design/types/block";

type SearchEditorProps = {
  config: BlockConfig;
  onChange: (config: BlockConfig) => void;
};

export default function SearchEditor({ config, onChange }: SearchEditorProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
        <p className="text-sm text-blue-900">
          <span className="font-semibold">제목으로 검색 가능합니다.</span>
          <br />
          <span className="text-xs text-blue-700 mt-1 block">
            검색어를 입력하면 페이지 내의 블록 제목과 일치하는 항목으로 자동으로 스크롤됩니다.
          </span>
        </p>
      </div>
    </div>
  );
}
