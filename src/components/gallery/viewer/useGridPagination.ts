import { useEffect, useRef, useState, type RefObject } from 'react';

import type { GridMode } from '../../../context/gallery/GalleryCtx';
import type { GalleryMedia } from '../../../hooks/useGalleryMedia';
import type { UUID } from '../../../types/api';

const PREFETCH_DISTANCE = 500;

/** Gutters can give Masonry a height before its nearby images are measured. */
function isMasonryReady(layout: HTMLDivElement, itemCount: number): boolean {
  if (layout.getBoundingClientRect().height <= 0) return false;
  const images = Array.from(layout.querySelectorAll('img'));
  if (images.length < itemCount) return false;

  return images.every(image => {
    if (image.complete) return true;
    const rect = image.getBoundingClientRect();
    return rect.top > window.innerHeight + PREFETCH_DISTANCE || rect.bottom < -PREFETCH_DISTANCE;
  });
}

/**
 * Fetch pages near the end of a grid, without treating Masonry's provisional
 * geometry as its final height. Readiness is rechecked as pages are appended.
 *
 * @param media Current items and pagination state.
 * @param mode Active grid layout.
 * @param layoutRef Element containing the grid, before the sentinel.
 * @param directoryId Directory that owns the current layout.
 * @returns Ref for the sentinel placed after the grid.
 */
export function useGridPagination(
  media: GalleryMedia,
  mode: GridMode,
  layoutRef: RefObject<HTMLDivElement | null>,
  directoryId: UUID,
) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const fetchingRef = useRef<Promise<unknown> | null>(null);
  const [readyLayout, setReadyLayout] = useState<{ directoryId: UUID; itemCount: number } | null>(null);
  const { canFetchMore, isLoadingMore, fetchMore } = media;
  const itemCount = media.items.length;

  useEffect(() => {
    if (mode !== 'masonry' || !canFetchMore || itemCount === 0) return;
    if (readyLayout?.directoryId === directoryId && readyLayout.itemCount === itemCount) return;
    const layout = layoutRef.current;
    if (!layout) return;

    let active = true;
    let frame = 0;
    const checkLayout = () => {
      if (active && isMasonryReady(layout, itemCount)) {
        stop();
        setReadyLayout({ directoryId, itemCount });
      }
    };
    // Masonry measures in an animation frame; check after it can reposition.
    const scheduleCheck = () => {
      if (!active) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(checkLayout);
      });
    };
    const observer = new ResizeObserver(scheduleCheck);
    const stop = () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      layout.removeEventListener('load', scheduleCheck, true);
      layout.removeEventListener('error', scheduleCheck, true);
      window.removeEventListener('scroll', scheduleCheck);
    };
    observer.observe(layout);
    layout.addEventListener('load', scheduleCheck, true);
    layout.addEventListener('error', scheduleCheck, true);
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    scheduleCheck();
    return stop;
  }, [canFetchMore, directoryId, itemCount, layoutRef, mode, readyLayout]);

  useEffect(() => {
    fetchingRef.current = null;
  }, [directoryId]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    const ready = mode === 'squared' || itemCount === 0 ||
      (readyLayout?.directoryId === directoryId && readyLayout.itemCount === itemCount);
    if (!sentinel || !canFetchMore || !ready || isLoadingMore) return;

    let active = true;
    const observer = new IntersectionObserver(([entry]) => {
      if (active && entry.isIntersecting && !fetchingRef.current) {
        const layout = layoutRef.current;
        if (mode === 'masonry' && itemCount > 0 && (!layout || !isMasonryReady(layout, itemCount))) {
          setReadyLayout(null);
          return;
        }
        const request = fetchMore();
        fetchingRef.current = request;
        const release = () => {
          if (fetchingRef.current === request) fetchingRef.current = null;
        };
        void request.then(release, release);
      }
    }, { rootMargin: `0px 0px ${PREFETCH_DISTANCE}px 0px`, threshold: 0.1 });
    observer.observe(sentinel);
    return () => {
      active = false;
      observer.disconnect();
    };
  }, [canFetchMore, directoryId, fetchMore, isLoadingMore, itemCount, layoutRef, mode, readyLayout]);

  return sentinelRef;
}
