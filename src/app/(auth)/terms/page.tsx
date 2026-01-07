// app/terms/page.tsx
// "글만 있는" 약관 페이지 (실서비스에서 흔한 심플 타입)
// Next.js App Router + Tailwind 가정

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "이용약관 | Vooda",
  description: "Vooda 서비스 이용약관",
};

const LAST_UPDATED = "2026-01-07";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-5 py-12">
        {/* Title */}
        <header className="mb-10">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Vooda 이용약관</h1>
          <p className="mt-2 text-sm text-slate-500">최종 개정일: {LAST_UPDATED}</p>
        </header>

        {/* Body (글만) */}
        <article className="space-y-8 text-[15px] leading-7 text-slate-800">
          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제1조 (목적)</h2>
            <p>
              본 약관은 Vooda(이하 “회사”)가 제공하는 Vooda 서비스(이하 “서비스”)의 이용과 관련하여 회사와 회원 간의 권리,
              의무 및 책임사항, 기타 필요한 사항을 규정함을 목적으로 합니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제2조 (용어의 정의)</h2>
            <p>① “서비스”란 회사가 제공하는 YouTube API 기반의 영상 검색, 채널 검색, 데이터 분석 및 관련 부가 기능을 의미합니다.</p>
            <p>② “회원”이란 본 약관에 동의하고 서비스를 이용하는 자를 의미합니다.</p>
            <p>③ “유료서비스”란 회사가 제공하는 서비스 중 회원이 이용요금을 결제하고 이용하는 구독형 서비스를 의미합니다.</p>
            <p>④ “API Key”란 회원이 Google에서 직접 발급받아 서비스 이용을 위해 입력하는 YouTube Data API Key를 의미합니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제3조 (약관의 효력 및 변경)</h2>
            <p>① 본 약관은 회원이 서비스 이용에 동의함으로써 효력이 발생합니다.</p>
            <p>② 회사는 관련 법령을 위반하지 않는 범위에서 본 약관을 변경할 수 있습니다.</p>
            <p>③ 약관이 변경되는 경우 회사는 적용일자 및 변경 내용을 서비스 화면 또는 공지사항을 통해 사전에 공지합니다.</p>
            <p>④ 회원이 변경된 약관에 동의하지 않는 경우 서비스 이용을 중단하고 이용계약을 해지할 수 있습니다.</p>
            <p>⑤ 변경된 약관 공지 이후에도 서비스를 계속 이용하는 경우 변경 약관에 동의한 것으로 간주합니다.</p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제4조 (서비스의 내용)</h2>
            <p>① 회사가 제공하는 서비스의 내용은 다음과 같습니다.</p>
            <ul className="mt-2 list-disc pl-5">
              <li>YouTube 영상 검색 및 분석 서비스</li>
              <li>YouTube 채널 검색 및 분석 서비스</li>
              <li>트렌드 영상·채널 탐색 기능</li>
              <li>기타 회사가 정하는 부가 서비스</li>
            </ul>
            <p className="mt-2">
              ② 회사는 서비스의 내용, 이용방법, 제공 범위를 변경할 수 있으며, 변경 시 사전에 공지합니다.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제5조 (이용계약의 성립)</h2>
            <p>① 이용계약은 회원이 본 약관에 동의하고 서비스를 이용하는 시점에 성립됩니다.</p>
            <p>② 회사는 다음 각 호에 해당하는 경우 이용을 제한하거나 계약을 해지할 수 있습니다.</p>
            <ul className="mt-2 list-disc pl-5">
              <li>허위 정보를 입력한 경우</li>
              <li>타인의 권리 또는 관련 법령을 침해한 경우</li>
              <li>서비스 운영을 방해하거나 부정한 방법으로 이용한 경우</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-base font-semibold text-slate-900">제6조 (YouTube API 기반 서비스 고지)</h2>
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
