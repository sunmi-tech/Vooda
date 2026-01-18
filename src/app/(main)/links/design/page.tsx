import VerticalDivider from "@/app/_components/ui/VerticalDivider";
import Domain from "./_component/Domain";
import Profile from "./_component/Profile";

export default function LinkDesignPage() {
  return (
    <>
      <div className="relative w-full min-h-screen bg-white">
        <VerticalDivider />

        <div className="absolute left-0 top-0 w-1/2 min-h-full flex flex-col items-center justify-start px-20 pt-24 gap-4 pb-24">
          {/* 새창으로 보기 및 도메인 공유 */}
          <Domain />
          {/* Profile */}
          <Profile value={{ name: "" }} />
          {/* block */}
        </div>

        {/* 오른쪽 */}
        <div className="absolute right-0 top-0 w-1/2 min-h-full flex items-center justify-center">
          오른쪽 영역
        </div>
      </div>
    </>
  );
}
