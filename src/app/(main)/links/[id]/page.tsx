"use client";

import { useEffect, useState } from "react";
import LinkPageContent from "./_components/LinkPageContent";
import { BlockType } from "../design/types/block";
import { BlockConfig } from "../design/types/block";
import { ProfileValue } from "../design/types/profile";
import LinkPageSkeleton from "./_components/LinkPageSkeleton";

type LinkPageProps = {
    params: {
        id: string;
    };
};

export default function LinkPage({ params }: LinkPageProps) {
    const [profile, setProfile] = useState<ProfileValue | null>(null);
    const [blocks, setBlocks] = useState<BlockType[]>([]);
    const [blockConfigs, setBlockConfigs] = useState<Record<number, BlockConfig>>({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadLinkData = async () => {
            setIsLoading(true);
            try {
                // TODO: 실제 API 엔드포인트로 변경
                // const response = await fetch(`/api/links/${params.id}`);
                // const data = await response.json();
                // 
                // if (response.ok && data) {
                //   setProfile(data.profile || null);
                //   setBlocks(data.blocks || []);
                //   setBlockConfigs(data.blockConfigs || {});
                // }

                // 임시: 로컬 스토리지에서 불러오기 (개발용)
                const savedData = localStorage.getItem(`link_${params.id}`);
                if (savedData) {
                    const parsed = JSON.parse(savedData);
                    setProfile(parsed.profile || null);
                    setBlocks(parsed.blocks || []);
                    setBlockConfigs(parsed.blockConfigs || {});
                }
            } catch (error) {
                console.error("링크 데이터 불러오기 실패:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadLinkData();
    }, [params.id]);

    if (isLoading) {
        return (
            <LinkPageSkeleton />
        );
    }

    return (
        <div className="min-h-screen bg-white flex items-center justify-center py-8">
            <LinkPageContent
                blocks={blocks}
                profile={profile || undefined}
                blockConfigs={blockConfigs}
            />
        </div>
    );
}