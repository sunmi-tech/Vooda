import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { supabaseAdmin } from "@/libs/supabase-admin";
import {
  extractS3KeyFromUrl,
  isTempPath,
  moveTempToUploads,
  extractImageUrls,
} from "@/libs/s3-utils";

const SOCIAL_ALLOWED = new Set([
  "blog", "facebook", "instagram", "tiktok", "x", "youtube", "phone", "email", "website"
]);

/** 블록별 예약 노출(시계 버튼) 사용 가능 플랜 */
const SCHEDULE_FEATURE_PLAN_IDS = ["business_all", "pro_links"] as const;

function isUuid(v: unknown) {
  return typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
}

/**
 * 객체 내의 이미지 URL을 업데이트합니다.
 * @param obj 업데이트할 객체
 * @param urlMap URL 매핑 (oldUrl -> newUrl)
 * @returns 업데이트된 객체
 */
function updateImageUrlsInObject(obj: any, urlMap: Map<string, string>): any {
  if (!obj || typeof obj !== "object") {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => updateImageUrlsInObject(item, urlMap));
  }

  const imageFields = [
    "imageUrl",
    "profile_image_url",
    "linkButtonImage",
    "thumbnail_url",
  ];

  const updated: any = {};

  for (const [key, value] of Object.entries(obj)) {
    if (imageFields.includes(key) && typeof value === "string" && urlMap.has(value)) {
      updated[key] = urlMap.get(value);
    } else if (typeof value === "object" && value !== null) {
      updated[key] = updateImageUrlsInObject(value, urlMap);
    } else {
      updated[key] = value;
    }
  }

  return updated;
}

export async function PUT(req: Request) {
  const token = await getToken({
    req: req as any,
    secret: process.env.NEXTAUTH_SECRET,
  });

  const userId = (token as any)?.userId as string | undefined;
  if (!isUuid(userId)) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });

  const body = await req.json().catch(() => ({}));

  const pageId = body.pageId;
  if (!isUuid(pageId)) return NextResponse.json({ error: "INVALID_PAGE_ID" }, { status: 400 });

  const profile = body.profile ?? {};
  const page_name = String(profile.page_name ?? "").trim();
  if (!page_name) return NextResponse.json({ error: "PAGE_NAME_REQUIRED" }, { status: 400 });

  // social 정리
  const social = Array.isArray(body.social) ? body.social : [];
  const socialClean = social
    .filter((x: any) => SOCIAL_ALLOWED.has(String(x.type)))
    .map((x: any) => ({
      type: String(x.type),
      value: String(x.value ?? "").trim(),
      label: x.label == null ? null : String(x.label),
      sort_order: Number.isFinite(x.sort_order) ? Number(x.sort_order) : 0,
      is_active: x.is_active === false ? false : true,
    }));

  // tmp 파일을 uploads로 이동하고 URL 업데이트
  const imageUrlMap = new Map<string, string>(); // tmp URL -> uploads URL 매핑

  // profile 이미지 URL 처리
  if (profile.profile_image_url) {
    const s3Key = extractS3KeyFromUrl(profile.profile_image_url);
    if (s3Key && isTempPath(s3Key)) {
      const newUrl = await moveTempToUploads(s3Key);
      if (newUrl) {
        imageUrlMap.set(profile.profile_image_url, newUrl);
        profile.profile_image_url = newUrl;
      }
    }
  }

  // blocks에서 이미지 URL 추출 및 이동
  const blocks = Array.isArray(body.blocks) ? body.blocks : [];

  // 블록별 예약 노출(publish_start_at, publish_end_at) 사용 시 플랜 체크
  const hasScheduleFeature = blocks.some(
    (b: any) => b.publish_start_at || b.publish_end_at
  );
  if (hasScheduleFeature) {
    const { data: sub } = await supabaseAdmin
      .from("subscriptions")
      .select("status, plan_id")
      .eq("user_id", userId)
      .maybeSingle();

    const canUseSchedule =
      (sub?.status === "active" || sub?.status === "trialing") &&
      sub?.plan_id != null &&
      SCHEDULE_FEATURE_PLAN_IDS.includes(sub.plan_id as (typeof SCHEDULE_FEATURE_PLAN_IDS)[number]);

    if (!canUseSchedule) {
      return NextResponse.json(
        {
          error: "PLAN_REQUIRED",
          code: "PLAN_REQUIRED",
          message: "링크 예약 기능은 Business 또는 Pro Links 구독 회원만 사용할 수 있습니다.",
        },
        { status: 403 }
      );
    }
  }
  for (const block of blocks) {
    if (block.data) {
      const imageUrls = extractImageUrls(block.data);
      for (const imageUrl of imageUrls) {
        if (imageUrlMap.has(imageUrl)) {
          // 이미 처리된 URL은 스킵
          continue;
        }
        const s3Key = extractS3KeyFromUrl(imageUrl);
        if (s3Key && isTempPath(s3Key)) {
          const newUrl = await moveTempToUploads(s3Key);
          if (newUrl) {
            imageUrlMap.set(imageUrl, newUrl);
          }
        }
      }

      // block.data의 이미지 URL 업데이트
      if (imageUrlMap.size > 0) {
        block.data = updateImageUrlsInObject(block.data, imageUrlMap);
      }
    }
  }

  // blocks (모든 블록 타입)
  const blocksClean = blocks.map((b: any) => {
    const baseBlock = {
      type: String(b.type),
      sort_order: Number.isFinite(b.sort_order) ? Number(b.sort_order) : 0,
      is_active: b.is_active === false ? false : true,
      // 예약 노출 설정
      publish_start_at: b.publish_start_at ? String(b.publish_start_at) : null,
      publish_end_at: b.publish_end_at ? String(b.publish_end_at) : null,
    };

    // text 블록은 기존 형식 유지 (title, content)
    if (String(b.type) === "text") {
      return {
        ...baseBlock,
        title: b.title == null ? "" : String(b.title),
        content: String(b.content ?? "").trim(),
        // data도 함께 저장 (호환성)
        data: b.data || { heading: b.title || "", content: b.content || "" },
      };
    }

    // 다른 블록 타입은 data (JSONB)로 저장
    return {
      ...baseBlock,
      data: b.data || {},
    };
  });

  // RPC 호출(트랜잭션)
  const profilePayload = {
    page_name,
    bio: profile.bio ?? null,
    profile_image_url: profile.profile_image_url ?? null,
    profile_type: profile.profile_type ?? "default",
  };
  const { error } = await supabaseAdmin.rpc("save_page_content", {
    p_user_id: userId,
    p_page_id: pageId,
    p_profile: profilePayload,
    p_social: socialClean,
    p_blocks: blocksClean,
  });

  if (error) {
    if (String(error.message).includes("FORBIDDEN")) {
      return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
