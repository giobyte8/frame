import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';

import { GridHarness } from './GridHarness';
import Gallery from '../../../src/components/gallery/Gallery';
import { mediaItems } from '../../fixtures/media';
import { theme } from '../../../src/theme';
import type { ReactNode } from 'react';
import type { MediaItem } from '../../../src/types/api';

const delayed = vi.hoisted(() => ({ showItems: true, onLayoutChange: () => {} }));

// Model Masonry inserting its items after the surrounding grid mounts.
vi.mock('antd', async (importOriginal) => {
  const actual = await importOriginal<typeof import('antd')>();
  return {
    ...actual,
    Masonry: ({ items, itemRender, onLayoutChange }: {
      items: { key: string; data: MediaItem }[];
      itemRender: (item: { key: string; data: MediaItem; index: number }) => ReactNode;
      onLayoutChange: () => void;
    }) => {
      delayed.onLayoutChange = onLayoutChange;
      return delayed.showItems
        ? <div>{items.map((item, index) => <div key={item.key}>{itemRender({ ...item, index })}</div>)}</div>
        : <div />;
    },
  };
});

vi.mock('../../../src/hooks/useDirectory', () => ({
  useDirWithLineage: () => ({ dirWithLineage: null, isLoading: false, error: null }),
}));

vi.mock('../../../src/hooks/useGalleryMedia', () => ({
  useGalleryMedia: () => ({
    items: mediaItems, isLoading: false, isLoadingMore: false, isFetching: false,
    error: null, canFetchMore: false, fetchMore: vi.fn(),
  }),
}));
vi.mock('../../../src/hooks/useDirectories', () => ({
  useDirectories: () => ({ page: { content: [] }, isLoading: false, error: null }),
}));

it('recenters once when the masonry layout changes', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  scrollIntoView.mockClear();
  render(<GridHarness mode="masonry" />);

  await user.click(screen.getByRole('button', { name: 'Open second.jpg' }));
  await user.keyboard('{Escape}');
  act(() => delayed.onLayoutChange());
  act(() => delayed.onLayoutChange());
  expect(scrollIntoView).toHaveBeenCalledTimes(2);
  act(() => delayed.onLayoutChange());
  expect(scrollIntoView).toHaveBeenCalledTimes(2);
});

it('does not recenter after the user scrolls', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  scrollIntoView.mockClear();
  render(<GridHarness mode="masonry" />);

  await user.click(screen.getByRole('button', { name: 'Open second.jpg' }));
  await user.keyboard('{Escape}');
  act(() => delayed.onLayoutChange());
  expect(scrollIntoView).toHaveBeenCalledTimes(1);
  fireEvent.wheel(window);
  act(() => delayed.onLayoutChange());
  expect(scrollIntoView).toHaveBeenCalledTimes(1);
});

it('does not restore a delayed item after the user starts scrolling', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  scrollIntoView.mockClear();
  const gallery = () => <GridHarness mode="masonry" />;
  const { rerender } = render(gallery());

  await user.click(screen.getByRole('button', { name: 'Open second.jpg' }));
  delayed.showItems = false;
  await user.keyboard('{Escape}');
  fireEvent.wheel(window);
  delayed.showItems = true;
  rerender(gallery());

  expect(screen.getByRole('button', { name: 'Open second.jpg' })).toBeTruthy();
  expect(scrollIntoView).not.toHaveBeenCalled();
});

it('restores the selected item when switching to masonry after the browser clamps scroll', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  const scrollY = vi.spyOn(window, 'scrollY', 'get').mockReturnValue(500);
  const gallery = () => <MemoryRouter><ThemeProvider theme={theme}>
    <Gallery directoryId="00000000-0000-0000-0000-000000000001" />
  </ThemeProvider></MemoryRouter>;
  const { rerender } = render(gallery());

  await user.click(screen.getByRole('radio', { name: 'Squared' }));
  await user.click(screen.getByRole('button', { name: 'Open second.jpg' }));
  await user.keyboard('{Escape}');
  scrollIntoView.mockClear();
  delayed.showItems = false;
  await user.click(screen.getByRole('radio', { name: 'Masonry' }));
  // The browser clamps the old scroll offset while Masonry has no layout height.
  scrollY.mockReturnValue(0);
  fireEvent.scroll(window);
  delayed.showItems = true;
  rerender(gallery());
  act(() => delayed.onLayoutChange());

  expect(scrollIntoView.mock.contexts).toContain(screen.getByRole('button', { name: 'Open second.jpg' }));
  expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Masonry' }));
});
