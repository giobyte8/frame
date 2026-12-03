import { useContext, useMemo, type RefCallback } from 'react';
import { Masonry } from 'antd';
import styled from 'styled-components';

import { GalleryCtx } from '../../../context/gallery/GalleryCtx';
import MediaThumbnail from './MediaThumbnail';

const S = {
  Item: styled(MediaThumbnail)`
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid ${({ theme }) => theme.colors.textMuted};
      outline-offset: 2px;
    }

    img {
      display: block;
      width: 100%;
      height: auto;
    }
  `,
};

const columns = { xs: 2, sm: 3, lg: 4 };

interface MasonryGridProps {
  selectedItemRef: RefCallback<HTMLDivElement>;
}

const MasonryGrid = ({ selectedItemRef }: MasonryGridProps) => {
  const { media } = useContext(GalleryCtx);
  const items = useMemo(() => media.items.map(item => ({
    key: item.path,
    data: item,
  })), [media.items]);

  return <Masonry
    columns={columns}
    gutter={16}
    items={items}
    itemRender={({ data, index }) => (
      <S.Item item={data} index={index} selectedItemRef={selectedItemRef} />
    )}
  />;
};

export default MasonryGrid;
