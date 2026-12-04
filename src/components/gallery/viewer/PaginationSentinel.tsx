import { useContext, useEffect, useRef } from 'react';
import styled from 'styled-components';

import { GalleryCtx } from '../../../context/gallery/GalleryCtx';

const S = {
  Sentinel: styled.div`
    height: 1px;
    pointer-events: none;
  `,
};

/** Load the next page when the end of a grid approaches the viewport. */
const PaginationSentinel = () => {
  const { media: { canFetchMore, isFetching, fetchMore } } = useContext(GalleryCtx);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    // Reobserve after a background refresh, which cannot queue a next page.
    if (!sentinel || !canFetchMore || isFetching) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void fetchMore({ cancelRefetch: false });
    }, { rootMargin: '0px 0px 500px 0px', threshold: 0.1 });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [canFetchMore, isFetching, fetchMore]);

  return canFetchMore ? <S.Sentinel ref={sentinelRef} aria-hidden="true" /> : null;
};

export default PaginationSentinel;
