import { afterEach, describe, expect, it, vi } from 'bun:test';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { PropsWithChildren } from 'react';
import { IDE } from './IDE';

// Reads its labels from the dictionaries, which the tests do not build
vi.mock('../ExpandCollapse', () => ({
  ExpandCollapse: ({ children }: PropsWithChildren) => children,
}));

const PAGES = [
  { path: 'closed.json', content: 'closed code' },
  { path: 'server/Page.json', content: 'server code', isOpen: true },
  { path: 'other.json', content: 'other code' },
  { path: 'client/Page.json', content: 'client code', isOpen: true },
];

/** Tabs of the IDE, which come before the file tree in the page. */
const getTabs = (count: number): HTMLElement[] =>
  screen.getAllByRole('button').slice(0, count);

const isActive = (tab: HTMLElement | undefined): boolean =>
  tab?.classList.contains('font-medium') ?? false;

describe('IDE', () => {
  afterEach(cleanup);

  it('starts on the first open file', () => {
    render(<IDE pages={PAGES} />);

    expect(getTabs(2).map(isActive)).toEqual([true, false]);
    expect(screen.getByText('server code')).toBeDefined();
  });

  it('opens the file of the clicked tab when closed files precede it', () => {
    render(<IDE pages={PAGES} />);
    fireEvent.click(getTabs(2)[1] as HTMLElement);

    expect(getTabs(2).map(isActive)).toEqual([false, true]);
    expect(screen.getByText('client code')).toBeDefined();
  });

  it('highlights the tab of a file opened from the tree', () => {
    render(<IDE pages={PAGES} />);
    fireEvent.click(screen.getByRole('button', { name: /other\.json/ }));

    expect(getTabs(3).map(isActive)).toEqual([false, true, false]);
    expect(screen.getByText('other code')).toBeDefined();
  });

  it('opens the file declaring the clicked key', async () => {
    render(
      <IDE
        pages={[
          {
            path: 'Card.tsx',
            content: '```tsx\nuseTranslation("booking");\n```',
            isOpen: true,
            definitions: [{ key: 'booking', path: 'en.json' }],
          },
          { path: 'en.json', content: 'messages' },
        ]}
      />
    );

    // Highlighted by Shiki, which loads on demand
    const token = await screen.findByText('"booking"', undefined, {
      timeout: 4000,
    });
    fireEvent.pointerOver(token);
    fireEvent.click(screen.getByText('booking'));

    expect(getTabs(2).map(isActive)).toEqual([false, true]);
    expect(screen.getByText('messages')).toBeDefined();
  });
});
