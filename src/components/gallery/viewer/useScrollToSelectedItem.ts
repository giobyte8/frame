import { useEffect, useRef, useState, type RefObject } from 'react';

import type { GridMode } from '../../../context/gallery/GalleryCtx';
import type { UUID } from '../../../types/api';

/**
 * Restore the active item after Slider. Masonry may move it as images load, so
 * briefly correct its position until the user takes control of scrolling.
 *
 * @param enabled Whether this grid was entered from Slider.
 * @param mode Active grid layout.
 * @param layoutRef Element containing the grid.
 * @param directoryId Directory that owns the selection.
 * @returns Callback ref to attach to the active media item.
 */
export function useScrollToSelectedItem(
  enabled: boolean,
  mode: GridMode,
  layoutRef: RefObject<HTMLDivElement | null>,
  directoryId: UUID,
) {
  const [item, setItem] = useState<HTMLDivElement | null>(null);
  const userMoved = useRef(false);
  const stopCorrections = useRef<(() => void) | null>(null);
  const initialDirectoryId = useRef(directoryId);
  const lastProgrammaticScroll = useRef(window.scrollY);

  useEffect(() => {
    if (initialDirectoryId.current !== directoryId) {
      userMoved.current = true;
      stopCorrections.current?.();
    }
  }, [directoryId]);

  useEffect(() => {
    if (!enabled) return;

    // The user can scroll before Masonry has mounted the selected item.
    const stop = () => {
      userMoved.current = true;
      stopCorrections.current?.();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
        stop();
      }
    };
    const onScroll = () => {
      if (window.scrollY !== lastProgrammaticScroll.current) stop();
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', stop);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !item || userMoved.current) return;

    const center = () => {
      item.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' });
      // Ignore the scroll event caused by our own centering operation.
      lastProgrammaticScroll.current = window.scrollY;
    };
    center();
    item.focus({ preventScroll: true });

    const layout = layoutRef.current;
    if (mode !== 'masonry' || !layout) return;

    let active = true;
    let frame = 0;
    // Ant Design measures images in an animation frame before updating layout.
    const scheduleCorrection = () => {
      if (!active) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (active) center();
        });
      });
    };
    const observer = new ResizeObserver(scheduleCorrection);
    const stop = () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      layout.removeEventListener('load', scheduleCorrection, true);
      layout.removeEventListener('transitionend', scheduleCorrection, true);
    };

    stopCorrections.current = stop;
    observer.observe(layout);
    layout.addEventListener('load', scheduleCorrection, true);
    // Masonry animates item positions after the container has resized.
    layout.addEventListener('transitionend', scheduleCorrection, true);
    const timeout = window.setTimeout(stop, 10000);

    return () => {
      window.clearTimeout(timeout);
      stopCorrections.current = null;
      stop();
    };
  }, [enabled, item, layoutRef, mode]);

  return setItem;
}
