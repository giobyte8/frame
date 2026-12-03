import { StrictMode } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GridHarness } from './GridHarness';
import { mediaItems } from '../../fixtures/media';

const pagination = vi.hoisted(() => ({
  canFetchMore: false, isLoadingMore: false, fetchMore: vi.fn(),
}));

vi.mock('../../../src/hooks/useDirectory', () => ({
  useDirWithLineage: () => ({ dirWithLineage: null, isLoading: false, error: null }),
}));

beforeEach(() => {
  pagination.fetchMore.mockResolvedValue(undefined);
});

afterEach(() => {
  pagination.canFetchMore = false;
  pagination.isLoadingMore = false;
  pagination.fetchMore.mockReset();
});

const masonry = () => <GridHarness mode="masonry" {...pagination} />;

describe('masonry grid', () => {
  it('shows the navigation toolbar in masonry view', async () => {
    render(
      <StrictMode>{masonry()}</StrictMode>,
    );

    await screen.findByRole('button', { name: 'Open first.jpg' });
    expect(screen.getByRole('button', { name: 'home' })).toBeTruthy();
  });

  it('opens the selected masonry item in the slider', async () => {
    const user = userEvent.setup();
    render(masonry());

    await user.click(await screen.findByRole('button', { name: 'Open second.jpg' }));

    expect(screen.getByRole('button', { name: /Slideshow/ })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'second.jpg' })).toBeTruthy();
  });

  it('returns to the current slider item without scrolling on initial load', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
    render(masonry());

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

  it.each(['{Enter}', ' '])('opens masonry media with %s', async (key) => {
    const user = userEvent.setup();
    render(masonry());

    const item = await screen.findByRole('button', { name: 'Open second.jpg' });
    item.focus();
    await user.keyboard(key);
    expect(screen.getByRole('button', { name: /Slideshow/ })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'second.jpg' })).toBeTruthy();
  });

  it('loads the next masonry page when the end of the layout is visible', async () => {
    pagination.canFetchMore = true;
    pagination.fetchMore.mockClear();
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 500, 300));
    let onIntersection: IntersectionObserverCallback | undefined;
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function (callback) {
      onIntersection = callback;
      return observer;
    });

    const { unmount } = render(masonry());

    await waitFor(() => expect(observer.observe).toHaveBeenCalled());
    act(() => {
      onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer);
      onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer);
    });
    expect(pagination.fetchMore).toHaveBeenCalledTimes(1);
    unmount();
    expect(observer.disconnect).toHaveBeenCalled();
  });

  it('waits for masonry to have a height before observing the end', async () => {
    pagination.canFetchMore = true;
    let height = 0;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(() => new DOMRect(0, 0, 500, height));
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    const resizeCallbacks: ResizeObserverCallback[] = [];
    const resizeObserver = { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() } as unknown as ResizeObserver;
    vi.spyOn(window, 'ResizeObserver').mockImplementation(function (callback) {
      resizeCallbacks.push(callback);
      return resizeObserver;
    });
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function () { return observer; });
    render(masonry());

    await screen.findByRole('button', { name: 'Open first.jpg' });
    expect(observer.observe).not.toHaveBeenCalled();
    height = 300;
    act(() => resizeCallbacks.forEach(callback => callback([], resizeObserver)));
    await waitFor(() => expect(observer.observe).toHaveBeenCalled());
  });

  it('does not fetch more while nearby masonry thumbnails are still loading', async () => {
    pagination.canFetchMore = true;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 500, 300));
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(false);
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function () { return observer; });
    render(masonry());

    const image = await screen.findByRole('img', { name: 'first.jpg' });
    await act(async () => {
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    });
    expect(observer.observe).not.toHaveBeenCalled();
    complete.mockReturnValue(true);
    fireEvent.load(image);
    await waitFor(() => expect(observer.observe).toHaveBeenCalled());
  });

  it('can load another page after an earlier page finishes', async () => {
    pagination.canFetchMore = true;
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 500, 300));
    let onIntersection: IntersectionObserverCallback | undefined;
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function (callback) {
      onIntersection = callback;
      return observer;
    });
    const { rerender } = render(masonry());

    await waitFor(() => expect(observer.observe).toHaveBeenCalled());
    act(() => onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer));
    expect(pagination.fetchMore).toHaveBeenCalledTimes(1);
    pagination.isLoadingMore = true;
    rerender(masonry());
    pagination.isLoadingMore = false;
    rerender(masonry());

    await waitFor(() => expect(observer.observe).toHaveBeenCalledTimes(2));
    act(() => onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer));
    expect(pagination.fetchMore).toHaveBeenCalledTimes(2);
  });

  it('allows another request when a fast fetch completes between renders', async () => {
    pagination.canFetchMore = true;
    pagination.fetchMore.mockResolvedValue(undefined);
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 500, 300));
    let onIntersection: IntersectionObserverCallback | undefined;
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function (callback) {
      onIntersection = callback;
      return observer;
    });
    render(masonry());

    await waitFor(() => expect(observer.observe).toHaveBeenCalled());
    await act(async () => {
      onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer);
      await Promise.resolve();
    });
    act(() => onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer));
    expect(pagination.fetchMore).toHaveBeenCalledTimes(2);
  });

  it('waits for new thumbnails to settle before looking for another page', async () => {
    pagination.canFetchMore = true;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 500, 300));
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function () { return observer; });
    const { rerender } = render(masonry());
    await waitFor(() => expect(observer.observe).toHaveBeenCalledTimes(1));

    complete.mockReturnValue(false);
    const moreItems = [...mediaItems, { ...mediaItems[0], path: 'third.jpg' }];
    rerender(<GridHarness mode="masonry" {...pagination} items={moreItems} />);
    const image = await screen.findByRole('img', { name: 'third.jpg' });
    await act(async () => {
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    });
    expect(observer.observe).toHaveBeenCalledTimes(1);
    complete.mockReturnValue(true);
    fireEvent.load(image);
    await waitFor(() => expect(observer.observe).toHaveBeenCalledTimes(2));
  });

  it('waits if thumbnails become nearby and are still loading at the end', async () => {
    pagination.canFetchMore = true;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 500, 300));
    const complete = vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
    let onIntersection: IntersectionObserverCallback | undefined;
    const observer = {
      observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn(),
    } as unknown as IntersectionObserver;
    vi.spyOn(window, 'IntersectionObserver').mockImplementation(function (callback) {
      onIntersection = callback;
      return observer;
    });
    render(masonry());
    await waitFor(() => expect(observer.observe).toHaveBeenCalledTimes(1));

    complete.mockReturnValue(false);
    act(() => onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer));
    expect(pagination.fetchMore).not.toHaveBeenCalled();
    complete.mockReturnValue(true);
    fireEvent.load(screen.getByRole('img', { name: 'first.jpg' }));
    await waitFor(() => expect(observer.observe).toHaveBeenCalledTimes(2));
    act(() => onIntersection?.([{ isIntersecting: true } as IntersectionObserverEntry], observer));
    expect(pagination.fetchMore).toHaveBeenCalledTimes(1);
  });

  it('recenters after masonry reflows until the user scrolls', async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
    const callbacks: ResizeObserverCallback[] = [];
    const observer = { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() } as unknown as ResizeObserver;
    vi.spyOn(window, 'ResizeObserver').mockImplementation(function (callback) {
      callbacks.push(callback);
      return observer;
    });
    render(masonry());

    await user.click(await screen.findByRole('button', { name: 'Open first.jpg' }));
    await user.keyboard('{Escape}');
    await screen.findByRole('button', { name: 'Open first.jpg' });
    await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());

    const initialCalls = scrollIntoView.mock.calls.length;
    act(() => callbacks.forEach(callback => callback([], observer)));
    await waitFor(() => expect(scrollIntoView.mock.calls.length).toBeGreaterThan(initialCalls));

    const callsBeforeTransition = scrollIntoView.mock.calls.length;
    const item = screen.getByRole('button', { name: 'Open first.jpg' });
    fireEvent.transitionEnd(item.parentElement!, { propertyName: 'top' });
    await waitFor(() => expect(scrollIntoView.mock.calls.length).toBeGreaterThan(callsBeforeTransition));

    fireEvent.pointerDown(window);
    fireEvent.touchStart(window);
    fireEvent.touchMove(window);
    const callsBeforeInteraction = scrollIntoView.mock.calls.length;
    act(() => callbacks.forEach(callback => callback([], observer)));
    await waitFor(() => expect(scrollIntoView.mock.calls.length).toBeGreaterThan(callsBeforeInteraction));

    const initialScrollY = window.scrollY;
    try {
      Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: initialScrollY + 100 });
      fireEvent.scroll(window);
      const callsAfterScroll = scrollIntoView.mock.calls.length;
      act(() => callbacks.forEach(callback => callback([], observer)));
      expect(scrollIntoView).toHaveBeenCalledTimes(callsAfterScroll);
    } finally {
      Object.defineProperty(window, 'scrollY', { configurable: true, writable: true, value: initialScrollY });
    }
  });
});
