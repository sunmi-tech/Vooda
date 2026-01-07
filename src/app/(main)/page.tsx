export default function Home() {
  return (
    <main className="bg-white">
      <section className="mx-auto flex h-[780px] max-w-6xl flex-col items-center justify-center px-6 text-center">
        {/* Title */}
        <div className="space-y-6">
          <h1 className="text-[44px] font-bold tracking-tight leading-[1.06] sm:text-[64px] lg:text-[86px] text-slate-900">
            하루 500원으로
          </h1>

          <h2 className="inline-flex items-center justify-center gap-4 text-[44px] font-extrabold tracking-tight leading-[1.06] sm:text-[64px] lg:text-[86px] text-slate-900">
            남들보다 먼저
          </h2>

          <p className="mx-auto max-w-2xl text-base font-medium text-slate-500 leading-relaxed sm:text-lg">
            조회수 · 채널 · 영상 데이터를 한 번에 검색
          </p>
        </div>

        {/* CTA */}
        <div className="mt-10">
          <button className="rounded-full bg-yellow-300 px-10 py-4 text-base font-bold text-black shadow-sm transition hover:bg-yellow-200 active:scale-[0.99]">
            지금 바로 검색하기
          </button>
        </div>
      </section>
    </main>
  );
}
