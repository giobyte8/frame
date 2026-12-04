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
    items: directoryId.endsWith('002')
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
  const user = userEvent.setup();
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
  const user = userEvent.setup();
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
