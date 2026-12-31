// @vitest-environment jsdom
import { describe, expect, it, onTestFinished, vi } from 'bun:test';
import { fireEvent, within } from '@testing-library/dom';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { ListToolbar } from './ListToolbar';

const renderToolbar = (toolbar: ReactNode) => {
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  onTestFinished(() => {
    root.unmount();
    container.remove();
  });
  flushSync(() => root.render(toolbar));

  return within(container);
};

describe('ListToolbar', () => {
  it('names the search field after its placeholder', () => {
    const onChange = vi.fn();
    const toolbar = renderToolbar(
      <ListToolbar search={{ placeholder: 'Search a term', onChange }} />
    );
    const field = toolbar.getByRole('searchbox', { name: 'Search a term' });

    fireEvent.input(field, { target: { value: 'home' } });

    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('shows the tools and the actions without a search field', () => {
    const toolbar = renderToolbar(
      <ListToolbar
        tools={<button type="button">Filters</button>}
        actions={<button type="button">Create</button>}
      />
    );

    expect(toolbar.queryByRole('searchbox')).toBeNull();
    expect(
      toolbar.getAllByRole('button').map((button) => button.textContent)
    ).toEqual(['Filters', 'Create']);
  });
});
