"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink, Youtube, Eye, ThumbsUp } from "lucide-react";
import { InfoTooltip } from "@/app/_components/ui/InfoTooltip";
import type { ChannelDetailResponse } from "@/app/api/youtube/channels/[id]/route";
import type { ChannelVideosResponse, Video } from "@/libs/api/youtube";
import {
  formatDate,
  formatDuration,
  formatKoreanCount,
  formatNumber,
} from "@/utils/format";

async function fetchChannel(id: string): Promise<ChannelDetailResponse> {
  const res = await fetch(`/api/youtube/channels/${encodeURIComponent(id)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "채널 정보를 불러오지 못했습니다.");
  return data;
}

async function fetchChannelVideos(
  id: string
): Promise<ChannelVideosResponse> {
  const res = await fetch(
    `/api/youtube/channels/${encodeURIComponent(id)}/videos`
  );
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error ?? "채널 영상 정보를 불러오지 못했습니다.");
  return data;
}

export default function ChannelPage() {
  const params = useParams();
  const channelId = params.id as string;

  const { data: channel, isLoading, error } = useQuery({
    queryKey: ["channel", channelId],
    queryFn: () => fetchChannel(channelId),
    enabled: !!channelId,
    staleTime: 60 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
  });

  const { data: videosData } = useQuery({
    queryKey: ["channel", channelId, "videos"],
    queryFn: () => fetchChannelVideos(channelId),
    enabled: !!channelId && !!channel,
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[980px] px-4 py-8">
        <div className="flex items-center justify-center py-24">
          <p className="text-sm text-slate-500">채널 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !channel) {
    return (
      <div className="mx-auto w-full max-w-[980px] px-4 py-8">
        <Link
          href="/channels"
          className="inline-flex w-fit items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          채널 검색으로
        </Link>
        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error instanceof Error ? error.message : "채널을 찾을 수 없습니다."}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[980px] px-4 py-8">
      {/* Top bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/channels"
          className="inline-flex w-fit items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          채널 검색으로
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`https://www.youtube.com/channel/${channelId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-red-400/40"
          >
            <Youtube className="h-4 w-4" />
            YouTube에서 보기
            <ExternalLink className="h-4 w-4 opacity-90" />
          </a>

          <button
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            채널 모으기
          </button>
        </div>
      </div>

      {/* Header card */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32" />

        <div className="relative p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            {/* Avatar */}
            <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28 overflow-hidden rounded-full ring-4 ring-white bg-slate-200">
              {channel.profileImageUrl ? (
                <Image
                  src={channel.profileImageUrl}
                  alt={channel.channelName}
                  fill
                  className="object-cover"
                  sizes="112px"
                />
              ) : (
                <div className="absolute inset-0 rounded-full bg-slate-200" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <h1 className="truncate text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {channel.channelName}
                  </h1>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                      <span className="text-slate-400">ID</span>
                      <span className="font-medium text-slate-700 max-w-[165px]">
                        {channel.id}
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                      <span className="text-slate-400">카테고리</span>
                      <span className="font-medium text-slate-700">
                        {videosData?.topCategoryTitle ??
                          videosData?.topCategoryId ??
                          "—"}
                      </span>
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">
                      <span className="text-slate-400">국가</span>
                      <span className="font-medium text-slate-700">
                        {channel.country ?? "—"}
                      </span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center">
                    <div className="text-sm font-extrabold text-slate-900">
                      {videosData?.recentUploadDate
                        ? formatDate(videosData.recentUploadDate)
                        : "—"}
                    </div>
                    <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                      최근 업로드
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-center">
                    <div className="text-sm font-extrabold text-slate-900">
                      {channel.ViewsperSubscriber > 0
                        ? `${formatNumber(
                          Number((channel.ViewsperSubscriber * 100).toFixed(1))
                        )}%`
                        : "—"}
                    </div>
                    <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                      조회/구독 비율
                      <InfoTooltip
                        content="값이 높을수록 구독자 수에 비해 영상이 잘 퍼지고 있는 채널입니다."
                        contentClassName="w-[220px]"
                      />
                    </div>
                  </div>
                </div>

              </div>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 line-clamp-3">
                {channel.description || "채널 소개가 없습니다."}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                <StatCard label="구독자" value={formatKoreanCount(channel.Subscribers)} />
                <StatCard label="누적 조회수" value={formatKoreanCount(channel.TotalViews)} />
                <StatCard label="총 영상 수" value={formatKoreanCount(channel.TotalVideos)} />
                <StatCard label="채널 개설일" value={channel.ChannelCreationDate} />
                <StatCard
                  label="최근 30일 업로드"
                  value={
                    videosData?.uploadsLast30Days != null
                      ? formatNumber(videosData.uploadsLast30Days) + "개"  
                      : "—"
                  }
                />
                <StatCard
                  label="평균 조회수 (최근 10개)"
                  value={
                    videosData?.avgViewsRecent10 != null
                      ? formatKoreanCount(videosData.avgViewsRecent10)
                      : "—"
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sections */}
      <div className="mt-10 grid gap-8">
        <section>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">최근 영상</h2>
              <p className="mt-1 text-sm text-slate-500">
                최신 업로드 순으로 표시됩니다.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {videosData?.recentVideos?.length
              ? videosData.recentVideos.map((video) => (
                <VideoCard key={video.id} video={video} />
              ))
              : Array.from({ length: 6 }, (_, i) => (
                <VideoCard key={`placeholder-${i}`} />
              ))}
          </div>
        </section>

        <section>
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">인기 영상 Top 10</h2>
              <p className="mt-1 text-sm text-slate-500">
                최근 업로드된 영상(최대 50개) 중 조회수 기준으로 정렬됩니다.
              </p>
            </div>
          </div>

          <ul className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            {videosData?.topVideos?.length
              ? videosData.topVideos.map((video, i) => (
                <TopVideoRow
                  key={video.id}
                  rank={i + 1}
                  video={video}
                />
              ))
              : Array.from({ length: 10 }, (_, i) => (
                <li
                  key={`placeholder-${i}`}
                  className="group flex items-center gap-4 px-4 py-3 sm:px-5 sm:py-4 transition hover:bg-slate-50"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-extrabold text-slate-600">
                    {i + 1}
                  </span>
                  <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-200 sm:h-16 sm:w-32">
                    <div className="absolute inset-0 bg-gradient-to-tr from-slate-300/40 to-transparent" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="h-4 w-full max-w-[520px] rounded bg-slate-200" />
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>조회수 —</span>
                      <span>좋아요 —</span>
                      <span>게시일 —</span>
                    </div>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3">
      <div className="text-lg font-extrabold text-slate-900 sm:text-xl">{value}</div>
      <div className="mt-1 text-xs font-medium text-slate-500">{label}</div>
    </div>
  );
}

function VideoCard({ video }: { video?: Video }) {
  if (!video) {
    return (
      <div className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md">
        <div className="relative aspect-video w-full bg-slate-200">
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-300/40 to-transparent" />
          <div className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-1 text-[11px] font-semibold text-white">
            0:00
          </div>
        </div>
        <div className="p-4">
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="mt-2 h-4 w-3/4 rounded bg-slate-200" />
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="rounded-full bg-slate-100 px-2 py-1">—</span>
          </div>
        </div>
      </div>
    );
  }
  return (
    <a
      href={`https://www.youtube.com/watch?v=${video.id}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group block overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-video w-full bg-slate-200">
        <Image
          src={video.thumbnailUrl}
          alt={video.title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, 33vw"
        />
        <div className="absolute bottom-2 right-2 rounded-md bg-black/70 px-2 py-1 text-[11px] font-semibold text-white">
          {formatDuration(video.durationSec)}
        </div>
      </div>
      <div className="p-4">
        <p className="line-clamp-2 text-sm font-medium text-slate-900">
          {video.title}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1">
            <Eye className="h-3.5 w-3.5" aria-hidden />
            {formatKoreanCount(video.views)}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-2 py-1">
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden />
            {formatKoreanCount(video.likes)}
          </span>
          <span className="rounded-full px-2 py-1">
            {formatDate(video.publishedAt)}
          </span>
          {video.isShorts && (
            <span className="rounded-full bg-slate-100 px-2 py-1">Shorts</span>
          )}
        </div>
      </div>
    </a>
  );
}

const RANK_MEDALS: Record<number, string> = {
  1: "🥇",
  2: "🥈",
  3: "🥉",
};

function TopVideoRow({ rank, video }: { rank: number; video: Video }) {
  const rankDisplay = RANK_MEDALS[rank] ?? rank;
  const isMedal = rank <= 3;

  return (
    <li className="group flex items-center gap-4 px-4 py-3 sm:px-5 sm:py-4 transition hover:bg-slate-50">
      <span
        className={
          isMedal
            ? "flex h-12 w-12 shrink-0 items-center justify-center text-4xl"
            : "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-extrabold text-slate-600"
        }
        aria-label={`${rank}위`}
      >
        {rankDisplay}
      </span>
      <a
        href={`https://www.youtube.com/watch?v=${video.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex h-16 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-200 sm:h-16 sm:w-32"
      >
        <Image
          src={video.thumbnailUrl}
          alt={video.title}
          fill
          className="object-cover"
          sizes="128px"
        />
      </a>
      <div className="min-w-0 flex-1">
        <a
          href={`https://www.youtube.com/watch?v=${video.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="line-clamp-2 text-sm font-medium text-slate-900 hover:text-slate-700"
        >
          {video.title}
        </a>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" aria-hidden />
            {formatKoreanCount(video.views)}
          </span>
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden />
            {formatKoreanCount(video.likes)}
          </span>
          <span>게시일 {formatDate(video.publishedAt)}</span>
          {video.isShorts && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5">Shorts</span>
          )}
        </div>
      </div>
      <a
        href={`https://www.youtube.com/watch?v=${video.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 group-hover:inline-flex"
      >
        상세
      </a>
    </li>
  );
}
