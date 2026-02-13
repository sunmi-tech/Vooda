import Link from "next/link";

function Divider({ mobile = false }: { mobile?: boolean }) {
  return (
    <span
      className={`
        ${mobile ? "sm:hidden" : "hidden sm:inline-block"}
        mx-2
        h-2
        w-px
        shrink-0
        bg-[#B5B5B5]
        self-center
      `}
      aria-hidden="true"
    />
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#4E4E4E] text-xs text-[#E5E5E5]">
      {/* 상단 사업자 정보 */}
      <div className="px-4 sm:px-6 pt-5 pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
          {/* 왼쪽: 사업자 정보 */}
          <div className="min-w-0 text-[11px] leading-relaxed text-[#CFCFCF]">
            {/* 1행 */}
            <p className="break-words flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-0">
              <span className="text-[#E5E5E5] mr-2 font-bold text-[13px]">
                VoodaLabs
              </span>

              {/* 모바일 */}
              <span className="sm:hidden">대표: 안선미</span>
              <span className="sm:hidden">
                사업자등록번호: 516-29-02009
              </span>

              {/* PC */}
              <span className="hidden sm:inline">대표: 안선미</span>
              <Divider />
              <span className="hidden sm:inline">
                사업자등록번호: 516-29-02009
              </span>
              <Divider />
              <span>통신판매업 신고 : 2026-서울금천-0310</span>
            </p>

            {/* 2행 */}
            <p className="break-words flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-0 mt-0.5">
              <span>서울시 금천구 금하로 23가길 11 302호</span>

              <Divider />

              {/* 문의 */}
              <span className="flex flex-wrap items-center">
                <span>문의:</span>

                <a
                  href="tel:07088218888"
                  className="ml-2 text-[#E5E5E5] hover:text-white transition-colors"
                >
                  070-8821-8888
                </a>

                {/* 모바일 divider */}
                <Divider mobile />

                {/* PC divider */}
                <Divider />

                <a
                  href="mailto:aseonmi220@gmail.com"
                  className="text-[#E5E5E5] hover:text-white transition-colors"
                >
                  aseonmi220@gmail.com
                </a>
              </span>
            </p>
          </div>

          {/* 오른쪽: 링크 */}
          <ul className="flex flex-row items-center gap-2 sm:gap-4 shrink-0">
            <li>
              <Link
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex items-center justify-center
                  rounded-full px-3 py-1.5
                  bg-white/10 hover:bg-white/15
                  text-[#F3F3F3] hover:text-white
                  transition-colors
                  sm:bg-transparent sm:px-0 sm:py-0 sm:rounded-none
                "
              >
                이용약관
              </Link>
            </li>

            <li>
              <Link
                href="/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex items-center justify-center
                  rounded-full px-3 py-1.5
                  bg-white/15 hover:bg-white/20
                  font-semibold
                  text-white
                  transition-colors
                  sm:bg-transparent sm:px-0 sm:py-0 sm:rounded-none
                "
              >
                개인정보처리방침
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* 하단 영역 */}
      <div className="px-4 sm:px-6 pb-4 sm:pb-6">
        <p className="text-center sm:text-left text-[#CFCFCF]">
          © 2026 Vooda. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
