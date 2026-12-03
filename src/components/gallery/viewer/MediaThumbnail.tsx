import { useContext, type RefCallback } from 'react';

import { GalleryCtx } from '../../../context/gallery/GalleryCtx';
import { isKeyboardSelect } from '../../../services/keyboardSvc';
import { thumbsFor, ThumbWidth } from '../../../services/thumbSvc';
import type { MediaItem } from '../../../types/api';

interface MediaThumbnailProps {
  item: MediaItem;
  index: number;
  selectedItemRef: RefCallback<HTMLDivElement>;
  className?: string;
}

/** Shared activation and accessibility; each grid supplies its own styling. */
const MediaThumbnail = ({ item, index, selectedItemRef, className }: MediaThumbnailProps) => {
  const { openMedia, selectedMediaIdx } = useContext(GalleryCtx);

  return <div
    className={className}
    role="button"
    tabIndex={0}
    aria-label={`Open ${item.path}`}
    ref={selectedMediaIdx === index ? selectedItemRef : undefined}
    onClick={() => openMedia(index)}
    onKeyDown={(event) => {
      if (isKeyboardSelect(event)) {
        event.preventDefault();
        openMedia(index);
      }
    }}
  >
    <img src={thumbsFor(item)[ThumbWidth.PX_512]} alt={item.path} loading="lazy" decoding="async" />
  </div>;
};

export default MediaThumbnail;
