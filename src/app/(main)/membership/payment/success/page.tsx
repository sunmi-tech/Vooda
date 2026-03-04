'use client';

import { useEffect } from "react";
import Link from "next/link";
import { Check } from "lucide-react";

export default function PaymentSuccessPage() {
    useEffect(() => {
        document.title = "결제 완료";
    }, []);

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
                    <br />
                    마이페이지에서 확인할 수 있습니다.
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
