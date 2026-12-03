import { useContext, useRef } from 'react';
import styled from 'styled-components';

import { GalleryCtx, type GridMode } from '../../context/gallery/GalleryCtx';
import Toolbar from './Toolbar';
import MasonryGrid from './viewer/MasonryGrid';
import SquaredGrid from './viewer/SquaredGrid';
import { useScrollToSelectedItem } from './viewer/useScrollToSelectedItem';
import { useGridPagination } from './viewer/useGridPagination';
import type { UUID } from '../../types/api';

const S = {
  Toolbar: styled.div`
    position: sticky;
    bottom: 0;
  `,
  Sentinel: styled.div`
    height: 1px;
    pointer-events: none;
  `,
};

interface GridContainerProps {
  mode: GridMode;
  directoryId: UUID;
}

const GridContainer = ({ mode, directoryId }: GridContainerProps) => {
  const { media, restoreSelection } = useContext(GalleryCtx);
  const layoutRef = useRef<HTMLDivElement>(null);
  const selectedItemRef = useScrollToSelectedItem(restoreSelection, mode, layoutRef, directoryId);
  const sentinelRef = useGridPagination(media, mode, layoutRef, directoryId);

  return <>
    <div ref={layoutRef}>
      {mode === 'squared'
        ? <SquaredGrid selectedItemRef={selectedItemRef} />
        : <MasonryGrid selectedItemRef={selectedItemRef} />}
    </div>
    {media.canFetchMore && <S.Sentinel ref={sentinelRef} aria-hidden="true" />}
    <S.Toolbar>
      <Toolbar />
    </S.Toolbar>
  </>;
};

export default GridContainer;
