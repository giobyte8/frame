import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { GridHarness } from './GridHarness';

vi.mock('../../../src/hooks/useDirectory', () => ({
  useDirWithLineage: () => ({ dirWithLineage: null, isLoading: false, error: null }),
}));

function renderSquared(fetchMore = vi.fn().mockResolvedValue(undefined), canFetchMore = false) {
  return render(<GridHarness mode="squared" fetchMore={fetchMore} canFetchMore={canFetchMore} />);
}

describe('squared grid', () => {
  it('returns from the slider to the current item without an initial scroll', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
    renderSquared();

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'home' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Open first.jpg' }));
    await user.keyboard('{ArrowRight}{Escape}');

    const activeItem = await screen.findByRole('button', { name: 'Open second.jpg' });
    await waitFor(() => expect(scrollIntoView.mock.contexts).toContain(activeItem));
    expect(document.activeElement).toBe(activeItem);
  });

  it.each(['{Enter}', ' '])('opens media with %s', async (key) => {
    const user = userEvent.setup();
    renderSquared();
    screen.getByRole('button', { name: 'Open second.jpg' }).focus();
    await user.keyboard(key);
    expect(screen.getByRole('button', { name: /Slideshow/ })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'second.jpg' })).toBeTruthy();
  });

  it('loads the next page when the end of the grid is visible', () => {
    const fetchMore = vi.fn().mockResolvedValue(undefined);
    let onIntersection: IntersectionObserverCallback | undefined;
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function (callback) {
      onIntersection = callback;
      return observer;
    });
    const { unmount } = renderSquared(fetchMore, true);

    expect(observer.observe).toHaveBeenCalled();
    act(() => onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer));
    expect(fetchMore).toHaveBeenCalledTimes(1);
    unmount();
    expect(observer.disconnect).toHaveBeenCalled();
  });

  it('resumes pagination after a background refresh finishes', () => {
    const fetchMore = vi.fn().mockResolvedValue(undefined);
    let onIntersection: IntersectionObserverCallback | undefined;
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function (callback) {
      onIntersection = callback;
      return observer;
    });
    const view = (isFetching: boolean) => <GridHarness mode="squared" fetchMore={fetchMore}
      canFetchMore isFetching={isFetching} />;
    const { rerender } = render(view(true));

    expect(observer.observe).not.toHaveBeenCalled();
    rerender(view(false));
    expect(observer.observe).toHaveBeenCalled();
    act(() => onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer));
    expect(fetchMore).toHaveBeenCalledTimes(1);
  });
});
