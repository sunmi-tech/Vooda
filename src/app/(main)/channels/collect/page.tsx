"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";

// 플레이스홀더: 나중에 API/상태로 교체
const PLACEHOLDER_CHANNELS = [
  { id: "1", name: "채널 A", subscribers: "12만", imageUrl: "" },
  { id: "2", name: "채널 B", subscribers: "5.2만", imageUrl: "" },
  { id: "3", name: "채널 C", subscribers: "89만", imageUrl: "" },
];

export default function ChannelCollectPage() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [channels] = useState(PLACEHOLDER_CHANNELS); // 빈 배열 [] 로 두면 빈 상태 UI

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === channels.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(channels.map((c) => c.id)));
    }
  };

  const handleRemoveSelected = () => {
    // TODO: 선택 항목 삭제 API/상태 연동
    setSelectedIds(new Set());
  };

  const hasChannels = channels.length > 0;
  const allSelected = hasChannels && selectedIds.size === channels.length;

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
          {/* 선택 액션 */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <span className="text-sm font-medium text-slate-700">
                전체 선택
              </span>
            </label>
            {selectedIds.size > 0 && (
              <button
                type="button"
                onClick={handleRemoveSelected}
                className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4" />
                선택 삭제 ({selectedIds.size})
              </button>
            )}
          </div>

          {/* 채널 목록 */}
          <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white overflow-hidden">
            {channels.map((channel) => {
              const isSelected = selectedIds.has(channel.id);
              return (
                <li
                  key={channel.id}
                  className={`flex items-center gap-4 px-4 py-4 sm:px-5 transition ${
                    isSelected ? "bg-primary/5" : "hover:bg-slate-50/80"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(channel.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer"
                    aria-label={`${channel.name} 선택`}
                  />
                  <div
                    className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-slate-200"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">{channel.name}</p>
                    <p className="text-xs text-slate-500">
                      구독자 {channel.subscribers}
                    </p>
                  </div>
                  <Link
                    href={`/channels/${channel.id}`}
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
          <p className="text-sm font-medium text-slate-600">
            아직 모은 채널이 없어요
          </p>
          <p className="mt-1 text-sm text-slate-500">
            채널 검색에서 관심 채널을 모아보세요.
          </p>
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
