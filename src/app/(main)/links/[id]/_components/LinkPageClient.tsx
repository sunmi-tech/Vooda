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

export default function LinkPageClient({
    pageId,
    blocks,
    blockIds,
    profile,
    blockConfigs,
    handle,
}: LinkPageClientProps) {
    const trackedRef = useRef(false);

    // 조회수 추적
    useEffect(() => {
        if (pageId && !trackedRef.current) {
            trackedRef.current = true;
            
            fetch("/api/track/view", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    pageId,
                }),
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
