import crypto from "crypto";

export function getClientIp(headers: Headers): string | null {
  // 우선순위: CDN/프록시 환경에서 주로 들어오는 헤더들
  const cf = headers.get("cf-connecting-ip");
  if (cf) return cf;

  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp;

  const xff = headers.get("x-forwarded-for");
  if (xff) {
    // "client, proxy1, proxy2" 형태일 수 있음 → 첫 번째가 원 IP일 가능성이 큼
    return xff.split(",")[0].trim();
  }

  return null;
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT;
  if (!salt) throw new Error("Missing IP_HASH_SALT");
  return crypto.createHash("sha256").update(ip + salt).digest("hex");
}

// UUID v4-ish 검증 (간단)
export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

export function getDevice(userAgent: string | null): string | null {
  if (!userAgent) return null;

  const ua = userAgent.toLowerCase();

  if (ua.includes("mobile")) return "mobile";
  if (ua.includes("tablet")) return "tablet";

  return "desktop";
}