"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Trash2 } from "lucide-react";
import { formatKoreanCount } from "@/utils/format";
import { useToast } from "@/app/_components/ui/toast";

type SavedChannelItem = {
  saved_at: string;
  channel_id: string;
  channel: {
    channel_id: string;
    title: string | null;
    thumbnail_url: string | null;
    subscriber_count: number | null;
    view_count: number | null;
    video_count: number | null;
    published_at: string | null;
    last_fetched_at: string | null;
  } | null;
};

async function fetchSavedChannels(): Promise<SavedChannelItem[]> {
  const res = await fetch("/api/youtube/saved-channels", { cache: "no-store" });
  const json = await res.json();

  if (!res.ok) {
    if (res.status === 401) {
      throw new Error("UNAUTHORIZED");
    }
    if (res.status === 403 && (json.code === "PLAN_REQUIRED" || json.error === "PLAN_REQUIRED")) {
      throw new Error("PLAN_REQUIRED");
    }
    throw new Error(json.message ?? json.error ?? json.detail ?? "목록을 불러오지 못했습니다.");
  }

  if (!json.ok || !Array.isArray(json.items)) {
    return [];
  }

  return json.items as SavedChannelItem[];
}

export default function ChannelCollectPage() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isRemoving, setIsRemoving] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: items = [], isLoading, error, refetch } = useQuery({
    queryKey: ["saved-channels"],
    queryFn: fetchSavedChannels,
    retry: (_, error) => {
      const msg = (error as Error).message;
      return msg !== "UNAUTHORIZED" && msg !== "PLAN_REQUIRED";
    },
  });

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map((item) => item.channel_id)));
    }
  };

  const handleRemoveSelected = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setIsRemoving(true);
    try {
      const results = await Promise.allSettled(
        ids.map((channelId) =>
          fetch(`/api/youtube/saved-channels/${encodeURIComponent(channelId)}`, {
            method: "DELETE",
          })
        )
      );
      const failed = results.filter((r) => r.status === "rejected" || (r.status === "fulfilled" && !r.value.ok));
      if (failed.length > 0) {
        toast({
          message: failed.length === ids.length ? "삭제에 실패했습니다. 다시 시도해주세요." : "일부 채널 삭제에 실패했습니다.",
          variant: "error",
        });
      } else {
        toast({ message: `${ids.length}개 채널을 삭제했습니다.`, variant: "success" });
      }
      setSelectedIds(new Set());
      await queryClient.invalidateQueries({ queryKey: ["saved-channels"] });
    } catch {
      toast({ message: "삭제 중 오류가 발생했습니다.", variant: "error" });
    } finally {
      setIsRemoving(false);
    }
  };

  const hasChannels = items.length > 0;
  const allSelected = hasChannels && selectedIds.size === items.length;

  if (isLoading) {
    return (
      <div className="mx-auto w-full max-w-[800px] px-4 py-8">
        <Link
          href="/channels"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          채널 검색으로
        </Link>
        <div className="flex items-center justify-center py-16 text-sm text-slate-500">
          모은 채널 불러오는 중...
        </div>
      </div>
    );
  }

  if (error) {
    const errMsg = (error as Error).message;
    const isUnauth = errMsg === "UNAUTHORIZED";
    const isPlanRequired = errMsg === "PLAN_REQUIRED";
    
    // UNAUTHORIZED인 경우 자동으로 로그인 페이지로 리다이렉트
    if (isUnauth) {
      if (typeof window !== "undefined") {
        window.location.href = `/login?redirect=${encodeURIComponent("/channels/collect")}`;
      }
      return null;
    }
    
    return (
      <div className="mx-auto w-full max-w-[800px] px-4 py-8">
        <Link
          href="/channels"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          채널 검색으로
        </Link>
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-6 text-center">
          <p className="text-sm font-medium text-red-700">
            {isPlanRequired ? "채널 저장 기능은 Business 또는 Pro 구독 회원만 이용할 수 있습니다." : errMsg}
          </p>
          {isPlanRequired ? (
            <Link
              href="/membership"
              className="mt-3 inline-block text-sm font-semibold text-primary hover:underline"
            >
              구독하기
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-3 text-sm font-semibold text-primary hover:underline"
            >
              다시 시도
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[800px] px-4 py-8">
      <Link
        href="/channels"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        채널 검색으로
      </Link>

      <h1 className="text-2xl font-bold text-slate-900">채널 모으기</h1>
      <p className="mt-2 text-sm text-slate-500">
        모아둔 채널을 모아서 보고, 선택해 삭제하거나 상세 페이지로 이동할 수 있어요.
      </p>

      {hasChannels ? (
        <>
          <div className="mt-6 flex items-center justify-between gap-3">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <span className="text-sm font-medium text-slate-700">전체 선택</span>
            </label>
            <button
              type="button"
              onClick={handleRemoveSelected}
              disabled={isRemoving || selectedIds.size === 0}
              className="ml-auto inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-100 disabled:opacity-60 disabled:pointer-events-none"
            >
              <Trash2 className="h-4 w-4" />
              {isRemoving ? "삭제 중..." : `채널 삭제`}
            </button>
          </div>

          <ul className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {items.map((item) => {
              const channelId = item.channel_id;
              const channel = item.channel;
              const name = channel?.title ?? "(제목 없음)";
              const subscribers = channel?.subscriber_count ?? 0;
              const imageUrl = channel?.thumbnail_url ?? "";
              const isSelected = selectedIds.has(channelId);

              return (
                <li
                  key={channelId}
                  className={`flex items-center gap-4 px-4 py-4 transition sm:px-5 ${
                    isSelected ? "bg-primary/5" : "hover:bg-slate-50/80"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(channelId)}
                    onClick={(e) => e.stopPropagation()}
                    className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-primary focus:ring-primary"
                    aria-label={`${name} 선택`}
                  />
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-slate-200">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">{name}</p>
                    <p className="text-xs text-slate-500">
                      구독자 {formatKoreanCount(subscribers)}
                    </p>
                  </div>
                  <Link
                    href={`/channels/${channelId}`}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    상세 보기
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-16 text-center">
          <p className="text-sm font-medium text-slate-600">아직 모은 채널이 없어요</p>
          <p className="mt-1 text-sm text-slate-500">채널 검색에서 관심 채널을 모아보세요.</p>
          <Link
            href="/channels"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary/90"
          >
            채널 검색하기
          </Link>
        </div>
      )}
    </div>
  );
}
