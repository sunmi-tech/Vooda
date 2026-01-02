import FilterBar from "@/app/_components/FilterBar";
import VideosTable from "./_components/VideosTable";

export default function VideosPage() {
  return (
    <>
      <FilterBar />
      <div className="mx-auto w-full max-w-[1400px] px-4 py-8">
        <VideosTable />
      </div>
    </>
  );
}
