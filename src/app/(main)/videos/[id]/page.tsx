"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Youtube, Eye, ThumbsUp, MessageCircle } from "lucide-react";
import type { VideoDetailResponse } from "@/app/api/youtube/videos/[id]/route";
import type { CommentsResponse } from "@/app/api/youtube/videos/[id]/comments/route";
import {
  formatDate,
  formatDuration,
  formatKoreanCount,
} from "@/utils/format";

async function fetchVideo(id: string): Promise<VideoDetailResponse> {
  const res = await fetch(`/api/youtube/videos/${encodeURIComponent(id)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "비디오 정보를 불러오지 못했습니다.");
  return data;
}

async function fetchComments(id: string): Promise<CommentsResponse> {
  const res = await fetch(`/api/youtube/videos/${encodeURIComponent(id)}/comments`);
  const data = await res.json();
  if (!res.ok) {
    // 댓글이 없는 경우 빈 배열 반환
    if (res.status === 404 || res.status === 403) {
      return { comments: [] };
    }
    throw new Error(data.error ?? "댓글 정보를 불러오지 못했습니다.");
  }
  return data;
}

export default function VideoPage() {
  const params = useParams();
  const videoId = params.id as string;

  const { data: video, isLoading, error } = useQuery({
    queryKey: ["video", videoId],
    queryFn: () => fetchVideo(videoId),
    enabled: !!videoId,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const { data: commentsData, isLoading: isLoadingComments } = useQuery({
    queryKey: ["video", videoId, "comments"],
    queryFn: () => fetchComments(videoId),
    enabled: !!videoId && !!video,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[980px] px-4 py-8">
        <div className="flex items-center justify-center py-24">
          <p className="text-sm text-slate-500">비디오 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="mx-auto w-full max-w-[980px] px-4 py-8">
        <Link
          href="/videos"
          className="inline-flex w-fit items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          영상 검색으로
        </Link>
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error instanceof Error ? error.message : "비디오를 찾을 수 없습니다."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[980px] px-4 py-8">
      {/* Top bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/videos"
          className="inline-flex w-fit items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          영상 검색으로
        </Link>

        <a
          href={`https://www.youtube.com/watch?v=${videoId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-red-400/40"
        >
          <Youtube className="h-4 w-4" />
          YouTube에서 보기
          <ExternalLink className="h-4 w-4 opacity-90" />
        </a>
      </div>

      {/* Video card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="relative aspect-video w-full bg-slate-200">
          <Image
            src={video.thumbnailUrl}
            alt={video.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 980px"
            priority
          />
          <div className="absolute bottom-4 right-4 rounded-md bg-black/75 px-3 py-1.5 text-sm font-semibold text-white">
            {formatDuration(video.durationSec)}
          </div>
        </div>

        <div className="p-6 sm:p-8">
          {/* Title and Channel */}
          <div className="mb-6">
            <h1 className="mb-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {video.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Link
                href={`/channels/${video.channelId}`}
                className="font-semibold text-slate-700 hover:text-slate-900 transition"
              >
                {video.channelName}
              </Link>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600">{formatDate(video.publishedAt)}</span>
            </div>
          </div>

          {/* Stats */}
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard
              icon={<Eye className="h-5 w-5" />}
              label="조회수"
              value={formatKoreanCount(video.views)}
            />
            <StatCard
              icon={<ThumbsUp className="h-5 w-5" />}
              label="좋아요"
              value={formatKoreanCount(video.likes)}
            />
            <StatCard
              icon={<MessageCircle className="h-5 w-5" />}
              label="댓글"
              value={formatKoreanCount(video.comments)}
            />
            <StatCard
              label="영상 길이"
              value={formatDuration(video.durationSec)}
            />
          </div>

          {/* Description */}
          {video.description && (
            <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="mb-3 text-sm font-semibold text-slate-700">설명</h2>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {video.description}
              </p>
            </div>
          )}

          {/* Comments */}
          <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <MessageCircle className="h-4 w-4" />
              인기 댓글
            </h2>
            {isLoadingComments ? (
              <div className="flex items-center justify-center py-8">
                <p className="text-sm text-slate-500">댓글을 불러오는 중...</p>
              </div>
            ) : commentsData?.comments && commentsData.comments.length > 0 ? (
              <div className="space-y-4">
                {commentsData.comments.map((comment) => (
                  <CommentItem key={comment.id} comment={comment} />
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center py-8">
                <p className="text-sm text-slate-500">댓글이 없습니다.</p>
              </div>
            )}
          </div>

          {/* Video Info */}
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-slate-600">
              <span className="text-slate-400">비디오 ID</span>
              <span className="font-medium text-slate-700 max-w-[200px] truncate">
                {video.id}
              </span>
            </span>
            {video.channelId && (
              <Link
                href={`/channels/${video.channelId}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-slate-600 hover:bg-slate-200 transition"
              >
                <span className="text-slate-400">채널 ID</span>
                <span className="font-medium text-slate-700 max-w-[200px] truncate">
                  {video.channelId}
                </span>
              </Link>
            )}
            {video.categoryId && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                <span className="text-slate-400">카테고리</span>
                <span className="font-medium text-slate-700">
                  {video.categoryId}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        {icon && <div className="text-slate-500">{icon}</div>}
        <div>
          <div className="text-lg font-extrabold text-slate-900 sm:text-xl">{value}</div>
          <div className="mt-1 text-xs font-medium text-slate-500">{label}</div>
        </div>
      </div>
    </div>
  );
}

function CommentItem({ comment }: { comment: CommentsResponse["comments"][0] }) {
  return (
    <div className="flex gap-3">
      {comment.authorThumbnail && (
        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full">
          <Image
            src={comment.authorThumbnail}
            alt={comment.authorName}
            width={32}
            height={32}
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-900">
            {comment.authorName}
          </span>
          <span className="text-xs text-slate-500">
            {formatDate(comment.publishedAt)}
          </span>
        </div>
        <p className="mb-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {comment.text}
        </p>
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <ThumbsUp className="h-3 w-3" />
          <span>{formatKoreanCount(comment.likeCount)}</span>
        </div>
      </div>
    </div>
  );
}
