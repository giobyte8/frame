import { useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { Masonry } from 'antd';
import styled from 'styled-components';

import { GalleryCtx } from '../../../context/gallery/GalleryCtx';
import MediaThumbnail from './MediaThumbnail';
import PaginationSentinel from './PaginationSentinel';

const S = {
  Grid: styled.div`
    padding: ${({ theme }) => theme.spacing.md};
  `,

  Item: styled(MediaThumbnail)`
    cursor: pointer;

    &:focus-visible {
      border-radius: 4px;
      outline: 2px solid ${({ theme }) => theme.colors.textMuted};
      outline-offset: 2px;
    }

    img {
      border-radius: 4px;
      display: block;
      width: 100%;
      height: auto;
    }
  `,
};

const columns = { xs: 2, sm: 3, lg: 4, xl: 6, xxl: 8 };

const MasonryGrid = () => {
  const { media, restoreSelection, focusRestoredSelection } = useContext(GalleryCtx);
  // Masonry can reposition items after its first layout as thumbnails load.
  const restoresRemaining = useRef(restoreSelection ? 2 : 0);
  const lastRestoredScroll = useRef(window.scrollY);
  const stopListening = useRef<() => void>(() => {});
  const selectedItem = useRef<HTMLDivElement | null>(null);
  const selectedItemRef = useCallback((item: HTMLDivElement | null) => {
    selectedItem.current = item;
  }, []);
  /** Center the selection after layout, allowing one correction for reflow. */
  const restoreSelectedItem = useCallback(() => {
    const item = selectedItem.current;
    if (!item || !restoresRemaining.current) return;
    const firstRestore = restoresRemaining.current === 2;
    restoresRemaining.current -= 1;
    item.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' });
    lastRestoredScroll.current = window.scrollY;
    if (firstRestore && focusRestoredSelection) item.focus({ preventScroll: true });
    if (!restoresRemaining.current) stopListening.current();
  }, [focusRestoredSelection]);

  useEffect(() => {
    if (!restoreSelection || !restoresRemaining.current) return;
    const cancel = () => {
      restoresRemaining.current = 0;
      stopListening.current();
    };
    const onScroll = () => {
      // Mounting Masonry can temporarily shorten the page and clamp the old
      // grid's scroll position before the first layout has been measured.
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const clampedBeforeLayout = restoresRemaining.current === 2
        && window.scrollY < lastRestoredScroll.current
        && window.scrollY >= maxScroll;
      if (clampedBeforeLayout) {
        lastRestoredScroll.current = window.scrollY;
        return;
      }
      if (window.scrollY !== lastRestoredScroll.current) cancel();
    };
    const stop = () => {
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('touchmove', cancel);
    };
    stopListening.current = stop;
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('touchmove', cancel, { passive: true });
    return stop;
  }, [restoreSelection]);

  const items = useMemo(() => media.items.map(item => ({
    key: item.path,
    data: item,
  })), [media.items]);

  return <S.Grid>
    <Masonry
      columns={columns}
      gutter={16}
      items={items}
      onLayoutChange={restoreSelection ? restoreSelectedItem : undefined}
      itemRender={({ data, index }) => (
        <S.Item item={data} index={index} selectedItemRef={selectedItemRef} />
      )}
    />
    <PaginationSentinel />
  </S.Grid>;
};

export default MasonryGrid;
