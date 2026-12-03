import React, { useCallback, useState } from 'react';

import GridContainer from './GridContainer';
import Slider from './viewer/Slider';
import { GalleryCtx, type DisplayMode, type GalleryState, type GridMode } from '../../context/gallery/GalleryCtx';
import { useDirectories } from '../../hooks/useDirectories';
import { useGalleryMedia } from '../../hooks/useGalleryMedia';
import { DirectoriesGrid } from '../directories/DirectoriesGrid';

import type { UUID } from '../../types/api';


interface GalleryProps { directoryId: UUID }

const Gallery: React.FC<GalleryProps> = ({ directoryId }) => {
  const [selectedMediaIdx, setSelectedMediaIdx] = useState<number>(0);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('squared');
  const [prevDisplayMode, setPrevDisplayMode] = useState<GridMode>('squared');
  const [restoreSelection, setRestoreSelection] = useState(false);

  const openMedia = useCallback((idx: number) => {
    if (displayMode === 'slider') return;
    setSelectedMediaIdx(idx);
    setPrevDisplayMode(displayMode);
    setRestoreSelection(false);
    setDisplayMode('slider');
  }, [displayMode]);

  const closeSlider = useCallback(() => {
    setRestoreSelection(true);
    setDisplayMode(prevDisplayMode);
  }, [prevDisplayMode]);

  const media = useGalleryMedia(directoryId);

  // Init gallery state to be provided by the context
  const galleryState: GalleryState = {
    media,
    openMedia, closeSlider, restoreSelection,
    selectedMediaIdx, setSelectedMediaIdx,
  };

  const { page: directoriesPage } = useDirectories(directoryId);

  // if (isLoadingMedia || isLoadingDirectories) {
  //   return <Skeleton active paragraph={{ rows: 10 }} />;
  // }

  // const error = mediaError ?? directoriesError;
  // if (error) {
  //   return <Alert type="error" showIcon title="Error loading gallery" description={error.message} />;
  // }

  // if (!mediaItems.length && !directoriesPage.content.length) {
  //   return <Empty description="No media found for this directory" />;
  // }

  switch (displayMode) {
    case 'squared':
    case 'masonry':
      return <GalleryCtx value={ galleryState }>
        {directoriesPage.content.length > 0 && (
          <DirectoriesGrid directories={directoriesPage.content} />
        )}

        <GridContainer mode={displayMode} directoryId={directoryId} />
      </GalleryCtx>;

    case 'slider':
      return <GalleryCtx value={ galleryState }>
        <Slider />
      </GalleryCtx>;
  }
};

export default Gallery;
