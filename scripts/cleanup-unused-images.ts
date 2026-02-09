/**
 * DB에서 참조되지 않는 S3 이미지 파일을 삭제하는 스크립트
 *
 * 기본은 DRY-RUN (삭제 안 함) 
 * 리스트 확인 : npx tsx scripts/cleanup-unused-images.ts
 * 실제 삭제하려면: npx tsx scripts/cleanup-unused-images.ts --apply
 */

import { config } from "dotenv";
import path from "path";

// .env.local 파일 로드
config({ path: path.resolve(process.cwd(), ".env.local") });
import {
  S3Client,
  ListObjectsV2Command,
  DeleteObjectsCommand,
  _Object,
} from "@aws-sdk/client-s3";
import { supabaseAdmin } from "../src/libs/supabase-admin";
import { extractImageUrls, extractS3KeyFromUrl } from "../src/libs/s3-utils";

// --------------------
// ENV VALIDATION
// --------------------
function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

const AWS_REGION = process.env.AWS_REGION || "ap-northeast-2";
const AWS_ACCESS_KEY_ID = requireEnv("AWS_ACCESS_KEY_ID");
const AWS_SECRET_ACCESS_KEY = requireEnv("AWS_SECRET_ACCESS_KEY");
const S3_BUCKET = requireEnv("AWS_S3_BUCKET_NAME");

// 보호 기간(일) — 최근 업로드 보호
const KEEP_DAYS = Number(process.env.CLEANUP_KEEP_DAYS || "7");
// 대상 prefix
const TARGET_PREFIX = "uploads/";

// --------------------
// CLIENTS
// --------------------
const s3Client = new S3Client({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
  },
});

// --------------------
// UTIL
// --------------------
function isYoungerThanDays(d: Date, days: number) {
  const ms = days * 24 * 60 * 60 * 1000;
  return Date.now() - d.getTime() < ms;
}

// DB에 저장된 값(URL/Key)을 S3 key로 정규화
function toS3Key(v: string | null | undefined): string | null {
  if (!v) return null;

  // 이미 key
  if (v.startsWith("uploads/") || v.startsWith("tmp/")) return v;

  // URL → key
  try {
    return extractS3KeyFromUrl(v);
  } catch {
    return null;
  }
}

// --------------------
// 1) DB에서 참조 중인 S3 keys 수집
// --------------------
async function getReferencedS3Keys(): Promise<Set<string>> {
  const keys = new Set<string>();

  // page_profile.profile_image_url
  const { data: profiles, error: pErr } = await supabaseAdmin
    .from("page_profile")
    .select("profile_image_url");
  if (pErr) throw pErr;

  profiles?.forEach((row: any) => {
    const k = toS3Key(row.profile_image_url);
    if (k && k.startsWith(TARGET_PREFIX)) keys.add(k);
  });

  // blocks.data(JSON)에서 이미지 URL 추출
  // visible_page_blocks 뷰 또는 blocks 테이블 확인
  let blocks: any[] = [];
  
  // 먼저 visible_page_blocks 뷰 시도
  const { data: blocksFromView, error: viewErr } = await supabaseAdmin
    .from("visible_page_blocks")
    .select("data");
  
  if (!viewErr && blocksFromView) {
    blocks = blocksFromView;
  } else {
    // 뷰가 없으면 blocks 테이블 직접 조회
    const { data: blocksFromTable, error: tableErr } = await supabaseAdmin
      .from("blocks")
      .select("data");
    if (tableErr) throw tableErr;
    blocks = blocksFromTable || [];
  }

  blocks.forEach((row: any) => {
    if (row.data) {
      const urls = extractImageUrls(row.data);
      urls.forEach((u: string) => {
        const k = toS3Key(u);
        if (k && k.startsWith(TARGET_PREFIX)) keys.add(k);
      });
    }
  });

  return keys;
}

// --------------------
// 2) S3 uploads/ 목록 조회
// --------------------
async function listS3Objects(prefix: string): Promise<_Object[]> {
  const all: _Object[] = [];
  let token: string | undefined;

  do {
    const res = await s3Client.send(
      new ListObjectsV2Command({
        Bucket: S3_BUCKET,
        Prefix: prefix,
        ContinuationToken: token,
      })
    );
    if (res.Contents) all.push(...res.Contents);
    token = res.NextContinuationToken;
  } while (token);

  return all;
}

// --------------------
// 3) 삭제 실행 (배치)
// --------------------
async function deleteInBatches(keys: string[]) {
  const BATCH = 1000;
  for (let i = 0; i < keys.length; i += BATCH) {
    const chunk = keys.slice(i, i + BATCH);
    await s3Client.send(
      new DeleteObjectsCommand({
        Bucket: S3_BUCKET,
        Delete: {
          Objects: chunk.map((Key) => ({ Key })),
          Quiet: true,
        },
      })
    );
    console.log(`Deleted ${chunk.length} objects (${i + chunk.length}/${keys.length})`);
  }
}

// --------------------
// MAIN
// --------------------
async function main() {
  const APPLY = process.argv.includes("--apply");

  console.log("=== cleanup-unused-images ===");
  console.log("Mode:", APPLY ? "APPLY (삭제 실행)" : "DRY-RUN (미삭제)");
  console.log("Bucket:", S3_BUCKET);
  console.log("Prefix:", TARGET_PREFIX);
  console.log("Keep recent days:", KEEP_DAYS);

  // 1) DB 참조 keys
  const referencedKeys = await getReferencedS3Keys();
  console.log("DB 참조 S3 keys:", referencedKeys.size);

  // 2) S3 목록
  const objects = await listS3Objects(TARGET_PREFIX);
  console.log("S3 objects:", objects.length);

  // 3) 삭제 후보 계산
  const candidates = objects
    .filter((o) => o.Key)
    .filter((o) => !referencedKeys.has(o.Key!))
    .filter((o) => (o.LastModified ? !isYoungerThanDays(o.LastModified, KEEP_DAYS) : true))
    .map((o) => o.Key!) as string[];

  console.log("Delete candidates:", candidates.length);
  candidates.slice(0, 20).forEach((k) => console.log("CANDIDATE:", k));

  if (!APPLY) {
    console.log('DRY-RUN 종료. 실제 삭제하려면 "--apply" 옵션으로 실행.');
    return;
  }

  if (candidates.length === 0) {
    console.log("삭제할 대상 없음.");
    return;
  }

  // 4) 삭제
  await deleteInBatches(candidates);
  console.log("삭제 완료");
}

// --------------------
// RUN
// --------------------
if (require.main === module) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

export { main as cleanupUnusedImages };
