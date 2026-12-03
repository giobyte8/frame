import React, { useContext } from 'react';
import styled from 'styled-components';

import { GalleryCtx } from "../../../context/gallery/GalleryCtx";
import MediaThumbnail from './MediaThumbnail';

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
      outline: 2px solid ${({ theme }) => theme.colors.textMuted};
      outline-offset: 2px;
    }

    img {
      object-fit: contain;
      width: 100%;
      height: 100%;
    }
  `,
};

interface SquaredGridProps {
  selectedItemRef: React.RefCallback<HTMLDivElement>;
}

const SquaredGrid: React.FC<SquaredGridProps> = ({ selectedItemRef }) => {
  const { media } = useContext(GalleryCtx);

  return <>
    <S.Grid>
      {media.items.map((item, index) => (
        <S.GridItem key={item.path} item={item} index={index} selectedItemRef={selectedItemRef} />
      ))}
    </S.Grid>

  </>;
};

export default SquaredGrid;
