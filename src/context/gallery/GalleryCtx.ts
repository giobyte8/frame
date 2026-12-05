import { createContext } from 'react';

import type { GalleryMedia } from '../../hooks/useGalleryMedia';

export type GridMode = 'squared' | 'masonry';
export type DisplayMode = GridMode | 'slider';

export interface GalleryState {
  media: GalleryMedia;

  openMedia: (idx: number) => void;
  closeSlider: () => void;
  restoreSelection: boolean;
  focusRestoredSelection: boolean;

  selectedMediaIdx: number;
  setSelectedMediaIdx: (idx: number) => void;
}

const defGalleryState: GalleryState = {
  media: {
    items: [],
    isLoading: true,
    isLoadingMore: false,
    isFetching: false,
    error: null,
    canFetchMore: false,
    fetchMore: async () => {},
  },

  openMedia: () => {},
  closeSlider: () => {},
  restoreSelection: false,
  focusRestoredSelection: true,

  selectedMediaIdx: 0,
  setSelectedMediaIdx: () => {},
};

export const GalleryCtx = createContext<GalleryState>(defGalleryState);
