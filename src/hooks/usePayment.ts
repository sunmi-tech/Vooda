import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import PortOne from "@portone/browser-sdk/v2";
import { useToast } from "@/app/_components/ui/toast";
import type { Plan } from "@/types/membership";

interface UsePaymentReturn {
  payingPlanKey: string | null;
  handleSubscribe: (plan: Plan) => Promise<void>;
}

export function usePayment(): UsePaymentReturn {
  const router = useRouter();
  const { toast } = useToast();
  const [payingPlanKey, setPayingPlanKey] = useState<string | null>(null);

  const handleSubscribe = useCallback(
    async (plan: Plan) => {
      // 무료 플랜: 링크 꾸미기로 이동
      if (plan.key === "free") {
        router.push("/links/design");
        return;
      }
      if (!plan.id) {
        toast({ message: "플랜 정보가 올바르지 않습니다", variant: "error" });
        return;
      }

      setPayingPlanKey(plan.key);
      try {
        // 빌링키 발급에 필요한 설정 정보 가져오기
        const configRes = await fetch("/api/membership/billing-config");
        if (!configRes.ok) {
          const err = await configRes.json().catch(() => ({}));
          throw new Error(err.error ?? "결제 설정을 가져오는데 실패했습니다");
        }

        const { storeId, channelKey } = await configRes.json();
        if (!storeId || !channelKey) {
          throw new Error("결제 설정이 올바르지 않습니다");
        }

        const issueResponse = await PortOne.requestIssueBillingKey({
          storeId,
          channelKey,
          billingKeyMethod: "CARD",
        });

        if (!issueResponse) {
          // 사용자가 결제창을 닫은 경우
          return;
        }

        if (issueResponse.code !== undefined) {
          return alert(issueResponse.message);
        }

        // 서버에 빌링 키 전달
        const response = issueResponse as { billingKey?: string; customerUid?: string };
        if (!response.billingKey || !response.customerUid) {
          throw new Error("빌링키 발급 정보가 올바르지 않습니다");
        }

        const saveRes = await fetch("/api/membership/billing_key", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            billingKey: response.billingKey,
            customer_uid: response.customerUid,
            plan_id: plan.id,
          }),
        });

        if (!saveRes.ok) {
          const err = await saveRes.json().catch(() => ({}));
          throw new Error(err.error ?? "빌링키 저장에 실패했습니다");
        }

        toast({ message: "결제 수단이 등록되었습니다", variant: "success" });
        router.refresh();

      } catch (e) {
        const message = e instanceof Error ? e.message : "결제 처리 중 오류가 발생했습니다";
        toast({ message, variant: "error" });
      } finally {
        setPayingPlanKey(null);
      }
    },
    [router, toast],
  );

  return { payingPlanKey, handleSubscribe };
}
