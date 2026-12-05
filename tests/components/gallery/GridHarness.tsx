import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';

import GridContainer from '../../../src/components/gallery/GridContainer';
import Slider from '../../../src/components/gallery/viewer/Slider';
import { GalleryCtx, type GridMode } from '../../../src/context/gallery/GalleryCtx';
import { theme } from '../../../src/theme';
import { mediaItems } from '../../fixtures/media';
import type { MediaItem } from '../../../src/types/api';

const noop = async () => {};

/** Exercise either grid with a fixed layout. */
export function GridHarness({ mode, items = mediaItems, fetchMore = noop, canFetchMore = false, isLoadingMore = false, isFetching = false }: {
  mode: GridMode;
  items?: MediaItem[];
  fetchMore?: () => Promise<unknown>;
  canFetchMore?: boolean;
  isLoadingMore?: boolean;
  isFetching?: boolean;
}) {
  const [selectedMediaIdx, setSelectedMediaIdx] = useState(0);
  const [sliderOpen, setSliderOpen] = useState(false);
  const [restoreSelection, setRestoreSelection] = useState(false);

  return <MemoryRouter><ThemeProvider theme={theme}>
    <GalleryCtx value={{
      media: { items, isLoading: false, isLoadingMore, isFetching: isFetching || isLoadingMore, error: null, canFetchMore, fetchMore },
      selectedMediaIdx, setSelectedMediaIdx, restoreSelection, focusRestoredSelection: true,
      openMedia: (index) => {
        setSelectedMediaIdx(index);
        setRestoreSelection(false);
        setSliderOpen(true);
      },
      closeSlider: () => {
        setRestoreSelection(true);
        setSliderOpen(false);
      },
    }}>
      {sliderOpen ? <Slider /> : <GridContainer mode={mode} onModeChange={() => {}} />}
    </GalleryCtx>
  </ThemeProvider></MemoryRouter>;
}
