import React, { useCallback, useState } from 'react';
import styled from 'styled-components';

import GridContainer from './GridContainer';
import Slider from './viewer/Slider';
import { GalleryCtx, type DisplayMode, type GalleryState, type GridMode } from '../../context/gallery/GalleryCtx';
import { useDirectories } from '../../hooks/useDirectories';
import { useGalleryMedia } from '../../hooks/useGalleryMedia';
import { DirectoriesGrid } from '../directories/DirectoriesGrid';

import type { UUID } from '../../types/api';


interface GalleryProps { directoryId: UUID }

const S = {
  GridView: styled.div`
    width: 100%;
    min-height: 100vh;
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
  `,
};

const Gallery: React.FC<GalleryProps> = ({ directoryId }) => {
  const [selectedMediaIdx, setSelectedMediaIdx] = useState<number>(0);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('masonry');
  const [prevDisplayMode, setPrevDisplayMode] = useState<GridMode>('squared');
  const [restoration, setRestoration] = useState<'none' | 'scroll' | 'focus'>('none');
  const [hasSelection, setHasSelection] = useState(false);
  const [selectionDirectory, setSelectionDirectory] = useState(directoryId);

  if (selectionDirectory !== directoryId) {
    setSelectionDirectory(directoryId);
    setHasSelection(false);
    setRestoration('none');
    if (displayMode === 'slider') setDisplayMode(prevDisplayMode);
  }

  const openMedia = useCallback((idx: number) => {
    if (displayMode === 'slider') return;
    setSelectedMediaIdx(idx);
    setHasSelection(true);
    setPrevDisplayMode(displayMode);
    setRestoration('none');
    setDisplayMode('slider');
  }, [displayMode]);

  const closeSlider = useCallback(() => {
    setRestoration('focus');
    setDisplayMode(prevDisplayMode);
  }, [prevDisplayMode]);

  const media = useGalleryMedia(directoryId);

  // Init gallery state to be provided by the context
  const galleryState: GalleryState = {
    media,
    openMedia, closeSlider,
    restoreSelection: restoration !== 'none',
    focusRestoredSelection: restoration === 'focus',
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
        <S.GridView>
          {directoriesPage.content.length > 0 && (
            <DirectoriesGrid directories={directoriesPage.content} />
          )}

          <GridContainer mode={displayMode} onModeChange={(mode) => {
            setRestoration(hasSelection ? 'scroll' : 'none');
            setDisplayMode(mode);
          }} />
        </S.GridView>
      </GalleryCtx>;

    case 'slider':
      return <GalleryCtx value={ galleryState }>
        <Slider />
      </GalleryCtx>;
  }
};

export default Gallery;
