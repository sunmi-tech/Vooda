'use client';

import { useEffect, useState, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { XCircle } from "lucide-react";

const POLL_INTERVAL = 1000;
const MAX_ATTEMPTS = 120; // 2분 (테스트/샌드박스에서 결제 지연 시 대비)

function PaymentPendingContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const queryClient = useQueryClient();
    const paymentId = searchParams.get("payment_id");

    const [status, setStatus] = useState<"pending" | "paid" | "failed" | "timeout" | null>(
        paymentId ? "pending" : null
    );

    const checkPayment = useCallback(async (): Promise<"paid" | "failed" | "pending"> => {
        if (!paymentId) return "pending";
        const res = await fetch("/api/payment/complete", {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ paymentId }),
        });
        if (!res.ok) return "pending";
        const data = (await res.json()) as { success?: boolean; status?: string };
        if (data.success && data.status === "paid") {
            queryClient.invalidateQueries({ queryKey: ["membership", "subscription"] });
            router.replace(`/membership/payment/success?payment_id=${encodeURIComponent(paymentId)}`);
            return "paid";
        }
        if (data.status === "failed" || data.status === "cancelled") {
            return "failed";
        }
        return "pending";
    }, [paymentId, router, queryClient]);

    useEffect(() => {
        document.title = "결제 진행 중";
    }, []);

    useEffect(() => {
        if (!paymentId) return;
        let attempt = 0;
        const id = setInterval(async () => {
            attempt++;
            const result = await checkPayment();
            if (result === "paid" || result === "failed") {
                setStatus(result);
                clearInterval(id);
                return;
            }
            if (attempt >= MAX_ATTEMPTS) {
                setStatus("timeout");
                clearInterval(id);
            }
        }, POLL_INTERVAL);
        return () => clearInterval(id);
    }, [paymentId, checkPayment]);

    if (!paymentId) {
        return (
            <main className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-5 py-12">
                <p className="text-slate-600">결제 정보가 없습니다.</p>
                <Link href="/membership" className="mt-4 text-sm font-medium text-primary">
                    멤버십으로 이동
                </Link>
            </main>
        );
    }

    if (status === "failed") {
        return (
            <main className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-5 py-12">
                <div className="mx-auto w-full max-w-sm text-center flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                        <XCircle className="h-8 w-8 text-red-500" strokeWidth={2} />
                    </div>
                    <h1 className="mt-6 text-xl font-semibold text-slate-900">
                        결제에 실패했습니다
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        결제가 취소되었거나 실패했어요.
                        <br />
                        다시 시도하거나 다른 결제 수단을 이용해 주세요.
                    </p>
                    <Link
                        href="/membership"
                        className="mt-8 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-hover"
                    >
                        멤버십으로 돌아가기
                    </Link>
                </div>
            </main>
        );
    }

    if (status === "timeout") {
        return (
            <main className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-5 py-12">
                <div className="mx-auto w-full max-w-sm text-center flex flex-col items-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
                        <XCircle className="h-8 w-8 text-amber-500" strokeWidth={2} />
                    </div>
                    <h1 className="mt-6 text-xl font-semibold text-slate-900">
                        확인 시간이 초과되었습니다
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        잠시 후 마이페이지에서 결제 내역을 확인해 주세요.
                    </p>
                    <Link
                        href="/mypage"
                        className="mt-8 rounded-xl bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-hover"
                    >
                        마이페이지로 이동
                    </Link>
                    <Link
                        href="/membership"
                        className="mt-3 text-sm font-medium text-slate-600 hover:text-slate-800"
                    >
                        멤버십으로 돌아가기
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-5 py-12">
            <div className="mx-auto w-full max-w-sm text-center flex flex-col items-center">
                <Spinner />
                <h1 className="mt-6 text-xl font-semibold text-slate-900">
                    결제를 확인하고 있어요
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    결제 창을 닫지 말고 잠시만 기다려 주세요.
                </p>
                <button
                    type="button"
                    onClick={async () => {
                        const result = await checkPayment();
                        if (result === "failed") setStatus("failed");
                    }}
                    className="mt-6 text-sm font-medium text-primary hover:text-primary-hover"
                >
                    결제 상태 다시 확인
                </button>
                <Link
                    href="/mypage"
                    className="mt-4 text-sm font-medium text-slate-600 hover:text-slate-800"
                >
                    마이페이지로 이동 →
                </Link>
            </div>
        </main>
    );
}

export default function PaymentPendingPage() {
    return (
        <Suspense fallback={
            <main className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-5 py-12">
                <div className="mx-auto w-full max-w-sm text-center flex flex-col items-center">
                    <Spinner />
                    <h1 className="mt-6 text-xl font-semibold text-slate-900">로딩 중...</h1>
                </div>
            </main>
        }>
            <PaymentPendingContent />
        </Suspense>
    );
}

function Spinner() {
    return (
        <div className="relative mx-auto h-16 w-16">
            <div className="absolute inset-0 rounded-full border-2 border-slate-200" />
            <div className="absolute inset-0 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
    );
}