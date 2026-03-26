/**
 * PortOne REST API V2 — 결제 예약 취소
 * @see https://developers.portone.io/api/rest-v2/payment.paymentSchedule
 * delete /payment-schedules — body: { storeId, billingKey?, scheduleIds? }
 * (billingKey 또는 scheduleIds 중 하나 이상 필수)
 */

const PORTONE_API_BASE = "https://api.portone.io";

export type RevokePaymentSchedulesParams = {
  storeId: string;
  /** 예약 건별 취소 시 ID 목록 */
  scheduleIds?: string[];
  /** 해당 빌링키로 걸린 모든 예약 취소 (scheduleIds 없을 때 대체) */
  billingKey?: string;
};

export type RevokePaymentSchedulesResult =
  | { ok: true; raw: unknown }
  | { ok: false; status: number; message: string; raw?: unknown };

export async function revokePortonePaymentSchedules(
  apiSecret: string,
  params: RevokePaymentSchedulesParams,
): Promise<RevokePaymentSchedulesResult> {
  const { storeId, scheduleIds, billingKey } = params;
  if (!scheduleIds?.length && !billingKey) {
    return {
      ok: false,
      status: 400,
      message: "scheduleIds 또는 billingKey 중 하나는 필요합니다",
    };
  }

  const res = await fetch(`${PORTONE_API_BASE}/payment-schedules`, {
    method: "DELETE",
    headers: {
      Authorization: `PortOne ${apiSecret}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      storeId,
      ...(scheduleIds?.length ? { scheduleIds } : {}),
      ...(billingKey ? { billingKey } : {}),
    }),
  });

  const text = await res.text();
  let raw: Record<string, unknown> = {};
  try {
    raw = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    raw = { _unparsed: text };
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      message:
        (typeof raw.message === "string" && raw.message) ||
        text ||
        `HTTP ${res.status}`,
      raw,
    };
  }

  return { ok: true, raw };
}

/** 구버전 엔드포인트 — V2 실패 시 보조로만 사용 */
export async function legacyPostCancelSchedule(
  apiSecret: string,
  scheduleId: string,
): Promise<boolean> {
  const res = await fetch(
    `${PORTONE_API_BASE}/schedules/${encodeURIComponent(scheduleId)}/cancel`,
    {
      method: "POST",
      headers: {
        Authorization: `PortOne ${apiSecret}`,
        "Content-Type": "application/json",
      },
    },
  );
  return res.ok;
}

/**
 * V2 DELETE → legacy POST → billingKey 전체 취소 순으로 시도.
 * 로그만 남기고 예외는 던지지 않음 (구독 DB 처리와 분리).
 */
export async function revokePortoneScheduleWithFallback(
  apiSecret: string | undefined,
  storeId: string | undefined,
  scheduleId: string | null | undefined,
  billingKey: string | undefined,
): Promise<void> {
  if (!apiSecret || !storeId) {
    console.warn(
      "[PortOne] 결제 예약 취소 생략: PORTONE_API_SECRET 또는 PORTONE_STORE_ID 없음",
    );
    return;
  }
  if (!scheduleId && !billingKey) return;

  if (scheduleId) {
    const v2 = await revokePortonePaymentSchedules(apiSecret, {
      storeId,
      scheduleIds: [scheduleId],
    });
    if (v2.ok) {
      console.log("[PortOne] 결제 예약 취소 (V2 DELETE)", { scheduleId });
      return;
    }
    console.warn("[PortOne] V2 결제 예약 취소 실패", v2);
    const legacyOk = await legacyPostCancelSchedule(apiSecret, scheduleId);
    if (legacyOk) {
      console.log("[PortOne] 결제 예약 취소 (legacy POST)", { scheduleId });
      return;
    }
  }

  if (billingKey) {
    const v2bk = await revokePortonePaymentSchedules(apiSecret, {
      storeId,
      billingKey,
    });
    if (v2bk.ok) {
      console.log("[PortOne] 결제 예약 취소 (V2 billingKey 전체)");
      return;
    }
    console.warn("[PortOne] billingKey 기준 예약 취소 실패", v2bk);
  }
}
