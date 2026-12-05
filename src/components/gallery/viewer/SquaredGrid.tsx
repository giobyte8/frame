import React, { useCallback, useContext, useRef } from 'react';
import styled from 'styled-components';

import { GalleryCtx } from "../../../context/gallery/GalleryCtx";
import MediaThumbnail from './MediaThumbnail';
import PaginationSentinel from './PaginationSentinel';

const S = {
  Grid: styled.div`
    display: grid;
    gap: ${({ theme }) => theme.spacing.md};
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    padding: ${({ theme }) => theme.spacing.md};
  `,

  GridItem: styled(MediaThumbnail)`
    background: ${({ theme }) => theme.colors.surface};
    height: 300px;
    overflow: hidden;
    cursor: pointer;

    &:focus-visible {
      border-radius: 2px;
      outline: 2px solid ${({ theme }) => theme.colors.textMuted};
      outline-offset: 2px;
    }

    img {
      border-radius: 2px;
      object-fit: contain;
      width: 100%;
      height: 100%;
    }
  `,
};

const SquaredGrid: React.FC = () => {
  const { media, restoreSelection, focusRestoredSelection } = useContext(GalleryCtx);
  const shouldRestore = useRef(restoreSelection);
  const selectedItemRef = useCallback((item: HTMLDivElement | null) => {
    if (!item || !shouldRestore.current) return;
    shouldRestore.current = false;
    item.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' });
    if (focusRestoredSelection) item.focus({ preventScroll: true });
  }, [focusRestoredSelection]);

  return <>
    <S.Grid>
      {media.items.map((item, index) => (
        <S.GridItem key={item.path} item={item} index={index} selectedItemRef={selectedItemRef} />
      ))}
    </S.Grid>
    <PaginationSentinel />
  </>;
};

export default SquaredGrid;
