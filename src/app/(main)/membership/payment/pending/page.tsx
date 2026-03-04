'use client';

import { useEffect } from "react";
import Link from "next/link";

export default function PaymentPendingPage() {
    useEffect(() => {
        document.title = "결제 진행 중";
    }, []);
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
                <Link
                    href="/mypage"
                    className="mt-8 inline-block text-sm font-medium text-primary hover:text-primary-hover"
                >
                    마이페이지로 이동 →
                </Link>
            </div>
        </main>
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