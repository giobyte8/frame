import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

import { useGalleryMedia } from '../../src/hooks/useGalleryMedia';
import { mediaItems } from '../fixtures/media';
import type { ReactNode } from 'react';
import type { MediaItem, Page, UUID } from '../../src/types/api';

const fetchMediaPage = vi.hoisted(() => vi.fn());
vi.mock('../../src/api/images', () => ({ fetchMediaPage }));

it('does not request the same page twice while it is loading', async () => {
  const first: Page<MediaItem> = {
    content: mediaItems, pageIdx: 0, pageSize: 2, totalPages: 2, totalElements: 4,
  };
  const second: Page<MediaItem> = { ...first, pageIdx: 1 };
  let resolvePage: (page: Page<MediaItem>) => void = () => {};
  const nextPage = new Promise<Page<MediaItem>>(resolve => { resolvePage = resolve; });
  fetchMediaPage.mockImplementation((_directory, _recursive, page) =>
    page === 0 ? Promise.resolve(first) : nextPage,
  );
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) =>
    <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const directoryId: UUID = '00000000-0000-0000-0000-000000000001';
  const { result } = renderHook(() => useGalleryMedia(directoryId), { wrapper });

  await waitFor(() => expect(result.current.canFetchMore).toBe(true));
  await act(async () => {
    const firstRequest = result.current.fetchMore({ cancelRefetch: false });
    const secondRequest = result.current.fetchMore({ cancelRefetch: false });
    expect(fetchMediaPage).toHaveBeenCalledTimes(2);
    resolvePage(second);
    await Promise.all([firstRequest, secondRequest]);
  });
  await waitFor(() => expect(result.current.items).toHaveLength(4));
});

it('allows Slider to fetch the next page during a background refresh', async () => {
  const first: Page<MediaItem> = {
    content: mediaItems, pageIdx: 0, pageSize: 2, totalPages: 2, totalElements: 4,
  };
  const second: Page<MediaItem> = { ...first, pageIdx: 1 };
  let resolveRefresh: (page: Page<MediaItem>) => void = () => {};
  const refresh = new Promise<Page<MediaItem>>(resolve => { resolveRefresh = resolve; });
  let firstPageCalls = 0;
  fetchMediaPage.mockReset();
  fetchMediaPage.mockImplementation((_directory, _recursive, page) => {
    if (page === 1) return Promise.resolve(second);
    firstPageCalls += 1;
    return firstPageCalls === 1 ? Promise.resolve(first) : refresh;
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) =>
    <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const directoryId: UUID = '00000000-0000-0000-0000-000000000001';
  const { result } = renderHook(() => useGalleryMedia(directoryId), { wrapper });

  await waitFor(() => expect(result.current.canFetchMore).toBe(true));
  const refreshing = client.refetchQueries({ queryKey: ['galleryMediaInfinite', directoryId] });
  await waitFor(() => expect(result.current.isFetching).toBe(true));
  await act(async () => {
    const request = result.current.fetchMore();
    expect(fetchMediaPage).toHaveBeenCalledWith(directoryId, true, 1, 150);
    resolveRefresh(first);
    await Promise.all([request, refreshing]);
  });
  await waitFor(() => expect(result.current.items).toHaveLength(4));
});
