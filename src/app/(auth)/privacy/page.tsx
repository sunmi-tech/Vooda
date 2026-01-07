// app/privacy/page.tsx
// terms 페이지와 동일한 "글만 있는" 스타일의 개인정보처리방침 페이지
// Next.js App Router + Tailwind 가정

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보처리방침 | Vooda",
  description: "Vooda 개인정보처리방침",
};

const LAST_UPDATED = "2026-01-07";

// TODO: 실제 운영 이메일로 교체
const SUPPORT_EMAIL = "aseonmi220@gmail.com";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-5 py-12">
        {/* Title */}
        <header className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Vooda 개인정보처리방침</h1>
          <p className="mt-2 text-sm text-slate-500">최종 개정일: {LAST_UPDATED}</p>
        </header>

        {/* Body (글만) */}
        <article className="space-y-8 text-[15px] leading-7 text-slate-800">
          <section className="space-y-2">
            <p>
              Vooda(이하 “회사”)는 「개인정보 보호법」 등 관련 법령을 준수하며, 이용자의 개인정보를 보호하기 위하여
              다음과 같은 개인정보처리방침을 수립·공개합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">1. 수집하는 개인정보 항목</h2>

            <p className="font-medium text-slate-900">① 소셜 로그인 시</p>

            <p className="font-medium text-slate-900">- Google 로그인</p>
            <ul className="list-disc pl-5">
              <li>이메일 주소</li>
              <li>이름</li>
              <li>프로필 이미지(URL)</li>
            </ul>

            <p className="mt-2 font-medium text-slate-900">- Kakao 로그인</p>
            <ul className="list-disc pl-5">
              <li>이메일 주소</li>
              <li>닉네임</li>
              <li>프로필 이미지(URL)</li>
            </ul>

            <p className="text-sm text-slate-600">
              ※ 비밀번호, 주민등록번호, 카드정보 등 민감정보는 수집하지 않습니다.
            </p>

            <p className="mt-4 font-medium text-slate-900">② 서비스 이용 과정에서 자동 수집되는 정보</p>
            <ul className="list-disc pl-5">
              <li>서비스 이용 기록</li>
              <li>접속 로그</li>
              <li>IP 주소</li>
              <li>브라우저 및 기기 정보</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">2. 개인정보 수집 목적</h2>
            <p>회사는 수집한 개인정보를 다음 목적을 위해 이용합니다.</p>
            <ul className="list-disc pl-5">
              <li>회원 식별 및 로그인 처리</li>
              <li>서비스 제공 및 이용 이력 관리</li>
              <li>유료 서비스 결제 확인 및 이용 관리</li>
              <li>고객 문의 대응</li>
              <li>서비스 품질 개선 및 통계 분석</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">3. 개인정보 보유 및 이용 기간</h2>
            <p>회사는 원칙적으로 회원 탈퇴 시까지 개인정보를 보유·이용합니다.</p>
            <p>단, 관계 법령에 따라 보존이 필요한 경우 해당 기간 동안 보관합니다.</p>

            <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="w-1/2 px-3 py-2 text-left font-medium">보관 항목</th>
                    <th className="w-1/4 px-3 py-2 text-left font-medium">보관 기간</th>
                    <th className="w-1/4 px-3 py-2 text-left font-medium">근거 법령</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-3 py-2">계약 또는 결제 기록</td>
                    <td className="px-3 py-2">5년</td>
                    <td className="px-3 py-2">전자상거래법</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">서비스 이용 기록</td>
                    <td className="px-3 py-2">3개월</td>
                    <td className="px-3 py-2">통신비밀보호법</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">4. 개인정보의 제3자 제공</h2>
            <p>회사는 이용자의 개인정보를 원칙적으로 외부에 제공하지 않습니다.</p>
            <p>다만, 다음의 경우에는 예외로 합니다.</p>
            <ul className="list-disc pl-5">
              <li>이용자가 사전에 동의한 경우</li>
              <li>법령에 의해 요구되는 경우</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">5. 개인정보 처리 위탁</h2>
            <p>회사는 원활한 서비스 제공을 위해 다음과 같이 개인정보 처리 업무를 위탁할 수 있습니다.</p>

            <div className="mt-3 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="w-1/2 px-3 py-2 text-left font-medium">수탁업체</th>
                    <th className="w-1/2 px-3 py-2 text-left font-medium">위탁 내용</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-3 py-2">Google LLC</td>
                    <td className="px-3 py-2">Google 소셜 로그인</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">Kakao Corp.</td>
                    <td className="px-3 py-2">Kakao 소셜 로그인</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">결제대행사(PG사)</td>
                    <td className="px-3 py-2">유료 결제 처리</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-sm text-slate-600">
              ※ 결제 과정에서 카드정보 등 결제정보는 회사가 직접 저장하거나 처리하지 않습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">6. 이용자의 권리 및 행사 방법</h2>
            <p>이용자는 언제든지 다음과 같은 권리를 행사할 수 있습니다.</p>
            <ul className="list-disc pl-5">
              <li>개인정보 열람, 수정, 삭제 요청</li>
              <li>개인정보 처리 정지 요청</li>
              <li>회원 탈퇴를 통한 개인정보 삭제</li>
            </ul>
            <p>요청은 서비스 내 설정 또는 아래 문의처를 통해 가능합니다.</p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">7. 개인정보 보호를 위한 조치</h2>
            <p>회사는 개인정보 보호를 위해 다음과 같은 조치를 취하고 있습니다.</p>
            <ul className="list-disc pl-5">
              <li>개인정보 접근 권한 최소화</li>
              <li>외부 인증 서비스(Google, Kakao) 이용</li>
              <li>개인정보 처리 시스템 접근 통제</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">8. 개인정보 보호책임자 및 문의처</h2>
            <p>개인정보 관련 문의는 아래 이메일로 접수해 주세요.</p>
            <p>
              문의 이메일:{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="font-medium text-slate-900 underline underline-offset-4"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">9. 개인정보처리방침의 변경</h2>
            <p>
              본 개인정보처리방침은 법령 또는 서비스 변경에 따라 수정될 수 있으며, 변경 시 서비스 내 공지를 통해 안내합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">부칙</h2>
            <p>본 방침은 2026년 1월 7일 부터 시행합니다.</p>
          </section>
        </article>
      </div>
    </main>
  );
}
