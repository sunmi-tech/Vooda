"use client";

import * as React from "react";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import Divider from "./ui/Divider";

type UploadDate = "1d" | "1w" | "1m" | "1y" | null;
type VideoLength = "shorts" | "lt4" | "lt20" | "gte20" | null;
type Views = "gte1k" | "gte10k" | "gte100k" | null;
type Subs = "lt10k" | "lt100k" | "gte100k" | null;

export type Filters = {
  uploadDate: UploadDate;
  videoLength: VideoLength;
  views: Views;
  subs: Subs;
};

const DEFAULT_FILTERS: Filters = {
  uploadDate: null,
  videoLength: null,
  views: null,
  subs: null,
};

const labelUploadDate = (v: UploadDate) =>
  v === "1d"
    ? "최근 1일"
    : v === "1w"
    ? "최근 1주"
    : v === "1m"
    ? "최근 1개월"
    : v === "1y"
    ? "최근 1년"
    : "선택";

const labelVideoLength = (v: VideoLength) =>
  v === "shorts"
    ? "쇼츠"
    : v === "lt4"
    ? "4분 미만"
    : v === "lt20"
    ? "20분 미만"
    : v === "gte20"
    ? "20분 이상"
    : "선택";

const labelViews = (v: Views) =>
  v === "gte1k"
    ? "1천 이상"
    : v === "gte10k"
    ? "1만 이상"
    : v === "gte100k"
    ? "10만 이상"
    : "선택";

const labelSubs = (v: Subs) =>
  v === "lt10k"
    ? "1만 미만"
    : v === "lt100k"
    ? "10만 미만"
    : v === "gte100k"
    ? "10만 이상"
    : "선택";

function Field({
  title,
  value,
  active,
  onClick,
}: {
  title: string;
  value: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group flex min-w-0 flex-1 items-center justify-between px-6 py-3 text-left",
        "transition",
        active ? "bg-muted/60" : "hover:bg-muted/60",
        "focus:outline-none focus:ring-2 focus:ring-primary/30",
      ].join(" ")}
      aria-expanded={active}
      aria-label={`${title} 선택`}
    >
      <div className="min-w-0">
        <div className="text-xs font-semibold text-foreground/70">{title}</div>
        <div className="mt-0.5 truncate text-sm text-foreground">{value}</div>
      </div>
      <ChevronDown
        className={[
          "ml-3 h-4 w-4 shrink-0 text-foreground/60 transition",
          active ? "rotate-180" : "group-hover:text-foreground/70",
        ].join(" ")}
      />
    </button>
  );
}

function MenuItem({
  children,
  active,
  onClick,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm",
        active ? "bg-primary/10" : "hover:bg-muted/60",
        "focus:outline-none focus:ring-2 focus:ring-primary/30",
      ].join(" ")}
    >
      <span>{children}</span>
      {active ? (
        <span className="text-xs font-semibold text-primary">선택</span>
      ) : null}
    </button>
  );
}

export default function SearchPillBar({
  onSearch,
}: {
  onSearch?: (payload: { q: string; apiKey: string; filters: Filters }) => void;
}) {
  const [q, setQ] = React.useState("");
  const [apiKey, setApiKey] = React.useState("");

  const [filters, setFilters] = React.useState<Filters>(DEFAULT_FILTERS);
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  const [openField, setOpenField] = React.useState<
    "uploadDate" | "videoLength" | "views" | "subs" | null
  >(null);

  const wrapRef = React.useRef<HTMLDivElement | null>(null);

  // ✅ 각 필드 wrapper의 DOM을 잡아서 width만큼 드롭다운 띄우기
  const fieldRefs = React.useRef<Record<string, HTMLDivElement | null>>({
    uploadDate: null,
    videoLength: null,
    views: null,
    subs: null,
  });

  const [menuRect, setMenuRect] = React.useState<{
    left: number;
    width: number;
  } | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch?.({ q, apiKey, filters });
  };

  const closeAll = () => {
    setFiltersOpen(false);
    setOpenField(null);
    setMenuRect(null);
  };

  // 바깥 클릭 닫기
  React.useEffect(() => {
    const onDown = (ev: MouseEvent) => {
      if (!filtersOpen) return;
      const el = wrapRef.current;
      if (!el) return;
      if (!el.contains(ev.target as Node)) closeAll();
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [filtersOpen]);

  // ✅ openField가 바뀌면, 그 필드 폭/좌표로 드롭다운 위치 계산
  React.useLayoutEffect(() => {
    if (!filtersOpen || !openField) {
      setMenuRect(null);
      return;
    }
    const host = wrapRef.current;
    const el = fieldRefs.current[openField];
    if (!host || !el) return;

    const hostRect = host.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();

    setMenuRect({
      left: elRect.left - hostRect.left,
      width: elRect.width,
    });
  }, [filtersOpen, openField]);

  const renderDropdown = () => {
    if (!openField || !menuRect) return null;

    const box = [
      "absolute top-[calc(100%+10px)] z-30",
      "rounded-2xl border border-border bg-background p-2 shadow-lg",
    ].join(" ");

    const style: React.CSSProperties = {
      left: menuRect.left,
      width: menuRect.width,
    };

    if (openField === "uploadDate") {
      return (
        <div className={box} style={style} role="listbox" aria-label="업로드 날짜">
          <MenuItem
            active={filters.uploadDate === null}
            onClick={() => {
              setFilters((p) => ({ ...p, uploadDate: null }));
              setOpenField(null);
            }}
          >
            선택 안 함
          </MenuItem>
          <MenuItem
            active={filters.uploadDate === "1d"}
            onClick={() => {
              setFilters((p) => ({ ...p, uploadDate: "1d" }));
              setOpenField(null);
            }}
          >
            최근 1일
          </MenuItem>
          <MenuItem
            active={filters.uploadDate === "1w"}
            onClick={() => {
              setFilters((p) => ({ ...p, uploadDate: "1w" }));
              setOpenField(null);
            }}
          >
            최근 1주
          </MenuItem>
          <MenuItem
            active={filters.uploadDate === "1m"}
            onClick={() => {
              setFilters((p) => ({ ...p, uploadDate: "1m" }));
              setOpenField(null);
            }}
          >
            최근 1개월
          </MenuItem>
          <MenuItem
            active={filters.uploadDate === "1y"}
            onClick={() => {
              setFilters((p) => ({ ...p, uploadDate: "1y" }));
              setOpenField(null);
            }}
          >
            최근 1년
          </MenuItem>
        </div>
      );
    }

    if (openField === "videoLength") {
      return (
        <div className={box} style={style} role="listbox" aria-label="영상 길이">
          <MenuItem
            active={filters.videoLength === null}
            onClick={() => {
              setFilters((p) => ({ ...p, videoLength: null }));
              setOpenField(null);
            }}
          >
            선택 안 함
          </MenuItem>
          <MenuItem
            active={filters.videoLength === "shorts"}
            onClick={() => {
              setFilters((p) => ({ ...p, videoLength: "shorts" }));
              setOpenField(null);
            }}
          >
            쇼츠
          </MenuItem>
          <MenuItem
            active={filters.videoLength === "lt4"}
            onClick={() => {
              setFilters((p) => ({ ...p, videoLength: "lt4" }));
              setOpenField(null);
            }}
          >
            4분 미만
          </MenuItem>
          <MenuItem
            active={filters.videoLength === "lt20"}
            onClick={() => {
              setFilters((p) => ({ ...p, videoLength: "lt20" }));
              setOpenField(null);
            }}
          >
            20분 미만
          </MenuItem>
          <MenuItem
            active={filters.videoLength === "gte20"}
            onClick={() => {
              setFilters((p) => ({ ...p, videoLength: "gte20" }));
              setOpenField(null);
            }}
          >
            20분 이상
          </MenuItem>
        </div>
      );
    }

    if (openField === "views") {
      return (
        <div className={box} style={style} role="listbox" aria-label="조회수">
          <MenuItem
            active={filters.views === null}
            onClick={() => {
              setFilters((p) => ({ ...p, views: null }));
              setOpenField(null);
            }}
          >
            선택 안 함
          </MenuItem>
          <MenuItem
            active={filters.views === "gte1k"}
            onClick={() => {
              setFilters((p) => ({ ...p, views: "gte1k" }));
              setOpenField(null);
            }}
          >
            1천 이상
          </MenuItem>
          <MenuItem
            active={filters.views === "gte10k"}
            onClick={() => {
              setFilters((p) => ({ ...p, views: "gte10k" }));
              setOpenField(null);
            }}
          >
            1만 이상
          </MenuItem>
          <MenuItem
            active={filters.views === "gte100k"}
            onClick={() => {
              setFilters((p) => ({ ...p, views: "gte100k" }));
              setOpenField(null);
            }}
          >
            10만 이상
          </MenuItem>
        </div>
      );
    }

    // subs
    return (
      <div className={box} style={style} role="listbox" aria-label="구독자 수">
        <MenuItem
          active={filters.subs === null}
          onClick={() => {
            setFilters((p) => ({ ...p, subs: null }));
            setOpenField(null);
          }}
        >
          선택 안 함
        </MenuItem>
        <MenuItem
          active={filters.subs === "lt10k"}
          onClick={() => {
            setFilters((p) => ({ ...p, subs: "lt10k" }));
            setOpenField(null);
          }}
        >
          1만 미만
        </MenuItem>
        <MenuItem
          active={filters.subs === "lt100k"}
          onClick={() => {
            setFilters((p) => ({ ...p, subs: "lt100k" }));
            setOpenField(null);
          }}
        >
          10만 미만
        </MenuItem>
        <MenuItem
          active={filters.subs === "gte100k"}
          onClick={() => {
            setFilters((p) => ({ ...p, subs: "gte100k" }));
            setOpenField(null);
          }}
        >
          10만 이상
        </MenuItem>
      </div>
    );
  };

  return (
    <div ref={wrapRef} className="w-full">
      <form onSubmit={submit} className="w-full" aria-label="YouTube 검색 바">
        <div className="relative">
          {/* 기본 검색 pill */}
          <div className="relative flex w-full items-stretch rounded-full border border-border bg-background hover:shadow-sm">
            <div className="flex min-w-0 flex-1 items-stretch">
              <div className="flex w-[280px] max-w-[40vw] flex-col justify-center px-6 py-3">
                <label className="text-xs font-semibold text-foreground/70">
                  API Key
                </label>
                <input
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="YouTube API Key 입력"
                  className="mt-0.5 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
              </div>

              <Divider />

              <div className="flex min-w-0 flex-1 flex-col justify-center px-6 py-3">
                <label className="text-xs font-semibold text-foreground/70">
                  검색어
                </label>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="예: 고양이 브이로그"
                  className="mt-0.5 w-full min-w-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pr-2">
              <button
                type="button"
                onClick={() => {
                  setFiltersOpen((v) => !v);
                  setOpenField(null);
                }}
                className="grid h-12 w-12 place-items-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
                aria-label="필터"
                title="필터"
              >
                <SlidersHorizontal className="h-5 w-5" />
              </button>

              <button
                type="submit"
                className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary/40"
                aria-label="검색"
                title="검색"
              >
                <Search className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>

          {/* 필터 오버레이 (여행검색바처럼 같은 pill 레이아웃) */}
          <div
            className={[
              "absolute inset-0 z-20",
              "rounded-full border border-border bg-background shadow-sm",
              "transition-all duration-200 ease-out",
              filtersOpen
                ? "opacity-100 pointer-events-auto"
                : "opacity-0 pointer-events-none",
            ].join(" ")}
          >
            <div className="relative flex h-full items-stretch">
              <div
                ref={(n) => {
                  fieldRefs.current.uploadDate = n;
                }}
                className="flex min-w-0 flex-1"
              >
                <Field
                  title="업로드 날짜"
                  value={labelUploadDate(filters.uploadDate)}
                  active={openField === "uploadDate"}
                  onClick={() =>
                    setOpenField((k) =>
                      k === "uploadDate" ? null : "uploadDate"
                    )
                  }
                />
              </div>

              <Divider />

              <div
                ref={(n) => {
                  fieldRefs.current.videoLength = n;
                }}
                className="flex min-w-0 flex-1"
              >
                <Field
                  title="영상 길이"
                  value={labelVideoLength(filters.videoLength)}
                  active={openField === "videoLength"}
                  onClick={() =>
                    setOpenField((k) =>
                      k === "videoLength" ? null : "videoLength"
                    )
                  }
                />
              </div>

              <Divider />

              <div
                ref={(n) => {
                  fieldRefs.current.views = n;
                }}
                className="flex min-w-0 flex-1"
              >
                <Field
                  title="조회수"
                  value={labelViews(filters.views)}
                  active={openField === "views"}
                  onClick={() =>
                    setOpenField((k) => (k === "views" ? null : "views"))
                  }
                />
              </div>

              <Divider />

              <div
                ref={(n) => {
                  fieldRefs.current.subs = n;
                }}
                className="flex min-w-0 flex-1"
              >
                <Field
                  title="구독자 수"
                  value={labelSubs(filters.subs)}
                  active={openField === "subs"}
                  onClick={() =>
                    setOpenField((k) => (k === "subs" ? null : "subs"))
                  }
                />
              </div>

              <div className="flex items-center pr-2">
                <button
                  type="button"
                  onClick={closeAll}
                  className="grid h-12 w-12 place-items-center rounded-full border border-border bg-background text-foreground shadow-sm transition hover:bg-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
                  aria-label="필터 닫기"
                  title="닫기"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* ✅ 드롭다운: openField의 “필드 폭”만큼만 */}
              {renderDropdown()}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
