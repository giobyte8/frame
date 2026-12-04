import styled from 'styled-components';

import Toolbar from './Toolbar';
import MasonryGrid from './viewer/MasonryGrid';
import SquaredGrid from './viewer/SquaredGrid';
import type { ComponentType } from 'react';
import type { GridMode } from '../../context/gallery/GalleryCtx';

const S = {
  Toolbar: styled.div`
    position: sticky;
    bottom: 0;
  `,
};

interface GridContainerProps {
  mode: GridMode;
}

const grids: Record<GridMode, ComponentType> = {
  squared: SquaredGrid,
  masonry: MasonryGrid,
};

const GridContainer = ({ mode }: GridContainerProps) => {
  const Grid = grids[mode];
  return <>
    <Grid />
    <S.Toolbar>
      <Toolbar />
    </S.Toolbar>
  </>;
};

export default GridContainer;
