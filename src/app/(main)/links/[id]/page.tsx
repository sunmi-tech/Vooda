"use client";

import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import LinkPageContent from "./_components/LinkPageContent";
import { BlockType } from "../design/types/block";
import { BlockConfig } from "../design/types/block";
import { ProfileValue } from "../design/types/profile";
import LinkPageSkeleton from "./_components/LinkPageSkeleton";

type PageData = {
    page: {
        id: string;
        handle: string;
        is_published: boolean;
    };
    profile: {
        page_name: string;
        bio: string | null;
        profile_image_url: string | null;
    } | null;
    social: Array<{
        type: string;
        value: string;
        label: string | null;
        sort_order: number;
    }>;
    blocks: Array<{
        id: string;
        type: string;
        data: BlockConfig | null;
        sort_order: number;
    }>;
};

async function fetchPageData(handle: string): Promise<PageData> {
    const response = await fetch(`/api/page/${handle}`);
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error("페이지를 찾을 수 없습니다.");
        }
        throw new Error("페이지 데이터를 불러오는데 실패했습니다.");
    }
    return response.json();
}

export default function LinkPage() {
    const params = useParams();
    const handle = params?.id as string;
    const trackedRef = useRef(false);

    const { data, isLoading, error } = useQuery({
        queryKey: ["page", handle],
        queryFn: () => fetchPageData(handle),
        staleTime: 5 * 60 * 1000, // 5분
        enabled: !!handle, // handle이 있을 때만 쿼리 실행
    });

    // 조회수 추적
    useEffect(() => {
        if (data?.page?.id && !trackedRef.current) {
            trackedRef.current = true;
            
            fetch("/api/track/view", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    pageId: data.page.id,
                }),
            }).catch(() => {
                // 조용히 실패 처리 (사용자 경험에 영향 없음)
            });
        }
    }, [data?.page?.id]);

    // 데이터 변환
    let profile: ProfileValue | undefined = undefined;
    let blocks: BlockType[] = [];
    let blockIds: string[] = [];
    let blockConfigs: Record<number, BlockConfig> = {};

    if (data) {
        // profile 변환
        if (data.profile) {
            profile = {
                name: data.profile.page_name || "",
                bio: data.profile.bio || "",
                imageUrl: data.profile.profile_image_url || null,
            };

            // social을 snsUrls로 변환
            if (data.social && Array.isArray(data.social)) {
                const snsUrls: ProfileValue["snsUrls"] = {};
                data.social.forEach((item) => {
                    if (item.type && item.value) {
                        // DB의 type을 ProfileValue의 snsUrls 키로 매핑
                        const typeMap: Record<string, keyof NonNullable<ProfileValue["snsUrls"]>> = {
                            blog: "blog",
                            facebook: "facebook",
                            instagram: "insta",
                            tiktok: "ticktock",
                            x: "x",
                            youtube: "yotube",
                            phone: "phone",
                            email: "email",
                            website: "homepage",
                        };
                        const mappedType = typeMap[item.type];
                        if (mappedType) {
                            snsUrls[mappedType] = item.value;
                        }
                    }
                });
                if (Object.keys(snsUrls).length > 0) {
                    profile.snsUrls = snsUrls;
                }
            }
        }

        // blocks 변환
        if (data.blocks && Array.isArray(data.blocks)) {
            const activeBlocks = data.blocks;
            const blocksArray: BlockType[] = [];
            const ids: string[] = [];
            const configs: Record<number, BlockConfig> = {};

            activeBlocks.forEach((block, index) => {
                blocksArray.push(block.type as BlockType);
                ids.push(block.id);
                // data는 JSONB이므로 BlockConfig로 파싱
                if (block.data) {
                    try {
                        const config = typeof block.data === "string" ? JSON.parse(block.data) : block.data;
                        
                        // 텍스트 블록의 경우 title을 heading으로 변환 (호환성)
                        if (block.type === "text") {
                            configs[index] = {
                                ...config,
                                heading: config.heading || config.title || "",
                                content: config.content || "",
                            } as BlockConfig;
                        } else {
                            configs[index] = config as BlockConfig;
                        }
                    } catch {
                        // 파싱 실패 시 빈 객체
                        configs[index] = {};
                    }
                }
            });

            blocks = blocksArray;
            blockIds = ids;
            blockConfigs = configs;
        }
    }

    if (isLoading) {
        return <LinkPageSkeleton />;
    }

    if (error) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-600 mb-2">페이지를 불러올 수 없습니다.</p>
                    <p className="text-sm text-slate-400">
                        {error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다."}
                    </p>
                </div>
            </div>
        );
    }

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