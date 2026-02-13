import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보처리방침 | Vooda",
  description: "Vooda 개인정보처리방침",
};

const LAST_UPDATED = "2026-02-13";

// TODO: 실제 운영 이메일로 교체
const SUPPORT_EMAIL = "aseonmi220@gmail.com";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-5 py-12">
        {/* Title */}
        <header className="mb-10">
          <h1 className="text-[28px] font-semibold tracking-tight text-slate-900">Vooda 개인정보처리방침</h1>
          <p className="mt-2 text-sm text-slate-500">최종 개정일: {LAST_UPDATED}</p>
        </header>

        {/* Body (글만) */}
        <article className="space-y-10 text-[15px] leading-7 text-slate-800">
          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">1. 개인정보처리방침이란?</h1>
            <p>
              부다랩스(이하 “회사”라 함)는 회원의 개인정보보호를 매우 중요시하며, 이용자가 회사의 Vooda(https://vooda.co.kr/) 서비스(이하 “서비스”라 함)를 이용함과 동시에 온라인상에서 회사에 제공한 개인정보가 보호 받을 수 있도록 최선을 다하고 있습니다.
              이에 회사는 정보통신망 이용촉진 및 정보보호 등에 관한 법률, 개인정보보호법 등 정보통신제공자가 준수하여야 할 관련 법규상의 개인정보보호 규정을 준수하고 있습니다.<br /><br />
              회사는 아래와 같이 개인정보처리방침을 명시하여 회원이 회사에 제공한 개인정보가 어떠한 용도와 방식으로 이용되고 있으며 개인정보보호를 위해 어떠한 조치를 취하는지 알려드립니다.<br /><br />
              회사의 서비스 개인정보처리방침은 정부의 법률 및 지침의 변경과 당사의 약관 및 내부 정책에 따라 변경될 수 있으며 이를 개정하는 경우 회사는 변경사항에 대하여 즉시 서비스 화면에 게시합니다.<br /><br />
              부다랩스의 개인정보처리방침은 다음과 같은 내용을 담고 있습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">2. 개인정보의 처리 목적</h1>
            <p>회사는 다음의 목적을 위하여 개인정보를 처리합니다. 처리하고 있는 개인정보는 다음의
              목적 외의 용도로는 이용되지 않으며, 이용 목적이 변경되는 경우에는  ｢개인정보 보호법｣ 제 18조에
              따라 별도의 동의를 받는 등 필요한 조치를 이행할 예정입니다.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <h2 className="text-[16px] font-semibold text-slate-900">1. 회원 가입 및 관리</h2>
                <p>회원가입 의사 확인, 회원제 서비스 제공에 따른 본인 식별·인증, 회원자격 유지·관리,
                  서비스 부정이용 방지, 14세 미만 아동의 개인정보 처리 시 법정대리인의 동의 여부 확인,
                  각종 고지·통지, 고충처리 목적으로 개인정보를 처리합니다.
                </p>
              </li>
              <li>
                <h2 className="text-[16px] font-semibold text-slate-900">2. 고객 문의 처리</h2>
                <p>민원인의 신원 확인, 민원사항 확인, 사실조사를 위한 연락 통지, 처리결과 통보의
                  목적으로 개인정보를 처리합니다.
                </p>
              </li>
              <li>
                <h2 className="text-[16px] font-semibold text-slate-900">3. 서비스 품질 개선 및 분석</h2>
                <p>서비스 이용에 대한 분석, 인구통계학적 분석 및 서비스 개선을
                  목적으로 개인정보를 처리합니다.
                </p>
              </li>
              <li>
                <h2 className="text-[16px] font-semibold text-slate-900">4. 마케팅 광고에의 활용</h2>
                <p>신규 서비스(제품) 개발 및 맞춤 서비스 제공, 이벤트 및 광고성 정보 제공 및 참여기회 제공, 인구통계학적 특성에 따른 서비스 제공 및 광고 게재, 서비스의 유효성 확인, 접속빈도 파악 또는 회원의 서비스 이용에 대한 통계
                  의 목적으로 개인정보를 처리합니다.
                </p>
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">3. 처리하는 개인정보의 항목</h1>
            <p>회사는 회원가입 시 또는 서비스 이용 과정에서 홈페이지를 통해 회사는 아래와 같이 서비스 제공을 위해 필요한 최소한의 개인정보를 수집하고 있습니다.</p>

            <p className="text-[16px] font-semibold text-slate-900">① 소셜 로그인 시</p>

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

            <p className="text-[16px] font-semibold text-slate-900">②정기결제 시</p>

            <ul className="list-disc pl-5">
              <li>빌링키(결제식별정보)</li>
            </ul>

            <p className="text-sm text-slate-600">
              ※ 비밀번호, 주민등록번호, 카드정보 등 민감정보는 수집하지 않습니다.
            </p>

            <p className="text-[16px] font-semibold text-slate-900">③ 환불처리 시</p>

            <ul className="list-disc pl-5">
              <li>계좌은행</li>
              <li>계좌번호</li>
              <li>예금주 명</li>
              <li>이메일</li>
            </ul>

            <p className="text-[16px] font-semibold text-slate-900">④ 서비스 이용 과정에서 자동 수집되는 정보</p>

            <ul className="list-disc pl-5">
              <li>
                PC웹, 모바일 웹/앱 이용 과정에서 단말기정보(OS, 화면사이즈, 디바이스 아이디, 폰기종, 단말기 모델명), IP주소, 쿠키, 방문일시, 부정이용기록, 서비스 이용 기록, 방문자 활동 기록 등의 정보가 자동으로 생성되어 수집될 수 있습니다.
              </li>
              <li>
                회사는 서비스 고도화, 이용자 통계 분석 및 서비스 개선을 위하여 Google Analytics를 이용하고 있습니다.
                Google Analytics는 쿠키를 통해 이용자의 웹사이트 방문 기록, 이용 형태, 접속 환경 등의 정보를 수집할 수 있습니다.
                수집된 정보는 통계 분석 목적으로만 활용되며, 개인을 식별할 수 있는 정보는 포함되지 않습니다.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">4. 개인정보의 처리 및 이용 기간</h1>
            <p>회사는 법령에 따른 개인정보 보유·이용 기간 또는 정보주체로부터 개인정보를 수집 시에
              동의받은 개인정보 보유·이용 기간 내에서 개인정보를 처리·보유 합니다.
              각각의 개인정보 처리 보유 및 기간은 다음과 같습니다.
            </p>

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
                    <td className="px-3 py-2">회원 가입 및 관리</td>
                    <td className="px-3 py-2">회원 탈퇴 시까지, 다만 다음의 사유에 해당하는 경우에는 해당 사유 종료 시 까지
                      <ul className="list-disc pl-5">
                        <li>1) 관계 법령 위반에 따른 수사·조사 등이 진행 중인 경우에는 해당 수사·조사 종료 시 까지</li>
                        <li>2) 홈페이지 이용에 따른 채권·채무관계 잔존 시에는 해당 채권·채무관계 정산 시 까지</li>
                      </ul>
                    </td>
                    <td className="px-3 py-2">-</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">소비자 불만 또는
                      분쟁처리에 관한 기록</td>
                    <td className="px-3 py-2">3년</td>
                    <td className="px-3 py-2">「전자상거래 등에서의 소비자보호에 관한 법률 시행령」 제6조
                      제1항제4호</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">대금결제 및 재화 등의 공급에 관한 기록</td>
                    <td className="px-3 py-2">5년</td>
                    <td className="px-3 py-2">「전자상거래 등에서의 소비자보호에 관한 법률 시행령」 제6조
                      제1항제3호</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">서비스 이용 기록</td>
                    <td className="px-3 py-2">3개월</td>
                    <td className="px-3 py-2"> 「통신비밀보호법」 제15조의2제2항</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">5. 개인정보의 파기 절차 및 방법</h1>
            <p>
              회사는 원칙적으로 이용자의 개인정보는 수집 및 이용목적이 달성되면 지체 없이 해당 개인정보를 파기합니다.
              파기절차, 기한 및 방법은 아래의 기준에 의해 관리됩니다.
            </p>
            <p>
              1. 회사는 이용자의 회원탈퇴 요청시 이용자의 실수 및 변심으로 인한 탈퇴요청을 취소할 수 있도록
              요청일로부터 최대 5일까지 사용자의 정보를 보관합니다. 사용자의 정보는 5일 이후 지체없이 파기합니다.<br></br>
              2. 정보주체로부터 동의받은 개인정보 보유기간이 경과하거나 처리목적이 달성되었음에도 불구하고 다른 법령에 따라
              개인정보를 계속 보존하여야 하는 경우에는, 해당 개인정보를 별도의 데이터베이스(DB)로 옮기거나 보관장소를
              달리하여 보관합니다.
            </p>
            <div>
              <p>파기절차 및 방법은 다음과 같습니다.</p>
              <ul className="list-disc pl-5">
                <li>
                  1. 회사는 개인정보 유효기간제에 따라 1년간 서비스를 이용하지 않은 회원의 개인정보를 별도로 분리 보관하여
                  관리하고 있습니다. 분리 보관된 개인정보는 4년간 보관 후 지체없이 파기합니다.
                </li>
                <li>
                  2. 회원탈퇴, 서비스 종료, 이용자에게 동의 받은 개인정보 보유기간의 도래와 같이 개인정보의 수집 및 이용목적이 달성된
                  개인정보는 재생이 불가능한 방법으로 파기하고 있습니다. 법령에서 보존의무를 부과한 정보에 대해서도 해당 기간 경과 후
                  지체없이 재생이 불가능한 방법으로 파기합니다.
                </li>
                <li>
                  3. 전자적 파일 형태의 경우 복구 및 재생이 되지 않도록 기술적인 방법을 이용하여 안전하게 삭제하며,
                  출력물 등은 분쇄하거나 소각하는 방식 등으로 파기합니다.
                </li>
              </ul>
            </div>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">6. 개인정보 처리 위탁</h1>
            <p>
              회사는 원활한 개인정보 업무처리를 위하여 다음과 같이 개인정보 처리 업무를 위탁하고 있습니다.
            </p>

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
                    <td className="px-3 py-2">코리아포트원</td>
                    <td className="px-3 py-2">결제연동 서비스제공</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2">NHN KCP</td>
                    <td className="px-3 py-2">원 페이먼트 인프라 서비스를 위한 빌링결제</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p className="text-sm text-slate-600">
              ※ 결제 과정에서 카드정보 등 결제정보는 회사가 직접 저장하거나 처리하지 않습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">7. 개인정보의 안정성 확보조치</h1>
            <p>
              회사는 개인정보보호법 제29조에 따라 다음과 같이 안전성 확보에 필요한 기술적/관리적 초리를 취하고 있습니다.
            </p>
            <ul className="list-disc pl-5">
              <li>
                1. 관리적 조치 : 내부 관리계획 수립·시행, 정기적 직원교육
              </li>
              <li>
                2. 기술적 조치 : 개인정보처리시스템에 대한 등의 접근 권한의 관리,
                접근통제시스템 설치 및 기타 관련 보호 조치, 개인정보의 암호화, 접속기록의 보관 및 점검,
                개인정보처리시스템의 취약점 점검 및 보완
              </li>
              <li>
                물리적 조치 : 전산실, 자료보관실 등의 접근통체, 서류·보조저장매체 등을 잠금장치가 있는
                안전한 장소에 보관, 재해·재난에 대한 안전조치, 보조저장매체의 반출·입 통제
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">8. 개인정보 자동 수집 장치의 설치, 운영 및 그 거부에 관한 사항</h1>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                1. 쿠키(Cookie)<br />
                쿠키(Cookie)는 회원이 접속한 웹사이트에서 회원이 설정한 서비스 이용 환경을 유지하여 보다 편리한 서비스 이용을
                가능하게 하도록 회원의 PC에 저장하는 매우 작은 크기의 텍스트 파일입니다. 이러한 쿠키에는 회원을 식별할 수 있는
                개인정보가 포홤되지 않으며, 회원은 언제든지 쿠키의 이용을 손쉽게 거부하거나 삭제 할 수 있습니다.
                다만, 쿠키의 저장을 거부할 경우에는 로그인이 필요한 일부 서비스의 이용에 어려움이 있을 수 있습니다.<br /><br />

                1-1 쿠키 설정 변경 방법:<br />
                현재 사용하는 브라우저의 쿠키 설정 확인 및 변경은 아래와 같은 방법을 통해 가능합니다.
                <ul className="list-disc pl-5">
                  <li>
                    Microsoft Edge : [설정] → [쿠키 및 사이트 권한] → [쿠키 및 사이트 데이터 관리 및 삭제] → [차단]탭 추가 선택 후 차단할 사이트 URL 입력
                  </li>
                  <li>
                    <Link href="https://support.google.com/chrome/answer/95647?hl=ko" target="_blank" className="underline underline-offset-4">
                      Chrome 쿠키 설정 변경 방법
                    </Link>
                  </li>
                  <li>
                    <Link href="https://support.apple.com/ko-kr/guide/safari/sfri11471/mac" target="_blank" className="underline underline-offset-4">
                      Safari 쿠키 설정 변경 방법
                    </Link>
                  </li>
                </ul>
              </li>
              <li>
                2. GA(Google Analytics)<br />
                회사는 구글(Google)에서 제공하는 웹 분석 도구인 Google Analytics를 이용하고 있습니다.
                Google Analytics를 통하여 당사의 웹 사이트 이용자의 행태 정보를 수집하게 되며, 이 경우 개인을
                식별할 수 없는 정보만이 수집됩니다. 이러한 분석 정보는 보다 유용하고 편리한 회원 서비스를 제공하는데 사용됩니다. 
                이러한 정보처리를 원하지 않는 경우 아래 안내 페이지를 통해 정보처리를 거부할 수 있습니다.

                <ul>
                  <li>
                    <Link href="https://tools.google.com/dlpage/gaoptout?hl=ko" target="_blank" className="underline underline-offset-4">
                      Google Analytics 설정 해제 방법
                    </Link>
                  </li>
                </ul>
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">9. 이용자의 권리(열람, 정정, 삭제 등)행사 방법</h1>
            <p>
              정보주체(만 14세 미만인 경우 법정 대리인)는 개인정보 보호법 제35조에 따른 개인정보의 열람 청구를
              할 수 있습니다. 이용자는 언제든지 개인정보보호를 위한 권리를 행사할 수 있으며 회사는 관계 법령 등에 따른
              부득이한 경우를 제외하고 가능한 신속하게 처리하여 드리도록 하겠습니다. 
              회원이 개인정보의 오류 등에 대한 정정 또는 삭제를 요구한 경우에는 회사는 정정 또는 삭제를 완료할 때까지 
              해당 개인정보를 이용하거나 제공하지 않습니다. <br /><br />

              [정보 주체의 권리]<br />
              - 개인정보 열람 요구<br />
              - 개인정보 정정 요구<br />
              - 개인정보 삭제 요구<br />
              - 개인정보 이용 및 제공 조회<br />
              - 개인정보 처리 정지 요구<br /><br />

              [권리 행사 방법]<br />
              - {SUPPORT_EMAIL}로 이메일을 보내 권리를 행사할 수 있으며, 본인 확인 후 이에 대해 
              지체없이 조치하겠습니다. <br />
              - 정보주체는 언제든지 계정 관리에서 자신의 개인정보를 수정하거나 탈퇴할 수 있으며, 자신의 개인정보에 대한
              열람을 요청할 수 있습니다. <br />
              - 소셜 로그인(Google, Kakao)을 통해 제공된 정보의 변경은 각 소셜 플랫폼의 계정 설정을 통해 가능합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">10. 개인정보 보호책임자 안내</h1>
            <p>
              회사는 개인정보 처리에 관한 업무를 총괄해서 책임지고, 개인정보 처리와 관련한 정보주체의 
              불만처리 및 피해구제 등을 위하여 아래와 같이 개인정보 보호 책임자를 지정하고 있습니다. 
              서비스를 이용하면서 발생하는 모든 개인정보보호 관련 문의, 불만, 조언이나 기타 사항은 아래로 연락 주시기 바랍니다.
              여러분의 목소리에 귀 기울이고 신속하고 충분한 답변을 드릴 수 있도록 최선을 다하겠습니다.<br /><br />

              [개인정보 보호 책임자]<br />
              - 이름 : 안선미<br />
              - 이메일 : {SUPPORT_EMAIL}<br />
              - 연락처 : 070-8821-8888<br /><br />
            </p>
          </section>

          <section className="space-y-2">
            <h1 className="text-[22px] font-semibold text-slate-900">11. 정보주체의 권익침해에 대한 구제방법</h1>
            <p>
              회사의 자체적인 개인정보 불만처리, 피해구제 결과에 만족하지 못하시거나 개인정보가
              침해되어 이에 대한 신고나 상담이 필요하신 경우에는 아래 기관에 문의하셔서 도움을 받으실 수 있습니다.
            </p>
            <ul className="list-disc pl-5">
              <li>
                <h2>개인정보 침해신고센터(한국인터넷진흥원 운영)</h2>
                - 소관업무 : 개인정보 침해사실 신고, 상담 신청<br />
                - 홈페이지 : <Link href="https://privacy.kisa.or.kr" target="_blank" className="underline underline-offset-4">https://privacy.kisa.or.kr</Link><br />
                - 전화 : 118<br />
                - 주소 : (58324) 전남 나주시 진흥길 9 (빛가림동 301-2) 3층 개인정보침해신고센터
              </li>
              <li>
                <h2>개인정보 분쟁조정위원회</h2>
                - 소관업무 : 개인정보 분쟁조정신청, 집단분쟁조정(민사적 해결)<br />
                - 홈페이지 : <Link href="https://www.kopico.go.kr/" target="_blank" className="underline underline-offset-4">https://www.kopico.go.kr/</Link><br />
                - 전화 : 1833-6972<br />
                - 주소 : (03171) 서울특별시 종로구 세종대로 209 정부서울청사 4층<br />
              </li>
              <li>
                <h2>대검찰청 사이버범죄 수사단</h2>
                - 전화 : 02-3480-3573<br />
                - 홈페이지 : <Link href="https://www.spo.go.kr" target="_blank" className="underline underline-offset-4">https://www.spo.go.kr</Link><br />
              </li>
              <li>
                <h2>경찰청 사이저안전국</h2>
                - 전화 : 182<br />
                - 홈페이지 : <Link href="https://cyberbureau.police.go.kr" target="_blank" className="underline underline-offset-4">https://cyberbureau.police.go.kr</Link><br />
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-slate-900">부칙</h2>
            <p>
              법률이나 서비스의 변경사항을 반영하기 위한 목적 등으로 개인정보처리방침을 수정할 수 있습니다.
              개인정보처리방침이 변경되는 경우 회사는 변경 사항을 게시하며, 변경된 개인정보처리방침은 게시한 날로부터
              7일 후부터 효력이 발생합니다. 다만, 수집하는 개인정보의 항목, 이용목적의 변경 등과 같이 이용자 권리의 중대한 
              변경이 발생할 때에는 최소 30일 전에 미리 고지합니다. <br /><br />
              본 방침은 2026년 2월 13일 부터 시행합니다.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
