import { createContext } from 'react';

import type { GalleryMedia } from '../../hooks/useGalleryMedia';

export type DisplayMode = 'squared' | 'masonry' | 'slider';

export interface GalleryState {
  media: GalleryMedia;

  displayMode: DisplayMode;
  setDisplayMode: (mode: DisplayMode) => void;

  prevDisplayMode: DisplayMode;
  setPrevDisplayMode: (mode: DisplayMode) => void;

  selectedMediaIdx: number;
  setSelectedMediaIdx: (idx: number) => void;
}

const defGalleryState: GalleryState = {
  media: {
    items: [],
    isLoading: true,
    isLoadingMore: false,
    error: null,
    canFetchMore: false,
    fetchMore: () => {},
  },

  displayMode: 'squared',
  setDisplayMode: () => {},

  prevDisplayMode: 'squared',
  setPrevDisplayMode: () => {},

  selectedMediaIdx: 0,
  setSelectedMediaIdx: () => {},
};

export const GalleryCtx = createContext<GalleryState>(defGalleryState);
