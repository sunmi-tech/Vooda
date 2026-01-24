import { SNSPlatform } from "@/app/(main)/links/design/types/profile";

// URL 정규화 함수 (https:// 자동 추가)
export const normalizeUrl = (input: string, platform: SNSPlatform): string => {
    const trimmed = input.trim();

    // 전화번호나 이메일은 그대로 반환
    if (platform === "phone" || platform === "email") {
        return trimmed;
    }

    // 이미 http:// 또는 https://로 시작하면 그대로 반환
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
        return trimmed;
    }

    // 빈 문자열이면 그대로 반환
    if (!trimmed) {
        return trimmed;
    }

    // 그 외의 경우 https:// 추가
    return `https://${trimmed}`;
};