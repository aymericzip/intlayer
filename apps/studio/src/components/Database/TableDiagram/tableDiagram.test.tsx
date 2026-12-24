// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import type { DatabaseTableAPI } from '@intlayer/backend-contract/database';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createElement, Fragment, type ReactNode } from 'react';
import { TableList } from '../TableList/TableList';
import { blogPostTable } from '../utils/blogPostTable.fixture';

/**
 * Content as `useIntlayer` returns it, for any key: renders as its key path,
 * and `.value` gives the same text as a string.
 */
const createContentProxy = (path: string[] = []): unknown => {
  const text = path.join('.');
  const element = createElement(Fragment, null, text);

  return new Proxy(element, {
    get: (target, key, receiver) => {
      if (key === 'value') return text;
      if (typeof key === 'symbol' || key in target) {
        return Reflect.get(target, key, receiver);
      }

      return createContentProxy([...path, key]);
    },
  });
};

vi.mock('@intlayer/core/localization', () => ({
  getHTMLTextDir: () => 'ltr',
  getLocaleName: (locale: string) => locale,
  // Read by react-intlayer's navigation module at load time
  createLocalize: () => () => undefined,
}));

vi.mock('react-intlayer', () => ({
  useIntlayer: () => createContentProxy(),
  useLocale: () => ({ locale: 'en' }),
}));

/**
 * Project of the session, new for each test: `usePersistedStore` keeps the
 * values written in memory, which `localStorage.clear()` does not reset.
 */
let projectId = 'project-0';

vi.mock('../useDatabaseSession', () => ({
  useDatabaseSession: () => ({
    session: { project: { id: projectId } },
    environment: null,
    isProduction: true,
    can: () => true,
    getActionLock: () => null,
  }),
}));

vi.mock('@intlayer/design-system/modal', () => ({
  Modal: ({ isOpen, children }: { isOpen: boolean; children: ReactNode }) =>
    isOpen ? <dialog open>{children}</dialog> : null,
  ModalActions: ({ children }: { children: ReactNode }) => children,
}));

vi.mock('@intlayer/design-system/api', () => ({
  useGetTags: () => ({ data: { data: [] } }),
  useTruncateDatabaseTable: () => ({ isPending: false, mutateAsync: vi.fn() }),
  useDeleteDatabaseTable: () => ({ isPending: false, mutateAsync: vi.fn() }),
}));

const navigateMock = vi.fn();

vi.mock('#hooks/useLocalizedNavigate', () => ({
  useLocalizedNavigate: () => navigateMock,
}));

/** Key of the saved positions in the current test. */
const getPositionsKey = () =>
  `intlayer:database-diagram:positions:${projectId}:production`;

const authorTable: DatabaseTableAPI = {
  ...blogPostTable,
  name: 'author',
  description: undefined,
  jsonSchema: {
    type: 'object',
    properties: { name: { type: 'string' } },
    required: ['name'],
  },
};

/** Node of a table. */
const getNode = (table: string): HTMLElement =>
  document.querySelector(`[data-table="${table}"]`) as HTMLElement;

/** Position of the node of a table, read from its inline translation. */
const getNodePosition = (table: string): { x: number; y: number } => {
  const [x = 0, y = 0] = (
    getNode(table).style.transform.match(/-?[\d.]+(?=px)/g) ?? []
  ).map(Number);

  return { x, y };
};

/** Renders the list and switches to the diagram. */
const renderDiagram = () => {
  render(<TableList tables={[blogPostTable, authorTable]} />);
  fireEvent.click(screen.getByRole('tab', { name: 'views.diagram' }));
};

beforeEach(() => {
  projectId = `project-${Number(projectId.split('-')[1]) + 1}`;
  localStorage.clear();
  navigateMock.mockClear();
  // jsdom has no layout observer for the design system tab indicator
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    }
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  cleanup();
});

describe('TableDiagram', () => {
  it('switches the list to a diagram of the tables and their references', () => {
    renderDiagram();

    const canvas = screen.getByRole('region', { name: 'canvasLabel' });

    expect(canvas.contains(getNode('blogPost'))).toBe(true);
    expect(canvas.contains(getNode('author'))).toBe(true);
    // The reference field names the referenced table
    expect(within(getNode('blogPost')).getByText('authorId')).toBeDefined();
    // The list columns do not apply to the diagram
    expect(
      screen.queryByRole('button', { name: 'tableList.columnsTitle' })
    ).toBeNull();
    // Edges are listed for screen readers
    const relations = screen.getByRole('list', { name: 'relationsLabel' });

    expect(relations.textContent).toContain('blogPost.authorId → author');
    // The choice is kept for the next visit
    expect(localStorage.getItem('intlayer:database:tables-view')).toBe(
      '"diagram"'
    );
  });

  it('moves a table with the arrow keys and saves every position', () => {
    renderDiagram();

    const before = getNodePosition('author');
    const handle = screen.getByRole('button', { name: 'author' });

    fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true });

    const after = getNodePosition('author');

    expect(after).toEqual({ x: before.x + 48, y: before.y });

    const stored = JSON.parse(localStorage.getItem(getPositionsKey()) ?? '{}');

    expect(Object.keys(stored).sort()).toEqual(['author', 'blogPost']);
    expect(stored.author).toEqual(after);
  });

  it('rearranges the tables automatically once one was moved', () => {
    renderDiagram();

    const rearrange = screen.getByRole('button', {
      name: 'toolbar.rearrange',
    });

    expect(rearrange).toHaveProperty('disabled', true);

    const before = getNodePosition('blogPost');

    fireEvent.keyDown(screen.getByRole('button', { name: 'blogPost' }), {
      key: 'ArrowDown',
    });
    expect(getNodePosition('blogPost')).not.toEqual(before);
    expect(rearrange).toHaveProperty('disabled', false);

    fireEvent.click(rearrange);
    expect(getNodePosition('blogPost')).toEqual(before);
    expect(localStorage.getItem(getPositionsKey())).toBeNull();
  });

  it('opens a table from its node', () => {
    renderDiagram();

    fireEvent.click(
      within(getNode('author')).getByRole('button', { name: 'node.openTable' })
    );
    expect(navigateMock).toHaveBeenCalledExactlyOnceWith({
      to: '/database/$table',
      params: { table: 'author' },
    });
  });
});
