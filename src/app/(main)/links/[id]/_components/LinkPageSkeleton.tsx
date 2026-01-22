export default function LinkPageSkeleton() {
    return (
        <div className="w-full max-w-md mx-auto px-4 animate-pulse">
            {/* 프로필 영역 */}
            <div className="flex flex-col items-center mb-8">
                <div className="w-20 h-20 rounded-full bg-slate-200 mb-4" />
                <div className="h-4 w-32 bg-slate-200 rounded mb-2" />
                <div className="h-3 w-48 bg-slate-100 rounded" />
            </div>

            {/* 링크 블록들 */}
            <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div
                        key={i}
                        className="h-12 rounded-xl bg-slate-100"
                    />
                ))}
            </div>
        </div>
    );
}
