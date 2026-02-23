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
        // 빌링키 발급에 필요한 설정 정보 가져오기 (plan_id 포함하여 플랜별 offerPeriod 조회)
        const configRes = await fetch(`/api/membership/billing-config${plan.id ? `?plan_id=${plan.id}` : ""}`);
        if (!configRes.ok) {
          const err = await configRes.json().catch(() => ({}));
          throw new Error(err.error ?? "결제 설정을 가져오는데 실패했습니다");
        }

        const config = await configRes.json();
        const { storeId, channelKey, issueName, offerPeriod } = config;
        
        if (!storeId || !channelKey) {
          throw new Error("결제 설정이 올바르지 않습니다");
        }

        // 빌링키 발급 파라미터 구성
        const billingKeyParams: any = {
          storeId,
          channelKey,
          billingKeyMethod: "CARD",
        };

        // issueId: 빌링키 발급 건마다 고유한 ID 생성
        // crypto.randomUUID() 사용 (브라우저 환경)
        const generateIssueId = () => {
          if (typeof crypto !== "undefined" && crypto.randomUUID) {
            return `issue_${crypto.randomUUID()}`;
          }
          // fallback: 타임스탬프 + 랜덤 문자열
          return `issue_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
        };
        billingKeyParams.issueId = generateIssueId();

        // issueName: 결제창에 표시되는 제목 (플랜별로 다르게 표시)
        // 환경변수 issueName이 있으면 접두사로 사용, 없으면 plan.name만 사용
        if (issueName && plan.name) {
          billingKeyParams.issueName = `${issueName} - ${plan.name}`;
        } else if (plan.name) {
          billingKeyParams.issueName = plan.name;
        } else if (issueName) {
          billingKeyParams.issueName = issueName;
        }

        // offerPeriod: API에서 받은 값 사용 (없으면 생략)
        if (offerPeriod !== undefined && offerPeriod !== null) {
          billingKeyParams.offerPeriod = offerPeriod;
        }

        const issueResponse = await PortOne.requestIssueBillingKey(billingKeyParams);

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

        const { payment_id } = await saveRes.json();
        if (!payment_id) {
          throw new Error("결제 ID를 받지 못했습니다");
        }

        // 결제 상태 폴링
        toast({ message: "결제 확인 중…", variant: "success" });

        const pollPaymentStatus = async (): Promise<void> => {
          const maxAttempts = 30; // 최대 30번 시도 (약 30초)
          const pollInterval = 1000; // 1초마다 폴링

          for (let attempt = 0; attempt < maxAttempts; attempt++) {
            await new Promise((resolve) => setTimeout(resolve, pollInterval));

            const statusRes = await fetch(`/api/membership/payment-status?payment_id=${payment_id}`);
            if (!statusRes.ok) {
              continue; // 에러면 계속 폴링
            }

            const statusData = await statusRes.json();

            if (statusData.payment_status === "paid") {
              toast({ message: "결제가 완료되었습니다", variant: "success" });
              router.refresh();
              return;
            }

            if (statusData.payment_status === "failed") {
              toast({ message: "결제에 실패했습니다", variant: "error" });
              return;
            }

            // pending이면 계속 폴링
          }

          // 타임아웃
          toast({ message: "결제 확인 시간이 초과되었습니다. 잠시 후 다시 확인해주세요.", variant: "error" });
        };

        await pollPaymentStatus();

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
