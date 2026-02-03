import { NextRequest, NextResponse } from "next/server";

export type CommentItem = {
  id: string;
  authorName: string;
  authorThumbnail?: string;
  text: string;
  likeCount: number;
  publishedAt: string; // "YYYY-MM-DD"
  updatedAt?: string; // "YYYY-MM-DD"
};

export type CommentsResponse = {
  comments: CommentItem[];
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: videoId } = await params;
    const apiKey =
      request.nextUrl.searchParams.get("apiKey")?.trim() ||
      process.env.YOUTUBE_API_KEY;

    if (!videoId?.trim()) {
      return NextResponse.json(
        { error: "비디오 ID가 필요합니다." },
        { status: 400 }
      );
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: "API 키가 필요합니다." },
        { status: 400 }
      );
    }

    // YouTube commentThreads.list API 호출
    const response = await fetch(
      `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${encodeURIComponent(videoId.trim())}&maxResults=20&order=relevance&key=${apiKey}`
    );

    if (!response.ok) {
      const error = await response.json();
      // 댓글이 비활성화된 경우 빈 배열 반환
      if (error.error?.code === 403 || error.error?.code === 404) {
        return NextResponse.json({ comments: [] });
      }
      throw new Error(error.error?.message || "댓글 정보 가져오기 실패");
    }

    const data = await response.json();
    const items = data.items || [];

    const comments: CommentItem[] = items.map((item: any) => {
      const snippet = item.snippet.topLevelComment.snippet;
      const publishedAt = snippet.publishedAt.split("T")[0];
      const updatedAt = snippet.updatedAt
        ? snippet.updatedAt.split("T")[0]
        : undefined;

      return {
        id: item.id,
        authorName: snippet.authorDisplayName,
        authorThumbnail: snippet.authorProfileImageUrl,
        text: snippet.textDisplay,
        likeCount: parseInt(snippet.likeCount || "0", 10),
        publishedAt,
        updatedAt,
      };
    });

    return NextResponse.json({ comments });
  } catch (error) {
    console.error("[videos/[id]/comments]", error);
    const message =
      error instanceof Error
        ? error.message
        : "댓글 정보를 불러오는 중 오류가 발생했습니다.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
