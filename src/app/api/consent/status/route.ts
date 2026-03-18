import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth-options";
import { supabaseAdmin } from "@/libs/supabase-admin";

type DocType = "tos" | "privacy" | "marketing" | "age_verification";

type LegalDocRow = {
  id: string;
  type: DocType;
  version: string;
  url: string | null;
  required: boolean;
  effective_at: string | null;
};

type UserConsentRow = {
  doc_type: DocType;
  doc_version: string;
  agreed: boolean;
};

export async function GET() {
  // 1) 인증
  const session = await getServerSession(authOptions);
  const userId = (session as { userId?: string })?.userId;

  if (!userId) {
    return NextResponse.json(
      { ok: false, reason: "unauthorized" },
      { status: 401 }
    );
  }

  const nowIso = new Date().toISOString();

  // 2) 타입별 "현재 유효한 최신 문서" 1개씩
  const [tosRes, privacyRes, marketingRes, ageVerificationRes] = await Promise.all([
    supabaseAdmin
      .from("legal_documents")
      .select("id,type,version,url,required,effective_at")
      .eq("type", "tos")
      .lte("effective_at", nowIso)
      .order("effective_at", { ascending: false })
      .limit(1),
    supabaseAdmin
      .from("legal_documents")
      .select("id,type,version,url,required,effective_at")
      .eq("type", "privacy")
      .lte("effective_at", nowIso)
      .order("effective_at", { ascending: false })
      .limit(1),
    supabaseAdmin
      .from("legal_documents")
      .select("id,type,version,url,required,effective_at")
      .eq("type", "marketing")
      .lte("effective_at", nowIso)
      .order("effective_at", { ascending: false })
      .limit(1),
    supabaseAdmin
      .from("legal_documents")
      .select("id,type,version,url,required,effective_at")
      .eq("type", "age_verification")
      .lte("effective_at", nowIso)
      .order("effective_at", { ascending: false })
      .limit(1),
  ]);

  if (tosRes.error || privacyRes.error || marketingRes.error || ageVerificationRes.error) {
    return NextResponse.json(
      {
        ok: false,
        reason: "failed_to_load_legal_documents",
        detail: {
          tos: tosRes.error?.message,
          privacy: privacyRes.error?.message,
          marketing: marketingRes.error?.message,
          age_verification: ageVerificationRes.error?.message,
        },
      },
      { status: 500 }
    );
  }

  const tos = (tosRes.data?.[0] ?? null) as LegalDocRow | null;
  const privacy = (privacyRes.data?.[0] ?? null) as LegalDocRow | null;
  const marketing = (marketingRes.data?.[0] ?? null) as LegalDocRow | null;
  const ageVerification = (ageVerificationRes.data?.[0] ?? null) as LegalDocRow | null;

  const latest = {
    tos: tos ? { id: tos.id, type: tos.type, version: tos.version, url: tos.url } : null,
    privacy: privacy
      ? { id: privacy.id, type: privacy.type, version: privacy.version, url: privacy.url }
      : null,
    marketing: marketing
      ? { id: marketing.id, type: marketing.type, version: marketing.version, url: marketing.url }
      : null,
    age_verification: ageVerification
      ? {
          id: ageVerification.id,
          type: ageVerification.type,
          version: ageVerification.version,
          url: ageVerification.url,
        }
      : null,
  };

  // 3) 유저 동의 상태 조회 (user_consents는 doc_id가 아니라 doc_type + doc_version 구조)
  const consentsRes = await supabaseAdmin
    .from("user_consents")
    .select("doc_type, doc_version, agreed")
    .eq("user_id", userId);

  if (consentsRes.error) {
    console.error("failed_to_load_user_consents", consentsRes.error);
    return NextResponse.json(
      {
        ok: false,
        reason: "failed_to_load_user_consents",
        detail: consentsRes.error.message,
        code: (consentsRes.error as any).code,
        hint: (consentsRes.error as any).hint,
      },
      { status: 500 }
    );
  }

  // 4) (doc_type:doc_version) -> agreed Map
  const agreedMap = new Map<string, boolean>();
  for (const r of (consentsRes.data ?? []) as UserConsentRow[]) {
    agreedMap.set(`${r.doc_type}:${r.doc_version}`, r.agreed === true);
  }

  // 5) 최신 문서 버전에 대해 이미 동의했는지 체크
  const already = {
    tos: tos ? agreedMap.get(`tos:${tos.version}`) === true : false,
    privacy: privacy ? agreedMap.get(`privacy:${privacy.version}`) === true : false,
    marketing: marketing ? agreedMap.get(`marketing:${marketing.version}`) === true : false,
    age_verification: ageVerification
      ? agreedMap.get(`age_verification:${ageVerification.version}`) === true
      : false,
  };

  // 6) required=true 인 최신 문서 중 동의가 안 된 타입만 반환
  const needsRequired: DocType[] = [];
  if (tos?.required && !already.tos) needsRequired.push("tos");
  if (privacy?.required && !already.privacy) needsRequired.push("privacy");
  if (marketing?.required && !already.marketing) needsRequired.push("marketing");
  if (ageVerification?.required && !already.age_verification)
    needsRequired.push("age_verification");

  return NextResponse.json({
    ok: true,
    latest,
    already,
    needsRequired,
  });
}
