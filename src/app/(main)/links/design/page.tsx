import VerticalDivider from "@/app/_components/ui/VerticalDivider";
import Domain from "./_component/Domain";

export default function LinkDesignPage() {
  return (
    <>
      <div className="relative w-full bg-white p-12">
        <VerticalDivider />

        <div className="absolute left-0 top-0 w-1/2 h-full flex items-center justify-center px-20">
          {/* 새창으로 보기 및 도메인 공유 */}
          <Domain />
          {/* Profile */}
          {/* block */}
        </div>

        {/* 오른쪽 */}
        <div className="absolute right-0 top-0 w-1/2 h-full flex items-center justify-center">
          오른쪽 영역
        </div>
      </div>
    </>
  );
}
