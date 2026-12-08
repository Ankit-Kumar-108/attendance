"use client"
import { useEffect, useRef } from "react";
import { Spinner } from "./loading-skeleton";

interface InfiniteScrollTriggerProps {
    hasMore: boolean,
    isLoadingMore: boolean,
    onLoadMore: () => void,
    rootMargin?: string,
    scrollContainerRef?: React.RefObject<HTMLElement | null>,
}

export default function InfiniteScrollTrigger({
  hasMore,
  isLoadingMore,
  onLoadMore,
  rootMargin = "200px",
  scrollContainerRef,
}: InfiniteScrollTriggerProps) {
  const sentinalRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!hasMore || isLoadingMore || !sentinalRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { root: scrollContainerRef?.current ?? null, rootMargin },
    );

    observer.observe(sentinalRef.current);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, onLoadMore, rootMargin, scrollContainerRef]);
  if (!hasMore) return null
  return (
    <div ref={sentinalRef} className="flex justify-center py-4">
        {isLoadingMore && <Spinner label="Loading more.." />}
    </div>
  )
}
