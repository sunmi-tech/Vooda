"use client";

import { useEffect, type RefObject } from "react";

export type UseInfiniteScrollOptions = {
  /** 감지 시 호출할 콜백 */
  onReach: () => void;
  /** observer 활성화 여부 (false면 구독 안 함) */
  enabled?: boolean;
  /** 루트 margin (기본 "200px") */
  rootMargin?: string;
  /** threshold (기본 0.1) */
  threshold?: number;
};

/**
 * ref 요소가 뷰포트에 들어오면 onReach를 호출하는 무한 스크롤 훅.
 */
export function useInfiniteScroll(
  ref: RefObject<HTMLDivElement | null>,
  options: UseInfiniteScrollOptions
) {
  const {
    onReach,
    enabled = true,
    rootMargin = "200px",
    threshold = 0.1,
  } = options;

  useEffect(() => {
    if (!enabled) return;

    const target = ref.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          onReach();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [ref, enabled, onReach, rootMargin, threshold]);
}
