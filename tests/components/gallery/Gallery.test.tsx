import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import Gallery from '../../../src/components/gallery/Gallery';
import { theme } from '../../../src/theme';
import { mediaItems } from '../../fixtures/media';
import type { UUID } from '../../../src/types/api';

vi.mock('../../../src/hooks/useGalleryMedia', () => ({
  useGalleryMedia: (directoryId: UUID) => ({
    items: directoryId.endsWith('003') ? [] : directoryId.endsWith('002')
      ? mediaItems.map(item => ({ ...item, path: `other-${item.path}` }))
      : mediaItems,
    isLoading: false, isLoadingMore: false, isFetching: false, error: null,
    canFetchMore: false, fetchMore: vi.fn().mockResolvedValue(undefined),
  }),
}));
vi.mock('../../../src/hooks/useDirectories', () => ({
  useDirectories: () => ({ page: { content: [] }, isLoading: false, error: null }),
}));
vi.mock('../../../src/hooks/useDirectory', () => ({
  useDirWithLineage: () => ({ dirWithLineage: null, isLoading: false, error: null }),
}));

it('opens media and returns from Slider to the originating grid', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  const directoryId: UUID = '00000000-0000-0000-0000-000000000001';
  render(<MemoryRouter><ThemeProvider theme={theme}>
    <Gallery directoryId={directoryId} />
  </ThemeProvider></MemoryRouter>);

  await user.click(await screen.findByRole('button', { name: 'Open second.jpg' }));
  expect(screen.getByRole('img', { name: 'second.jpg' })).toBeTruthy();
  await user.keyboard('{Escape}');
  const item = await screen.findByRole('button', { name: 'Open second.jpg' });
  await waitFor(() => expect(scrollIntoView.mock.contexts).toContain(item));
});

it('does not restore the previous selection when opening another directory', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  const gallery = (id: UUID) => <MemoryRouter><ThemeProvider theme={theme}>
    <Gallery directoryId={id} />
  </ThemeProvider></MemoryRouter>;
  const { rerender } = render(gallery('00000000-0000-0000-0000-000000000001'));

  await user.click(await screen.findByRole('button', { name: 'Open second.jpg' }));
  await user.keyboard('{Escape}');
  await screen.findByRole('button', { name: 'Open second.jpg' });
  await waitFor(() => expect(scrollIntoView).toHaveBeenCalled());
  const calls = scrollIntoView.mock.calls.length;

  rerender(gallery('00000000-0000-0000-0000-000000000002'));
  await screen.findByRole('button', { name: 'Open other-second.jpg' });
  expect(scrollIntoView).toHaveBeenCalledTimes(calls);
});

it('switches grid layouts and returns to the chosen layout from the slider', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  scrollIntoView.mockClear();
  render(<MemoryRouter><ThemeProvider theme={theme}>
    <Gallery directoryId="00000000-0000-0000-0000-000000000001" />
  </ThemeProvider></MemoryRouter>);

  expect((screen.getByRole('radio', { name: 'Masonry' }) as HTMLInputElement).checked).toBe(true);
  await user.click(screen.getByRole('radio', { name: 'Squared' }));
  expect((screen.getByRole('radio', { name: 'Squared' }) as HTMLInputElement).checked).toBe(true);
  expect(scrollIntoView).not.toHaveBeenCalled();

  await user.click(await screen.findByRole('button', { name: 'Open second.jpg' }));
  expect(screen.queryByRole('radio', { name: 'Squared' })).toBeNull();
  await user.keyboard('{Escape}');
  expect((screen.getByRole('radio', { name: 'Squared' }) as HTMLInputElement).checked).toBe(true);
});

it('scrolls to the last slider item on layout switches without moving focus', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  scrollIntoView.mockClear();
  render(<MemoryRouter><ThemeProvider theme={theme}>
    <Gallery directoryId="00000000-0000-0000-0000-000000000001" />
  </ThemeProvider></MemoryRouter>);

  await user.click(await screen.findByRole('button', { name: 'Open first.jpg' }));
  await user.keyboard('{ArrowRight}{Escape}');
  await screen.findByRole('button', { name: 'Open second.jpg' });
  scrollIntoView.mockClear();

  await user.click(screen.getByRole('radio', { name: 'Squared' }));
  const squared = screen.getByRole('radio', { name: 'Squared' });
  expect(scrollIntoView.mock.contexts).toContain(screen.getByRole('button', { name: 'Open second.jpg' }));
  expect(document.activeElement).toBe(squared);

  scrollIntoView.mockClear();
  await user.click(screen.getByRole('radio', { name: 'Masonry' }));
  const masonry = screen.getByRole('radio', { name: 'Masonry' });
  await waitFor(() => expect(scrollIntoView.mock.contexts).toContain(screen.getByRole('button', { name: 'Open second.jpg' })));
  expect(document.activeElement).toBe(masonry);
});

it('keeps the layout across directories but forgets the previous selection', async () => {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
  scrollIntoView.mockClear();
  const first: UUID = '00000000-0000-0000-0000-000000000001';
  const second: UUID = '00000000-0000-0000-0000-000000000002';
  const empty: UUID = '00000000-0000-0000-0000-000000000003';
  const gallery = (id: UUID) => <MemoryRouter><ThemeProvider theme={theme}>
    <Gallery directoryId={id} />
  </ThemeProvider></MemoryRouter>;
  const { rerender, unmount } = render(gallery(first));

  await user.click(screen.getByRole('radio', { name: 'Squared' }));
  await user.click(screen.getByRole('button', { name: 'Open second.jpg' }));
  await user.keyboard('{Escape}');
  rerender(gallery(second));
  expect((screen.getByRole('radio', { name: 'Squared' }) as HTMLInputElement).checked).toBe(true);
  rerender(gallery(first));
  scrollIntoView.mockClear();
  await user.click(screen.getByRole('radio', { name: 'Masonry' }));
  expect(scrollIntoView).not.toHaveBeenCalled();

  rerender(gallery(empty));
  expect((screen.getByRole('radio', { name: 'Masonry' }) as HTMLInputElement).checked).toBe(true);
  await user.click(screen.getByRole('radio', { name: 'Squared' }));
  unmount();
  render(gallery(first));
  expect((screen.getByRole('radio', { name: 'Masonry' }) as HTMLInputElement).checked).toBe(true);
});
