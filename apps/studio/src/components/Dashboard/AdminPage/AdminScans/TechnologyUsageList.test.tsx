// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { TechnologyUsageList } from './TechnologyUsageList';

vi.mock('react-intlayer', () => ({
  useLocale: () => ({ locale: 'en' }),
  useIntlayer: () => ({
    websites: { value: 'Websites' },
    showAllTechnologies: ({ count }: { count: number }) => ({
      value: `Show all (${count})`,
    }),
    showLessTechnologies: { value: 'Show less' },
  }),
}));
vi.mock('react-intlayer/format', () => ({ useNumber: () => String }));

const renderList = (technologyCount: number, selectedId?: string) => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  flushSync(() =>
    root.render(
      <TechnologyUsageList
        technologies={Array.from({ length: technologyCount }, (_, index) => ({
          id: `technology-${index}`,
          name: `Technology ${index}`,
          category: 'framework' as const,
          hostCount: technologyCount - index,
          lastSeenAt: '2026-12-01T00:00:00.000Z',
        }))}
        isPending={false}
        selectedId={selectedId}
        onSelect={() => {}}
      />
    )
  );
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });

  return container;
};

const getToggle = (container: HTMLElement) =>
  container.querySelector<HTMLButtonElement>('button[aria-controls]');

it('lists five technologies without a toggle', () => {
  const container = renderList(5);

  expect(container.querySelectorAll('li')).toHaveLength(5);
  expect(getToggle(container)).toBeNull();
});

it('shows the others with the toggle', () => {
  const container = renderList(8);

  expect(container.querySelectorAll('li')).toHaveLength(5);
  flushSync(() => getToggle(container)?.click());
  expect(container.querySelectorAll('li')).toHaveLength(8);
  expect(getToggle(container)?.textContent).toContain('Show less');
});

it('keeps the selected technology visible', () => {
  expect(renderList(8, 'technology-7').querySelectorAll('li')).toHaveLength(6);
});
