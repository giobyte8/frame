import { StrictMode } from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { GridHarness } from './GridHarness';

vi.mock('../../../src/hooks/useDirectory', () => ({
  useDirWithLineage: () => ({ dirWithLineage: null, isLoading: false, error: null }),
}));

describe('masonry grid', () => {
  it('shows the toolbar and opens the selected item', async () => {
    const user = userEvent.setup();
    render(<StrictMode><GridHarness mode="masonry" /></StrictMode>);

    const item = await screen.findByRole('button', { name: 'Open second.jpg' });
    expect(screen.getByRole('button', { name: 'home' })).toBeTruthy();
    await user.click(item);
    expect(screen.getByRole('button', { name: /Slideshow/ })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'second.jpg' })).toBeTruthy();
  });

  it('returns to the current slider item without scrolling on initial load', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
    render(<GridHarness mode="masonry" />);

    await user.click(await screen.findByRole('button', { name: 'Open first.jpg' }));
    expect(scrollIntoView).not.toHaveBeenCalled();
    await user.keyboard('{ArrowRight}{Escape}');

    const activeItem = await screen.findByRole('button', { name: 'Open second.jpg' });
    await waitFor(() => expect(scrollIntoView.mock.contexts).toContain(activeItem));
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: 'auto', block: 'center', inline: 'nearest',
    });
    expect(document.activeElement).toBe(activeItem);
  });

  it.each(['{Enter}', ' '])('opens media with %s', async (key) => {
    const user = userEvent.setup();
    render(<GridHarness mode="masonry" />);

    const item = await screen.findByRole('button', { name: 'Open second.jpg' });
    item.focus();
    await user.keyboard(key);
    expect(screen.getByRole('button', { name: /Slideshow/ })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'second.jpg' })).toBeTruthy();
  });

  it('loads the next page without waiting for thumbnails to finish', () => {
    const fetchMore = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
    let onIntersection: IntersectionObserverCallback | undefined;
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function (callback) {
      onIntersection = callback;
      return observer;
    });
    const { unmount } = render(<GridHarness mode="masonry" canFetchMore fetchMore={fetchMore} />);

    expect(observer.observe).toHaveBeenCalled();
    act(() => onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer));
    expect(fetchMore).toHaveBeenCalledTimes(1);
    unmount();
    expect(observer.disconnect).toHaveBeenCalled();
  });
});
