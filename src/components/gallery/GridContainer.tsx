import styled from 'styled-components';
import { Radio } from 'antd';

import Toolbar from './Toolbar';
import MasonryGrid from './viewer/MasonryGrid';
import SquaredGrid from './viewer/SquaredGrid';
import type { ComponentType } from 'react';
import type { GridMode } from '../../context/gallery/GalleryCtx';

const S = {
  Toolbar: styled.div`
    position: sticky;
    bottom: 0;
    z-index: 10;
    margin-top: auto;
  `,
};

interface GridContainerProps {
  mode: GridMode;
  onModeChange: (mode: GridMode) => void;
}

const grids: Record<GridMode, ComponentType> = {
  squared: SquaredGrid,
  masonry: MasonryGrid,
};

const GridContainer = ({ mode, onModeChange }: GridContainerProps) => {
  const Grid = grids[mode];
  return <>
    <Grid />
    <S.Toolbar>
      <Toolbar>
        <Radio.Group aria-label="Grid layout"
          value={mode}
          onChange={(event) => onModeChange(event.target.value)}
        >
          <Radio.Button value="squared" aria-label="Squared">
            <i className="bi bi-grid" aria-hidden="true"></i>
          </Radio.Button>

          <Radio.Button value="masonry" aria-label="Masonry">
            <i className="bi bi-columns" aria-hidden="true"></i>
          </Radio.Button>
        </Radio.Group>
      </Toolbar>
    </S.Toolbar>
  </>;
};

export default GridContainer;
