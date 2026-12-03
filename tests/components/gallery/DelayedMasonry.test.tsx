import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';

import { GridHarness } from './GridHarness';
import type { ReactNode } from 'react';
import type { MediaItem } from '../../../src/types/api';

const delayed = vi.hoisted(() => ({ showItems: true }));

// Model Masonry inserting its items after the surrounding grid mounts.
vi.mock('antd', async (importOriginal) => {
  const actual = await importOriginal<typeof import('antd')>();
  return {
    ...actual,
    Masonry: ({ items, itemRender }: {
      items: { key: string; data: MediaItem }[];
      itemRender: (item: { key: string; data: MediaItem; index: number }) => ReactNode;
    }) => delayed.showItems
      ? <div>{items.map((item, index) => <div key={item.key}>{itemRender({ ...item, index })}</div>)}</div>
      : <div />,
  };
});

vi.mock('../../../src/hooks/useDirectory', () => ({
  useDirWithLineage: () => ({ dirWithLineage: null, isLoading: false, error: null }),
}));

it('does not restore a delayed item after the user starts scrolling', async () => {
  const user = userEvent.setup();
  const scrollIntoView = vi.spyOn(HTMLElement.prototype, 'scrollIntoView');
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
