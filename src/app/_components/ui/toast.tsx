"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type ToastVariant = "default" | "success" | "error" | "warning";

export type ToastOptions = {
  title?: string;
  message: string;
  variant?: ToastVariant;
  duration?: number; // ms, default 3000
  actionLabel?: string;
  onAction?: () => void;
};

type ToastItem = Required<Pick<ToastOptions, "message">> &
  Omit<ToastOptions, "message"> & {
    id: string;
    createdAt: number;
  };

type ToastContextValue = {
  toast: (opts: ToastOptions) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function uid() {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<string, number>());

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
    const t = timers.current.get(id);
    if (t) window.clearTimeout(t);
    timers.current.delete(id);
  }, []);

  const dismissAll = useCallback(() => {
    setItems([]);
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current.clear();
  }, []);

  const toast = useCallback(
    (opts: ToastOptions) => {
      const id = uid();
      const duration = opts.duration ?? 3000;

      const next: ToastItem = {
        id,
        createdAt: Date.now(),
        title: opts.title,
        message: opts.message,
        variant: opts.variant ?? "default",
        duration,
        actionLabel: opts.actionLabel,
        onAction: opts.onAction,
      };

      setItems((prev) => {
        // 최신이 위로 오게
        const merged = [next, ...prev];
        // 너무 많아지는 것 방지 (원하면 조절)
        return merged.slice(0, 5);
      });

      if (duration > 0) {
        const timerId = window.setTimeout(() => dismiss(id), duration);
        timers.current.set(id, timerId);
      }

      return id;
    },
    [dismiss]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissAll();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dismissAll]);

  const value = useMemo(() => ({ toast, dismiss, dismissAll }), [
    toast,
    dismiss,
    dismissAll,
  ]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport items={items} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within <ToastProvider />");
  return ctx;
}

function ToastViewport({
  items,
  onDismiss,
}: {
  items: ToastItem[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div
      className="fixed top-4 right-4 z-50 flex w-[340px] max-w-[calc(100vw-2rem)] flex-col gap-3 pointer-events-none"
      aria-live="polite"
      aria-relevant="additions removals"
    >
      {items.map((t) => (
        <ToastCard key={t.id} toast={t} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  );
}

function variantStyles(v: ToastVariant) {
  switch (v) {
    case "success":
      return "border-l-emerald-500";
    case "error":
      return "border-l-rose-500";
    case "warning":
      return "border-l-amber-500";
    default:
      return "border-l-slate-400";
  }
}

function ToastCard({
  toast,
  onDismiss,
}: {
  toast: ToastItem;
  onDismiss: () => void;
}) {
  const borderClass = variantStyles(toast.variant ?? "default");

  return (
    <div
      className={[
        "pointer-events-auto toast-in rounded-xl border border-slate-200/80 bg-white shadow-md",
        "border-l-4 pl-4 pr-3 py-3 flex items-start gap-3",
        borderClass,
      ].join(" ")}
      role="status"
    >
      <div className="min-w-0 flex-1 py-0.5">
        {toast.title ? (
          <p className="text-sm font-semibold text-slate-800">{toast.title}</p>
        ) : null}
        <p
          className={
            toast.title
              ? "mt-0.5 text-sm text-slate-600 wrap-break-word whitespace-pre-line"
              : "text-sm text-slate-700 wrap-break-word whitespace-pre-line"
          }
        >
          {toast.message}
        </p>
        {toast.actionLabel && toast.onAction ? (
          <button
            type="button"
            onClick={() => {
              toast.onAction?.();
              onDismiss();
            }}
            className="mt-2 inline-flex rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {toast.actionLabel}
          </button>
        ) : null}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 -mr-1 -mt-0.5 rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
        aria-label="닫기"
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}
