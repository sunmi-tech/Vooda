import SearchPillBar from "@/app/_components/SearchPillBar";
import VideosTable from "./_components/VideosTable";

export default function VideosPage() {
  return (
    <>
      <SearchPillBar />
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8">
        <VideosTable />
      </div>
    </>
  );
}
