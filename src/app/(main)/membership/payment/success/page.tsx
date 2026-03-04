'use client';

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check } from "lucide-react";

type PaymentInfo = {
    plan_name: string | null;
    amount: number | null;
    currency: string | null;
    payment_id: string | null;
    next_billing_at: string | null;
};

function formatAmount(amount: number, currency: string): string {
    if (currency === "KRW") return `₩${amount.toLocaleString()}`;
    return `${currency} ${amount.toLocaleString()}`;
}

function PaymentSuccessContent() {
    const searchParams = useSearchParams();
    const paymentId = searchParams.get("payment_id");
    const [info, setInfo] = useState<PaymentInfo | null>(null);

    useEffect(() => {
        document.title = "결제 완료";
    }, []);

    useEffect(() => {
        if (!paymentId) return;
        fetch(`/api/membership/payment-status?payment_id=${encodeURIComponent(paymentId)}`, {
            credentials: "include",
        })
            .then((res) => res.json())
            .then((data) => {
                setInfo({
                    plan_name: data.plan_name ?? null,
                    amount: data.amount ?? null,
                    currency: data.currency ?? "KRW",
                    payment_id: paymentId,
                    next_billing_at: data.next_billing_at ?? null,
                });
            })
            .catch(() =>
                setInfo({
                    plan_name: null,
                    amount: null,
                    currency: null,
                    payment_id: paymentId,
                    next_billing_at: null,
                })
            );
    }, [paymentId]);

    return (
        <main className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-5 py-12">
            <div className="mx-auto w-full max-w-sm text-center flex flex-col items-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                    <Check className="h-8 w-8 text-primary" strokeWidth={2.5} />
                </div>
                <h1 className="mt-6 text-xl font-semibold text-slate-900">
                    결제가 완료되었습니다
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    구독이 활성화되었어요.
                </p>

                {(info?.plan_name || info?.amount != null || info?.next_billing_at) && (
                    <div className="mt-6 w-full rounded-xl bg-slate-50 px-4 py-3 text-left space-y-2">
                        {info.plan_name && (
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">플랜</span>
                                <span className="font-medium text-slate-800">{info.plan_name}</span>
                            </div>
                        )}
                        {info.amount != null && (
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">결제금액</span>
                                <span className="font-medium text-slate-800">
                                    {formatAmount(info.amount, info.currency ?? "KRW")}
                                </span>
                            </div>
                        )}
                        {info.next_billing_at && (
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">다음 결제일</span>
                                <span className="font-medium text-slate-800">
                                    {new Date(info.next_billing_at).toLocaleDateString("ko-KR", {
                                        timeZone: "Asia/Seoul",
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                    })}
                                </span>
                            </div>
                        )}
                        {info.payment_id && (
                            <div className="flex justify-between text-sm">
                                <span className="text-slate-500">결제 ID</span>
                                <span className="font-mono text-xs text-slate-600 truncate max-w-[140px]">
                                    {info.payment_id}
                                </span>
                            </div>
                        )}
                    </div>
                )}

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

export default function PaymentSuccessPage() {
    return (
        <Suspense fallback={
            <main className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-5 py-12">
                <div className="mx-auto w-full max-w-sm text-center">
                    <div className="h-16 w-16 mx-auto rounded-full bg-slate-100 animate-pulse" />
                    <h1 className="mt-6 text-xl font-semibold text-slate-900">로딩 중...</h1>
                </div>
            </main>
        }>
            <PaymentSuccessContent />
        </Suspense>
    );
}
