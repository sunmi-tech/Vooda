import Link from "next/link";

export default function FeatureCard({
  tone,
  title,
  desc,
  cta,
  href,
  mock,
  hoverContent,
  className = "",
}: {
  tone: "indigo" | "blue" | "slate" | "purple" | "emerald" | "amber" | "lightGray";
  title: string;
  desc: string;
  cta: string;
  href: string;
  mock: React.ReactNode;
  hoverContent?: React.ReactNode;
  className?: string;
}) {
  const toneMap: Record<typeof tone, string> = {
    indigo: "bg-indigo-100",
    blue: "bg-blue-100",
    slate: "bg-slate-100",
    purple: "bg-purple-100",
    emerald: "bg-emerald-100",
    amber: "bg-amber-100",
    lightGray: "bg-[#F5F6F8]",
  };

  return (
    <Link
      href={href}
      aria-label={`${cta} 이동`}
      className={[
        "group relative overflow-hidden rounded-2xl sm:rounded-[28px] p-4 sm:p-6 md:p-7 transition hover:scale-[1.02] cursor-pointer flex flex-col border-2 border-transparent",
        hoverContent && "hover:border-slate-900",
        toneMap[tone],
        className,
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h4 className="text-lg sm:text-xl font-semibold text-slate-900">{title}</h4>
          <p className="mt-1.5 sm:mt-2 text-sm sm:text-base font-normal text-slate-600">
            {desc}
          </p>
        </div>

        {/* Arrow button (이미지 느낌) */}
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/70 shadow-sm ring-1 ring-black/5">
          <span className="text-xl leading-none text-slate-700">→</span>
        </div>
      </div>

      <div className="mt-auto pt-6 sm:pt-8">{mock}</div>

      {/* Hover overlay */}
      {hoverContent && (
        <div className="absolute inset-0 bg-slate-900 text-white p-6 sm:p-7 flex flex-col opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          {hoverContent}
        </div>
      )}
    </Link>
  );
}
