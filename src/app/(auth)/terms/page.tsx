// app/terms/page.tsx
// "글만 있는" 약관 페이지 (실서비스에서 흔한 심플 타입)
// Next.js App Router + Tailwind 가정

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "이용약관 | Vooda",
  description: "Vooda 서비스 이용약관",
};

const LAST_UPDATED = "2026-02-13";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-5 py-12">
        {/* Title */}
        <header className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">서비스 이용약관</h1>
          <p className="mt-2 text-sm text-slate-500">최종 개정일: {LAST_UPDATED}</p>
        </header>

        {/* Body (글만) */}
        <article className="space-y-8 text-[15px] leading-7 text-slate-800">
          <section>
            <h1 className="text-[22px] font-semibold text-slate-900 mb-2">제1조 (목적)</h1>
            <p>
              vooda 이용약관은 (이하 “약관”이라 함)은 부다랩스(이하 “회사”라 함)가 제공하는 서비스와 
              관련하여 회사와 이용 고객 (또는 회원)간의 서비스 이용 조건 및 절차, 권리, 의무 및 책임사항, 기타
              필요한 사항을 규정함을 목적으로 합니다. 
            </p>
          </section>

          <section>
            <h1 className="text-[22px] font-semibold text-slate-900 mb-2">제2조 (용어의 정의)</h1>
            <p>
              본 약관에서 사용하는 용어의 정의는 다음과 같습니다. 정의되지 않은 용어에 대한 해석은 과계법령 및 
              서비스 별 안내에서 정하는 바에 따릅니다.<br /><br />

              <ul className="list-disc pl-5">
                <li>“서비스”란 회사가 제공하는 “vooda” 웹 서비스와 웹 어플리케이션을 말하며, 이와 함께 회사가 제공하는 모든 제반 기능을 말합니다.</li>
                <li>“회원”이란 서비스 이용약관에 따라 회사와 이용계약을 체결하고 회사에서 제공하는 서비스를 이용하는 자를 말합니다.</li>
                <li>“회원정보”란 회사의 서비스를 이용하기 위해 회사가 정한 필수 내지 선택 입력 정보로서 서비스 내 
                  설정 화면을 통해 정보 확인, 변경 처리 등을 회원이 직접 관리할 수 있는 개인정보를 의미합니다.
                </li>
                <li>“개시물”이란 회원이 회사가 제공하는 서비스에 등록하는 부호 (URL 포함), 문자, 이미지(사진 포함), 파일 등 일체의 정보를 말합니다.</li>
                <li>“API Key”란 회원이 Google에서 직접 발급받아 서비스 이용을 위해 입력하는 YouTube Data API Key를 의미합니다.</li>
                <li>“유료서비스”란 회사가 제공하는 서비스 중 회원이 이용요금을 결제하고 이용하는 구독형 서비스를 의미합니다.</li>
                <li>“맴버십 회원”이란 유료 서비스를 이용 중인 회원을 의미합니다. 회사는 회원과 맴버십 회원에게 제공하는 서비스에 차별을 두어 제공할 수 있습니다.</li>
                <li>“정기구독”이란 회원이 유료 서비스를 이용하기 위해 미리 등록한 결제 수단을 통하여 월 단위로 이용 요금이 정기적으로 결제되고,
                  이용 기간이 자동 갱신되는 유료 서비스 방식을 말합니다.
                </li>
                <li>“구독해지”란 회원이 정기 구독을 통한 유료 서비스의 이용을 중단하는 것을 의미합니다. 구독해지에 따른 환불은 본 이용약관의 규정에 따릅니다.</li>
              </ul>
            </p>
          </section>

          <section>
            <h1 className="text-[22px] font-semibold text-slate-900 mb-2">제3조 (약관의 효력 및 변경)</h1>
            <p>① 본 약관은 회원이 서비스 이용에 동의함으로써 효력이 발생합니다.</p>
            <p>② 회사는 관련 법령을 위반하지 않는 범위에서 본 약관을 변경할 수 있습니다.</p>
            <p>③ 약관이 변경되는 경우, 개정 약관의 적용 일자와 개정이유를 명시하여 현행 약관과 함께 적용일자 7일 전부터 전일까지
              제 1항의 동의 과정을 거쳐 공지합니다.</p>
            <p>④ 회원이 변경된 약관에 동의하지 않는 경우 서비스 이용을 중단하고 이용계약을 해지할 수 있습니다.</p>
            <p>⑤ 변경된 약관 공지 이후에도 서비스를 계속 이용하는 경우 변경 약관에 동의한 것으로 간주합니다.</p>
            <p>⑥ 본 약관에 동의하는 것은 서비스를 정기적으로 방문하여 약관의 변경사항을 확인하는 것에 동의함을 의미합니다. 
              변경된 약관에 대한 정보를 알지 못하여 발생하는 회원의 피해에 대하여 회사는 책임을 지지 않습니다.
            </p>
          </section>

          <section>
            <h1 className="text-[22px] font-semibold text-slate-900 mb-2">제4조 (약관 외 준칙과 해석)</h1>
            <p>
              ① 본 약관에 명시되지 않은 사항에 대해서는 관련법령 또는 회사가 정한 서비스의 세부이용지침 등의 규정에 따릅니다.
            </p>
            <p>② 본 약관의 내용 해석상의 이견이 있을 경우에는 일반상관습에서 따르기도 합니다.</p>
          </section>

          <section>
            <h1 className="text-[22px] font-semibold text-slate-900 mb-2">제5조 (이용계약의 성립)</h1>
            <p>① 이용계약은 회원이 본 약관에 동의하고 서비스를 이용하는 시점에 성립됩니다.</p>
            <p>② 회사는 다음 각 호에 해당하는 경우 이용을 제한하거나 계약을 해지할 수 있습니다.</p>
            <ul className="mt-2 list-disc pl-5">
              <li>허위 정보를 입력한 경우</li>
              <li>타인의 권리 또는 관련 법령을 침해한 경우</li>
              <li>형법에서 규정한 범죄 혹은 미풍약속을 저해하는 부적절한 행위를 할 우려가 있는 등
                서비스를 정상적으로 이용할 수 없다고 합리적으로 판단되는 경우
              </li>
              
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제6조 (서비스 내용)</h2>
            <p>① 본 서비스는 YouTube API를 활용하여 공개된 데이터를 분석·제공하는 서비스입니다.</p>
            <p>② 본 서비스는 Google LLC 또는 YouTube와 제휴, 승인, 보증을 받은 서비스가 아닙니다.</p>
            <p>③ YouTube API 정책 변경, 서비스 제한, 쿼터 변경 등에 따라 서비스 내용이 변경되거나 중단될 수 있습니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제7조 (API Key의 제공 및 책임)</h2>
            <p>① 회원은 서비스 이용을 위해 본인의 YouTube Data API Key를 직접 발급받아 입력하여야 합니다.</p>
            <p>② API Key의 발급, 관리, 사용 및 그로 인해 발생하는 모든 책임은 회원 본인에게 있습니다.</p>
            <p>
              ③ 회사는 회원의 API Key 사용으로 인해 발생하는 쿼터 초과, 사용 제한, 계정 정지, 손해 등에 대하여 어떠한 책임도
              부담하지 않습니다.
            </p>
            <p>④ 회원은 API Key를 타인에게 공유하거나 부정하게 사용해서는 안 됩니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제8조 (유료서비스 및 이용요금)</h2>
            <p>① 회사는 일부 서비스를 유료 구독 형태로 제공합니다.</p>
            <p>② 유료서비스의 이용요금, 결제 주기, 제공 범위는 서비스 화면 또는 결제 페이지에 표시된 내용을 따릅니다.</p>
            <p>③ 유료서비스는 정기 구독 방식으로 제공되며, 별도의 해지 신청이 없는 한 자동으로 갱신됩니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제9조 (결제 및 구독 해지)</h2>
            <p>① 회원은 회사가 제공하는 결제 수단을 통해 유료서비스를 결제할 수 있습니다.</p>
            <p>② 회원은 언제든지 다음 결제일 이전에 구독을 해지할 수 있으며, 해지 시 다음 결제일부터 요금이 청구되지 않습니다.</p>
            <p>③ 결제 완료 후 이미 제공된 서비스에 대해서는 원칙적으로 환불되지 않습니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제10조 (환불 정책)</h2>
            <p>① 결제 완료 후 서비스가 개시된 경우 원칙적으로 환불이 불가합니다.</p>
            <p>② 단, 회사의 귀책 사유로 서비스를 정상적으로 이용할 수 없는 경우에는 예외적으로 환불이 이루어질 수 있습니다.</p>
            <p>③ 환불이 필요한 경우 회사는 결제 수단과 동일한 방법으로 환불합니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제11조 (서비스의 중단)</h2>
            <p>① 회사는 다음 각 호의 사유가 발생한 경우 서비스 제공을 일시적으로 중단할 수 있습니다.</p>
            <ul className="mt-2 list-disc pl-5">
              <li>시스템 점검 또는 유지보수</li>
              <li>YouTube API 장애 또는 정책 변경</li>
              <li>기타 불가항력적인 사유</li>
            </ul>
            <p className="mt-2">
              ② 서비스 중단으로 인해 발생한 손해에 대하여 회사는 고의 또는 중대한 과실이 없는 한 책임을 부담하지 않습니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제12조 (면책조항)</h2>
            <p>① 회사는 서비스에서 제공하는 데이터의 정확성, 완전성, 실시간성을 보장하지 않습니다.</p>
            <p>② 회사는 회원의 서비스 이용 결과에 대한 기대효과를 보장하지 않습니다.</p>
            <p>③ 회사는 회원의 귀책 사유로 발생한 손해에 대해 책임을 부담하지 않습니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제13조 (지식재산권)</h2>
            <p>① 서비스 및 서비스 내 제공되는 콘텐츠에 대한 저작권 및 지식재산권은 회사에 귀속됩니다.</p>
            <p>② 회원은 회사의 사전 동의 없이 이를 복제, 배포, 상업적으로 이용할 수 없습니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제14조 (분쟁 해결 및 관할)</h2>
            <p>① 회사와 회원 간 발생한 분쟁은 상호 협의하여 해결함을 원칙으로 합니다.</p>
            <p>② 협의가 이루어지지 않을 경우 대한민국 법을 준거법으로 하며, 관할 법원은 회사의 본점 소재지를 따릅니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">부칙</h2>
            <p>본 약관은 2026년 1월 7일 부터 시행합니다.</p>
          </section>
        </article>
      </div>
    </main>
  );
}
