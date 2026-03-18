import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";

type DocType = "tos" | "privacy" | "marketing" | "age_verification";

type LegalDocRow = {
  id: string;
  type: DocType;
  version: string;
};

export async function POST(req: Request) {
  const token = await getToken({
    req: req as any,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const userId = (token as any)?.userId as string | undefined;
  if (!userId) {
    return NextResponse.json({ ok: false, reason: "unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);

  const tosDocId = body?.tosDocId as string | undefined;
  const privacyDocId = body?.privacyDocId as string | undefined;
  const marketingDocId = (body?.marketingDocId as string | null) ?? null;
  const ageVerificationDocId = (body?.ageVerificationDocId as string | null) ?? null;
  const marketingAgreed = body?.marketingAgreed === true;
  const isUnder14 = body?.isUnder14 === true;

  if (!tosDocId || !privacyDocId) {
    return NextResponse.json({ ok: false, reason: "missing_required_doc_ids" }, { status: 400 });
  }
  if (isUnder14) {
    return NextResponse.json(
      { ok: false, reason: "14세 미만은 서비스 이용이 불가합니다." },
      { status: 400 }
    );
  }

  const ids = [tosDocId, privacyDocId, marketingDocId, ageVerificationDocId].filter(
    (v): v is string => !!v
  );

  const { data: docs, error } = await supabaseAdmin
    .from("legal_documents")
    .select("id,type,version")
    .in("id", ids);

  if (error) {
    return NextResponse.json(
      { ok: false, reason: "failed_to_load_legal_documents", detail: error.message },
      { status: 500 }
    );
  }

  const byId = new Map((docs ?? []).map((d: any) => [d.id, d as LegalDocRow]));
  const tosDoc = byId.get(tosDocId);
  const privacyDoc = byId.get(privacyDocId);
  const marketingDoc = marketingDocId ? byId.get(marketingDocId) : null;
  const ageVerificationDoc = ageVerificationDocId
    ? byId.get(ageVerificationDocId)
    : null;

  if (!tosDoc || tosDoc.type !== "tos") {
    return NextResponse.json({ ok: false, reason: "invalid_tos_doc" }, { status: 400 });
  }
  if (!privacyDoc || privacyDoc.type !== "privacy") {
    return NextResponse.json({ ok: false, reason: "invalid_privacy_doc" }, { status: 400 });
  }
  if (marketingDocId && (!marketingDoc || marketingDoc.type !== "marketing")) {
    return NextResponse.json({ ok: false, reason: "invalid_marketing_doc" }, { status: 400 });
  }
  if (ageVerificationDocId && (!ageVerificationDoc || ageVerificationDoc.type !== "age_verification")) {
    return NextResponse.json(
      { ok: false, reason: "invalid_age_verification_doc" },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();

  const rows: any[] = [
    {
      user_id: userId,
      doc_type: "tos",
      doc_version: tosDoc.version,
      agreed: true,
      agreed_at: nowIso,
    },
    {
      user_id: userId,
      doc_type: "privacy",
      doc_version: privacyDoc.version,
      agreed: true,
      agreed_at: nowIso,
    },
  ];

  if (marketingDoc) {
    rows.push({
      user_id: userId,
      doc_type: "marketing",
      doc_version: marketingDoc.version,
      agreed: marketingAgreed,
      agreed_at: marketingAgreed ? nowIso : null,
    });
  }

  if (ageVerificationDoc) {
    rows.push({
      user_id: userId,
      doc_type: "age_verification",
      doc_version: ageVerificationDoc.version,
      agreed: true,
      agreed_at: nowIso,
    });
  }

  const { error: upsertError } = await supabaseAdmin
    .from("user_consents")
    .upsert(rows, { onConflict: "user_id,doc_type,doc_version" });

  if (upsertError) {
    return NextResponse.json(
      { ok: false, reason: "failed_to_save_consents", detail: upsertError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
