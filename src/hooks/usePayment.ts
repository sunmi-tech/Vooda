import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import PortOne from "@portone/browser-sdk/v2";
import { useToast } from "@/app/_components/ui/toast";
import type { Plan } from "@/types/membership";
import type { CheckoutPayload } from "@/types/membership";

interface UsePaymentReturn {
  payingPlanKey: string | null;
  handleSubscribe: (plan: Plan) => Promise<void>;
}

export function usePayment(): UsePaymentReturn {
  const router = useRouter();
  const toast = useToast();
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
        const res = await fetch("/api/membership/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planId: plan.id }),
        });

        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.error ?? "결제 준비에 실패했습니다");
        }

        const payload: CheckoutPayload = await res.json();

        // TODO: 실제 사용자 정보로 교체 필요
        // 현재는 테스트 데이터 사용 중
        const payment = await PortOne.requestIssueBillingKey({
          storeId: payload.storeId,
          channelKey: payload.channelKey,
          billingKeyMethod: "CARD",
          customer: {
            fullName: "테스트",
            phoneNumber: "010-0000-1234",
            email: "test@portone.io",
          },
          customData: payload.customData
            ? (typeof payload.customData === "string"
                ? JSON.parse(payload.customData)
                : payload.customData)
            : undefined,
        });

        if (!payment) {
          // 사용자가 결제창을 닫은 경우
          return;
        }

        if (payment.code) {
          if (payment.code !== "PAYMENT_CANCEL") {
            toast({
              message: payment.message ?? "결제에 실패했습니다",
              variant: "error",
            });
          }
          return;
        }

        // 결제 성공 처리
        // TODO: 결제 완료 API 호출이 필요하면 주석 해제
        // if (payment?.paymentId) {
        //   const completeRes = await fetch("/api/payment/complete", {
        //     method: "POST",
        //     headers: { "Content-Type": "application/json" },
        //     body: JSON.stringify({ paymentId: payment.paymentId }),
        //   });
        //   if (completeRes.ok) {
        //     toast({ message: "결제가 완료되었습니다.", variant: "success" });
        //     router.refresh();
        //   } else {
        //     const err = await completeRes.json().catch(() => ({}));
        //     toast({
        //       message: err.error ?? "결제 확정 처리에 실패했습니다. 고객센터로 문의해 주세요.",
        //       variant: "error",
        //     });
        //   }
        // }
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
