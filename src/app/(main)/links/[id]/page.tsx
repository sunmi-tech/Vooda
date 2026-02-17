import { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/libs/supabase-admin";
import LinkPageClient from "./_components/LinkPageClient";
import { BlockType } from "../design/types/block";
import { BlockConfig } from "../design/types/block";
import { ProfileValue } from "../design/types/profile";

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
        profile_type: string | null;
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

async function fetchPageData(handle: string): Promise<PageData | null> {
    // 1) handle로 page 조회 (is_published가 true인 것만)
    const { data: page, error: pageErr } = await supabaseAdmin
        .from("pages")
        .select("id, handle, is_published")
        .eq("handle", handle)
        .eq("is_published", true)
        .maybeSingle();

    if (pageErr || !page) {
        return null;
    }

    const pageId = page.id;

    // 2) profile 조회
    const { data: profile, error: profErr } = await supabaseAdmin
        .from("page_profile")
        .select("page_name, bio, profile_image_url, profile_type")
        .eq("page_id", pageId)
        .maybeSingle();

    if (profErr) {
        return null;
    }

    // 3) social 조회 (is_active가 true인 것만)
    const { data: social, error: socialErr } = await supabaseAdmin
        .from("page_social_links")
        .select("type, value, label, sort_order")
        .eq("page_id", pageId)
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

    if (socialErr) {
        return null;
    }

    // 4) blocks 조회 (is_active가 true인 것만)
    const { data: blocks, error: blocksErr } = await supabaseAdmin
        .from("visible_page_blocks")
        .select("id, type, data, sort_order")
        .eq("page_id", pageId)
        .order("sort_order", { ascending: true });

    if (blocksErr) {
        return null;
    }

    return {
        page,
        profile,
        social: social ?? [],
        blocks: blocks ?? [],
    };
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ id: string }>;
}): Promise<Metadata> {
    const { id: handle } = await params;
    const data = await fetchPageData(handle);

    if (!data || !data.profile) {
        return {
            title: "페이지를 찾을 수 없습니다 | Vooda",
        };
    }

    const pageName = data.profile.page_name || "Vooda 링크 페이지";
    const title = `${pageName} | Vooda`;
    const description = `${pageName} 님의 링크페이지를 구경해보세요 ✨`;

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            images: data.profile.profile_image_url
                ? [data.profile.profile_image_url]
                : [],
        },
        twitter: {
            card: "summary",
            title,
            description,
            images: data.profile.profile_image_url
                ? [data.profile.profile_image_url]
                : [],
        },
    };
}

export default async function LinkPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id: handle } = await params;
    const data = await fetchPageData(handle);

    if (!data) {
        notFound();
    }

    // 데이터 변환
    let profile: ProfileValue | undefined = undefined;
    let blocks: BlockType[] = [];
    let blockIds: string[] = [];
    let blockConfigs: Record<number, BlockConfig> = {};

    // profile 변환
    if (data.profile) {
        const profileTypeValue = data.profile.profile_type;
        profile = {
            name: data.profile.page_name || "",
            bio: data.profile.bio || "",
            imageUrl: data.profile.profile_image_url || null,
            profileType: (profileTypeValue === "image" ? "image" : "default") as "default" | "image",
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

    return (
        <LinkPageClient
            pageId={data.page.id}
            blocks={blocks}
            blockIds={blockIds}
            profile={profile}
            blockConfigs={blockConfigs}
            handle={handle}
        />
    );
}
