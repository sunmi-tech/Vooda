"use client";

import { useSession } from "next-auth/react";

export default function TestPage() {
    const { data: session } = useSession();
    
    // 세션에서 구독 정보 확인
    const subscription = (session as any)?.subscription;
    
    return (
        <div className="p-8">
            <h1 className="text-2xl font-bold mb-4">세션 구독 정보 확인</h1>
            
            <div className="space-y-4">
                <div>
                    <h2 className="font-semibold">구독 상태:</h2>
                    <pre className="bg-gray-100 p-4 rounded mt-2">
                        {JSON.stringify(subscription, null, 2)}
                    </pre>
                </div>
                
                {subscription && (
                    <div className="space-y-2">
                        <p><strong>Status:</strong> {subscription.status ?? "없음"}</p>
                        <p><strong>Plan ID:</strong> {subscription.plan_id ?? "없음"}</p>
                        <p><strong>Plan Name:</strong> {subscription.plan_name ?? "없음"}</p>
                        <p><strong>Current Period End:</strong> {subscription.current_period_end ?? "없음"}</p>
                        <p><strong>Cancel at Period End:</strong> {subscription.cancel_at_period_end ? "예" : "아니오"}</p>
                    </div>
                )}
            </div>
            
            {/* 
            1. 결제취소 api 연동
            4. 예약결제 == 이벤트할때사용
            5. 한달에 한번 결제가 되는지 여부 확인
            6. 구독 권한별 middleware 수정
            */}
        </div>
    )
}