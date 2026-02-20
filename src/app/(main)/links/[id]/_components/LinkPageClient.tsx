"use client";

import { useEffect, useRef } from "react";
import LinkPageContent from "./LinkPageContent";
import { BlockType } from "../../design/types/block";
import { BlockConfig } from "../../design/types/block";
import { ProfileValue } from "../../design/types/profile";

type LinkPageClientProps = {
    pageId: string;
    blocks: BlockType[];
    blockIds: string[];
    profile?: ProfileValue;
    blockConfigs: Record<number, BlockConfig>;
    handle: string;
};

// 방문자 추적을 위한 쿠키 키 생성
function getVisitorCookieKey(pageId: string): string {
    return `visitor_${pageId}`;
}

// 방문자 쿠키 확인 (24시간 유효)
function isVisitorTracked(pageId: string): boolean {
    if (typeof window === "undefined") return false;
    
    const cookieKey = getVisitorCookieKey(pageId);
    const cookieValue = document.cookie
        .split("; ")
        .find((row) => row.startsWith(`${cookieKey}=`));
    
    if (!cookieValue) return false;
    
    const timestamp = parseInt(cookieValue.split("=")[1], 10);
    if (isNaN(timestamp)) return false;
    
    const now = Date.now();
    const twentyFourHours = 24 * 60 * 60 * 1000;
    
    // 24시간 이내면 true (이미 추적됨)
    return now - timestamp < twentyFourHours;
}

// 방문자 쿠키 설정 (24시간 유효)
function setVisitorCookie(pageId: string): void {
    if (typeof window === "undefined") return;
    
    const cookieKey = getVisitorCookieKey(pageId);
    const timestamp = Date.now();
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toUTCString();
    
    document.cookie = `${cookieKey}=${timestamp}; expires=${expires}; path=/; SameSite=Lax`;
}

export default function LinkPageClient({
    pageId,
    blocks,
    blockIds,
    profile,
    blockConfigs,
    handle,
}: LinkPageClientProps) {
    const trackedRef = useRef(false);

    // 조회수 및 방문자 추적
    useEffect(() => {
        if (pageId && !trackedRef.current) {
            trackedRef.current = true;
            
            // 방문자 추적 여부 확인 (24시간 내 재방문인지)
            const isVisitor = !isVisitorTracked(pageId);
            
            // 조회수는 항상 카운트, 방문자는 24시간 내 중복 방지
            fetch("/api/track/view", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    pageId,
                    isVisitor, // 방문자 여부 플래그
                }),
            }).then(() => {
                // 성공 시 방문자 쿠키 설정 (24시간 유효)
                if (isVisitor) {
                    setVisitorCookie(pageId);
                }
            }).catch(() => {
                // 조용히 실패 처리 (사용자 경험에 영향 없음)
            });
        }
    }, [pageId]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <LinkPageContent
                blocks={blocks}
                blockIds={blockIds}
                profile={profile}
                blockConfigs={blockConfigs}
                handle={handle}
            />
        </div>
    );
}
