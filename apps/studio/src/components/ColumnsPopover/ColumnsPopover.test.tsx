// @vitest-environment jsdom
import { expect, it, onTestFinished, vi } from 'bun:test';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { type ColumnChoice, ColumnsPopover } from './ColumnsPopover';

vi.mock('react-intlayer', () => ({
  useIntlayer: () => ({ reorderColumn: { value: 'Reorder' } }),
}));

const COLUMNS: ColumnChoice<string>[] = [
  { id: 'name', label: 'Name', isVisible: true, isRequired: true },
  { id: 'size', label: 'Size', isVisible: false },
  { id: 'tags', label: 'Tags', isVisible: true },
  { id: 'actions', label: 'Actions', isVisible: true, isPinned: true },
];

const renderPopover = () => {
  const onReorder = vi.fn();
  const onVisibilityChange = vi.fn();
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() =>
    root.render(
      <ColumnsPopover
        identifier="columns"
        title="Columns"
        columns={COLUMNS}
        onReorder={onReorder}
        onVisibilityChange={onVisibilityChange}
      />
    )
  );

  const getCheckbox = (columnId: string) =>
    container.querySelector<HTMLInputElement>(
      `input[name="columns-${columnId}"]`
    );
  const pressKey = (columnId: string, key: string) =>
    getCheckbox(columnId)
      ?.closest('li')
      ?.querySelector('button')
      ?.dispatchEvent(
        new KeyboardEvent('keydown', { key, altKey: true, bubbles: true })
      );

  return { getCheckbox, pressKey, onReorder, onVisibilityChange };
};

it('moves a column with the keyboard, without the pinned ones', () => {
  const { pressKey, onReorder } = renderPopover();

  pressKey('tags', 'ArrowUp');
  expect(onReorder).toHaveBeenLastCalledWith(['name', 'tags', 'size']);

  pressKey('tags', 'ArrowDown');
  expect(onReorder).toHaveBeenCalledTimes(1);
});

it('has no handle for a pinned column', () => {
  const { getCheckbox } = renderPopover();

  expect(getCheckbox('actions')?.closest('li')?.querySelector('button')).toBe(
    null
  );
});

it('shows and hides the columns that are not required', () => {
  const { getCheckbox, onVisibilityChange } = renderPopover();

  flushSync(() => getCheckbox('size')?.click());
  expect(onVisibilityChange).toHaveBeenLastCalledWith('size', true);
  expect(getCheckbox('name')?.disabled).toBe(true);
});
