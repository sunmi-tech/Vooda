import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import PortOne from "@portone/browser-sdk/v2";
import { useToast } from "@/app/_components/ui/toast";
import { useSubscription } from "./useSubscription";
import type { Plan } from "@/types/membership";

interface UsePaymentReturn {
  payingPlanKey: string | null;
  handleSubscribe: (plan: Plan) => Promise<void>;
  handleStartTrial: (plan: Plan) => Promise<void>;
}

export function usePayment(): UsePaymentReturn {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: subscription } = useSubscription();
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

      // 기존 활성 구독이 있고, 다른 플랜을 선택한 경우 업그레이드/다운그레이드 처리
      if (
        subscription &&
        (subscription.status === "active" || subscription.status === "trialing") &&
        subscription.item_id !== plan.id &&
        subscription.plan_id !== plan.id
      ) {
        try {
          // 플랜 가격 비교를 위해 플랜 정보 조회
          const plansRes = await fetch("/api/membership/plans");
          const plansData = await plansRes.json();
          const currentPlanData = plansData.plans?.find(
            (p: { id: string }) => p.id === subscription.item_id || p.id === subscription.plan_id
          );
          const targetPlanData = plansData.plans?.find((p: { id: string }) => p.id === plan.id);

          if (!currentPlanData || !targetPlanData) {
            throw new Error("플랜 정보를 가져올 수 없습니다");
          }

          // 업그레이드인지 다운그레이드인지 판단
          const isUpgrade = targetPlanData.price > currentPlanData.price;
          const apiEndpoint = isUpgrade
            ? "/api/membership/subscription/upgrade"
            : "/api/membership/subscription/downgrade";

          const res = await fetch(apiEndpoint, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ plan_id: plan.id }),
          });

          if (res.status === 401) {
            if (typeof window !== "undefined") {
              window.location.href = `/login?redirect=${encodeURIComponent("/membership")}`;
            }
            return;
          }

          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            const detail = err.detail ?? err.error ?? `${isUpgrade ? "업그레이드" : "다운그레이드"}에 실패했습니다`;
            throw new Error(typeof detail === "string" ? detail : `${isUpgrade ? "업그레이드" : "다운그레이드"}에 실패했습니다`);
          }

          const result = await res.json();
          toast({
            message: result.message || `${isUpgrade ? "업그레이드" : "다운그레이드"}가 완료되었습니다`,
            variant: "success",
          });
          queryClient.invalidateQueries({ queryKey: ["membership", "subscription"] });
          router.refresh();
          return;
        } catch (e) {
          const message = e instanceof Error ? e.message : "플랜 변경 처리 중 오류가 발생했습니다";
          fetch("/api/membership/client-error", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              step: "handleSubscribe plan change catch",
              message,
              data: e instanceof Error ? { name: e.name, stack: e.stack?.slice(0, 300) } : String(e),
            }),
          }).catch(() => {});
          toast({ message, variant: "error" });
          return;
        } finally {
          setPayingPlanKey(null);
        }
      }

      // 신규 구독 또는 업그레이드가 아닌 경우 기존 로직 진행
      try {
        const configRes = await fetch(`/api/membership/billing-config`, { credentials: "include" });
        if (configRes.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = `/login?redirect=${encodeURIComponent("/membership")}`;
          }
          return;
        }
        if (!configRes.ok) {
          const err = await configRes.json().catch(() => ({}));
          throw new Error(err.message ?? err.detail ?? err.error ?? "결제 설정을 가져오는데 실패했습니다");
        }

        const config = await configRes.json();
        const { storeId, channelKey } = config;
        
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
        const issueId = generateIssueId();
        billingKeyParams.issueId = issueId;

        // issueName: 결제창에 표시되는 제목 (plan.name 사용)
        if (plan.name) {
          billingKeyParams.issueName = plan.name;
        }

        // 결제창 열기, portone 빌링키 발급 결제창 sdk 호출
        const issueResponse = await PortOne.requestIssueBillingKey(billingKeyParams);

        if (!issueResponse) {
          // 사용자가 결제창을 닫은 경우
          return;
        }

        if (issueResponse.code !== undefined) {
          // PortOne 에러 (터미널에서 확인용)
          fetch("/api/membership/client-error", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              step: "PortOne 빌링키 발급 실패",
              message: issueResponse.message ?? String(issueResponse.code),
              data: issueResponse,
            }),
          }).catch(() => {});
          return alert(issueResponse.message);
        }

        // 서버에 빌링 키 전달
        // PortOne v2 응답: billingKey, transactionType만 반환. customer_uid는 요청 시 전달한 issueId 사용
        const response = issueResponse as { billingKey?: string; customerUid?: string; customer_uid?: string };
        const customerUid = response.customerUid ?? response.customer_uid ?? issueId;
        if (!response.billingKey) {
          throw new Error("빌링키 발급 정보가 올바르지 않습니다");
        }
        // 서버에 빌링키 저장
        const saveRes = await fetch("/api/membership/billing_key", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            billingKey: response.billingKey,
            customer_uid: customerUid,
            plan_id: plan.id,
          }),
        });

        if (saveRes.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = `/login?redirect=${encodeURIComponent("/membership")}`;
          }
          return;
        }

        if (!saveRes.ok) {
          const err = await saveRes.json().catch(() => ({}));
          const detail = err.detail ?? err.error ?? "빌링키 저장에 실패했습니다";
          throw new Error(typeof detail === "string" ? detail : "빌링키 저장에 실패했습니다");
        }

        const { payment_id } = await saveRes.json();
        if (!payment_id) {
          throw new Error("결제 ID를 받지 못했습니다");
        }

        // 결제 확인 페이지로 이동 (해당 페이지에서 폴링)
        router.push(`/membership/payment/pending?payment_id=${encodeURIComponent(payment_id)}`);

      } catch (e) {
        const message = e instanceof Error ? e.message : "결제 처리 중 오류가 발생했습니다";
        // 터미널에서 확인 가능하도록 에러 로깅 (개발자도구 없이 디버깅용)
        fetch("/api/membership/client-error", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            step: "handleSubscribe catch",
            message,
            data: e instanceof Error ? { name: e.name, stack: e.stack?.slice(0, 300) } : String(e),
          }),
        }).catch(() => {});
        toast({ message, variant: "error" });
      } finally {
        setPayingPlanKey(null);
      }
    },
    [router, toast, subscription, queryClient],
  );

  const handleStartTrial = useCallback(
    async (plan: Plan) => {
      if (plan.key === "free" || !plan.id) {
        toast({ message: "플랜 정보가 올바르지 않습니다", variant: "error" });
        return;
      }

      setPayingPlanKey(plan.key);
      try {
        const configRes = await fetch(`/api/membership/billing-config`, { credentials: "include" });
        if (configRes.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = `/login?redirect=${encodeURIComponent("/membership")}`;
          }
          return;
        }
        if (!configRes.ok) {
          const err = await configRes.json().catch(() => ({}));
          throw new Error(err.message ?? err.detail ?? err.error ?? "결제 설정을 가져오는데 실패했습니다");
        }

        const config = await configRes.json();
        const { storeId, channelKey } = config;
        if (!storeId || !channelKey) {
          throw new Error("결제 설정이 올바르지 않습니다");
        }

        const issueId =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? `issue_${crypto.randomUUID()}`
            : `issue_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

        const issueResponse = await PortOne.requestIssueBillingKey({
          storeId,
          channelKey,
          billingKeyMethod: "CARD",
          issueId,
          issueName: plan.name ?? "무료체험 카드 등록",
        });

        if (!issueResponse) return;
        if (issueResponse.code !== undefined) {
          fetch("/api/membership/client-error", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              step: "PortOne 빌링키 발급 실패 (무료체험)",
              message: issueResponse.message ?? String(issueResponse.code),
              data: issueResponse,
            }),
          }).catch(() => {});
          return alert(issueResponse.message);
        }

        const response = issueResponse as { billingKey?: string; customerUid?: string; customer_uid?: string };
        const customerUid = response.customerUid ?? response.customer_uid ?? issueId;
        if (!response.billingKey) {
          throw new Error("빌링키 발급 정보가 올바르지 않습니다");
        }

        const saveRes = await fetch("/api/subscriptions/start-trial", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            billingKey: response.billingKey,
            customer_uid: customerUid,
            plan_id: plan.id,
          }),
        });

        if (saveRes.status === 401) {
          if (typeof window !== "undefined") {
            window.location.href = `/login?redirect=${encodeURIComponent("/membership")}`;
          }
          return;
        }

        if (!saveRes.ok) {
          const err = await saveRes.json().catch(() => ({}));
          const detail = err.detail ?? err.error ?? "무료체험 시작에 실패했습니다";
          throw new Error(typeof detail === "string" ? detail : "무료체험 시작에 실패했습니다");
        }

        toast({ message: "무료체험이 시작되었습니다. 2주 후부터 자동 결제됩니다.", variant: "success" });
        queryClient.invalidateQueries({ queryKey: ["membership", "subscription"] });
        router.refresh();
      } catch (e) {
        const message = e instanceof Error ? e.message : "무료체험 시작 중 오류가 발생했습니다";
        fetch("/api/membership/client-error", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            step: "handleStartTrial catch",
            message,
            data: e instanceof Error ? { name: e.name, stack: e.stack?.slice(0, 300) } : String(e),
          }),
        }).catch(() => {});
        toast({ message, variant: "error" });
      } finally {
        setPayingPlanKey(null);
      }
    },
    [router, toast, queryClient],
  );

  return { payingPlanKey, handleSubscribe, handleStartTrial };
}
